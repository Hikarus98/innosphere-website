import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import {
  validateDiscussionPayload, validateEventPayload, validateReviewPayload,
  validateSubmissionPayload, validateTeamMemberPayload, validateTopicPayload
} from './validators.js';

const RECORDS = 'innosphere_records';
const SESSIONS = 'innosphere_admin_sessions';
const ADMINS = 'innosphere_admins';
const BUCKET = 'innosphere-team';
const COOKIE = '__Secure-inno-admin';
const SESSION_SECONDS = 12 * 60 * 60;
const MAX_PHOTO = 2 * 1024 * 1024;
const now = () => new Date().toISOString();
const hash = value => createHash('sha256').update(value).digest('hex');
class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new ApiError(status,message); };
function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) fail(503,'The server database is not configured.');
  return {url,key};
}
async function request(path,{method='GET',query,body,raw,headers={}}={}) {
  const {url,key}=config();
  const endpoint=new URL(path,url);
  for(const [k,v] of Object.entries(query||{})) endpoint.searchParams.set(k,v);
  const response=await fetch(endpoint,{
    method,headers:{apikey:key,Authorization:'Bearer '+key,...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},
    body:raw??(body===undefined?undefined:JSON.stringify(body)),signal:AbortSignal.timeout(9000)
  });
  if(!response.ok) {
    // Never expose provider responses, database internals, or credentials.
    throw new ApiError(503,'The database operation could not be completed. Please try again.');
  }
  return response;
}
async function rest(table,options) {
  return request('/rest/v1/'+table,options);
}
async function rows(kind, id) {
  const filters={kind:'eq.'+kind,select:'payload',order:'created_at.desc'};
  if(id) filters.id='eq.'+id;
  const result=[];
  for(let offset=0;offset<10000;offset+=500) {
    const r=await rest(RECORDS,{query:{...filters,limit:'500',offset:String(offset)}});
    const batch=await r.json();
    if(!Array.isArray(batch)) fail(503,'Unable to load records.');
    result.push(...batch.map(x=>x.payload));
    if(batch.length<500||id) return result;
  }
  fail(503,'The record limit has been reached.');
}
async function add(kind,payload) {
  const r=await rest(RECORDS,{method:'POST',body:{kind,id:payload.id,payload},headers:{Prefer:'return=representation'}});
  const data=await r.json();
  if(!data?.[0]?.payload) fail(503,'The record was not confirmed.');
  return data[0].payload;
}
async function update(kind,id,payload) {
  const r=await rest(RECORDS,{method:'PATCH',query:{kind:'eq.'+kind,id:'eq.'+id},body:{payload},headers:{Prefer:'return=representation'}});
  const data=await r.json();
  if(!data?.[0]?.payload) fail(404,'Record not found.');
  return data[0].payload;
}
async function remove(kind,id) {
  const r=await rest(RECORDS,{method:'DELETE',query:{kind:'eq.'+kind,id:'eq.'+id},headers:{Prefer:'return=representation'}});
  const data=await r.json();
  if(!data?.length) fail(404,'Record not found.');
  return data[0].payload;
}
function idFrom(body) {
  const id=body?.id;
  if(typeof id!=='string'||!/^[a-zA-Z0-9-]{1,100}$/.test(id)) fail(400,'Invalid record ID.');
  return id;
}
function input(req) {
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')) fail(415,'JSON is required.');
  let b=req.body;
  if(typeof b==='string') {try {b=JSON.parse(b);}catch{fail(400,'Invalid JSON.');}}
  if(!b||typeof b!=='object'||Array.isArray(b)) fail(400,'Invalid request.');
  return b;
}
function valid(validator,body,options) {
  const result=validator(body,options);
  if(!result.ok) fail(400,result.error);
  const d=result.data;
  for(const field of ['author','type','era','domain','category']) {
    if(typeof d[field]==='string'&&d[field].length>150) fail(400,'A field exceeds the maximum length.');
  }
  if(d.link) {
    try {const u=new URL(d.link); if(!['https:','http:'].includes(u.protocol)) throw Error();}
    catch {fail(400,'Use a valid HTTP or HTTPS link.');}
  }
  return d;
}
function token(req) {
  const cookies=String(req.headers.cookie||'').split(';');
  const value=cookies.map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
  return typeof value==='string'&&/^[a-f0-9]{64}$/.test(value)?value:'';
}
function setCookie(res,value,maxAge) {
  res.setHeader('Set-Cookie',COOKIE+'='+value+'; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age='+maxAge);
}
async function admin(req) {
  const value=token(req);
  if(!value) return false;
  const response=await rest(SESSIONS,{query:{token_hash:'eq.'+hash(value),expires_at:'gt.'+now(),select:'admin_user_id',limit:'1'}});
  const session=(await response.json())[0];
  if(!session?.admin_user_id) return false; // Legacy passcode sessions no longer authorize anyone.
  const allowed=await rest(ADMINS,{query:{user_id:'eq.'+session.admin_user_id,select:'user_id',limit:'1'}});
  return (await allowed.json()).length===1;
}
async function requireAdmin(req) {
  if(!await admin(req)) fail(401,'Administrator login required.');
}
function sameOrigin(req) {
  // Reject cross-site browser mutations. Non-browser scripts still need a session cookie.
  if(req.headers['sec-fetch-site']==='cross-site') fail(403,'Cross-site requests are not allowed.');
  const origin=req.headers.origin;
  if(origin) {
    let host;try{host=new URL(origin).host;}catch{fail(403,'Invalid request origin.');}
    const requestHost=String(req.headers.host||'');
    if(host!==requestHost) fail(403,'Cross-site requests are not allowed.');
  }
}
async function rate(req,scope,max) {
  const {key}=config();
  const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
  const k=createHmac('sha256',key).update(scope+':'+ip).digest('hex');
  const r=await rest('rpc/check_rate_limit',{method:'POST',body:{p_key:scope+':'+k,p_window_ms:600000,p_max:max}});
  if(await r.json()!==true) fail(429,'Too many attempts. Please try again later.');
}
async function login(req,res,body) {
  const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
  const password=typeof body.password==='string'?body.password:'';
  await rate(req,'admin-login',5);
  if(!email||email.length>254||!password||password.length>512) fail(401,'Invalid administrator credentials.');
  const allowedResponse=await rest(ADMINS,{query:{email:'eq.'+email,select:'user_id,email',limit:'1'}});
  const allowed=(await allowedResponse.json())[0];
  if(!allowed) fail(401,'Invalid administrator credentials.');
  const {url,key}=config();
  const endpoint=new URL('/auth/v1/token?grant_type=password',url);
  // The provider keys and returned Auth tokens never leave the server.
  const response=await fetch(endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({email,password}),signal:AbortSignal.timeout(9000)});
  if(!response.ok) {
    if(response.status===429) fail(429,'Too many attempts. Please try again later.');
    if(response.status>=500) fail(503,'Authentication temporarily unavailable. Please try again.');
    fail(401,'Invalid administrator credentials.');
  }
  const auth=await response.json();
  if(!auth?.access_token||auth.user?.id!==allowed.user_id||auth.user?.email?.toLowerCase()!==email||!auth.user?.email_confirmed_at) fail(401,'Invalid administrator credentials.');
  const value=randomBytes(32).toString('hex');
  const expiresAt=new Date(Date.now()+SESSION_SECONDS*1000).toISOString();
  await rest(SESSIONS,{method:'DELETE',query:{expires_at:'lte.'+now()}});
  await rest(SESSIONS,{method:'POST',body:{token_hash:hash(value),expires_at:expiresAt,admin_user_id:allowed.user_id}});
  setCookie(res,value,SESSION_SECONDS);
  return {ok:true,expiresAt};
}
async function getTeam() {
  const people=await rows('team');
  const sort=(a,b)=>a.displayOrder-b.displayOrder||a.name.localeCompare(b.name);
  return {faculty:people.filter(x=>x.groupType==='faculty').sort(sort),studentLeadership:people.filter(x=>x.groupType==='student_leadership').sort(sort)};
}
async function countMemberships() {
  const r=await rest('memberships',{method:'HEAD',query:{select:'reference_id'},headers:{Prefer:'count=exact',Range:'0-0'}});
  const value=r.headers.get('content-range')?.split('/')[1];
  return value!==undefined&&/^\d+$/.test(value)?Number(value):null;
}
async function getState(req) {
  const authorized=await admin(req);
  const [topics,events,discussions,team,submissions,membershipCount]=await Promise.all([
    rows('topic'),rows('event'),rows('discussion'),getTeam(),authorized?rows('submission'):Promise.resolve([]),authorized?countMemberships():Promise.resolve(null)
  ]);
  return {ok:true,topics,events,discussions,team,submissions,questions:[],feedItems:[],analytics:{membershipCount,submissionCount:authorized?submissions.length:null,topicCount:topics.length,eventCount:events.length,discussionCount:discussions.length}};
}
function validatePhoto(photo) {
  if(!photo) return null;
  if(typeof photo.data!=='string'||photo.data.length>Math.ceil(MAX_PHOTO/3)*4+4) fail(400,'Photo must be no larger than 2 MB.');
  const type=photo.type;
  if(!['image/jpeg','image/png','image/webp'].includes(type)||!/^[A-Za-z0-9+/]+={0,2}$/.test(photo.data)) fail(400,'Use a JPG, PNG or WEBP image.');
  const data=Buffer.from(photo.data,'base64');
  if(data.length>MAX_PHOTO||data.length<12) fail(400,'Invalid image size.');
  const valid=type==='image/jpeg'?data.subarray(0,3).equals(Buffer.from([255,216,255])):type==='image/png'?data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):data.subarray(0,4).toString()==='RIFF'&&data.subarray(8,12).toString()==='WEBP';
  if(!valid) fail(400,'Image file content does not match the selected format.');
  return {type,data};
}
async function uploadPhoto(photo) {
  const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[photo.type];
  const name=randomUUID()+'.'+ext;
  await request('/storage/v1/object/'+BUCKET+'/'+name,{method:'POST',raw:photo.data,headers:{'Content-Type':photo.type,'x-upsert':'false'}});
  return new URL('/storage/v1/object/public/'+BUCKET+'/'+name,config().url).href;
}
async function cleanupPhoto(url) {
  if(!url) return;
  const prefix=new URL('/storage/v1/object/public/'+BUCKET+'/',config().url).href;
  if(!url.startsWith(prefix)) return;
  const name=url.slice(prefix.length);
  if(!/^[a-f0-9-]+\.(jpg|png|webp)$/.test(name)) return;
  // Cleanup must not make an otherwise successful record operation fail.
  try {await request('/storage/v1/object/'+BUCKET+'/'+name,{method:'DELETE'});}catch {}
}
async function teamMutation(action,body) {
  const id=action==='team-add'?randomUUID():idFrom(body);
  const existing=action==='team-add'?null:(await rows('team',id))[0];
  if(action!=='team-add'&&!existing) fail(404,'Team member not found.');
  if(action==='team-delete') {await remove('team',id);await cleanupPhoto(existing.imageUrl);return {ok:true};}
  const clean=valid(validateTeamMemberPayload,body,{partial:!!existing});
  const photo=validatePhoto(body.photo);
  let newImage='';
  if(photo) newImage=await uploadPhoto(photo);
  const imageUrl=newImage||(clean.removePhoto?'':existing?.imageUrl||'');
  delete clean.removePhoto;
  const record={...(existing||{id,createdAt:now()}),...clean,imageUrl,updatedAt:now()};
  try {
    const member=existing?await update('team',id,record):await add('team',record);
    if(existing&&existing.imageUrl!==imageUrl) await cleanupPhoto(existing.imageUrl);
    return {ok:true,member};
  } catch(e) {if(newImage) await cleanupPhoto(newImage);throw e;}
}
export async function handleResearch(req,res,forcedAction) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  try {
    const action=forcedAction||new URL(req.url,'http://localhost').searchParams.get('action');
    const readActions=['health','state','team','session'];
    if(req.method!==(readActions.includes(action)?'GET':'POST')) fail(405,'Method not allowed.');
    let result;
    if(action==='health') {
      await rest(RECORDS,{query:{select:'id',limit:'1'}});
      const allowed=await rest(ADMINS,{query:{select:'user_id',limit:'1'}});
      const configured=(await allowed.json()).length>0;
      result={ok:true,service:'innosphere-cloud-backend',database:'supabase',adminConfigured:configured,adminConfigStatus:configured?'ready':'missing',adminAuth:'supabase-email'};
    } else if(action==='state') result=await getState(req);
    else if(action==='team') result={ok:true,...await getTeam()};
    else if(action==='session') result={ok:true,authenticated:await admin(req)};
    else {
      sameOrigin(req);
      const b=input(req);
      if(action==='login') result=await login(req,res,b);
      else if(action==='logout') {
        if(token(req)) await rest(SESSIONS,{method:'DELETE',query:{token_hash:'eq.'+hash(token(req))}});
        setCookie(res,'',0);result={ok:true};
      } else if(action==='submission-add') {
        await rate(req,'research-submission',10);
        const clean=valid(validateSubmissionPayload,b);
        const submission=await add('submission',{id:'SUB-'+randomUUID(),...clean,status:'Pending Review',feedback:'',submittedAt:now()});
        result={ok:true,submission};
      } else if(action==='my-submissions') {
        await rate(req,'submission-receipts',30);
        if(!Array.isArray(b.ids)||b.ids.length>50) fail(400,'Invalid submission receipts.');
        const ids=[...new Set(b.ids)].filter(x=>typeof x==='string'&&/^SUB-[a-f0-9-]{36}$/i.test(x));
        result={ok:true,submissions:(await Promise.all(ids.map(id=>rows('submission',id)))).flat()};
      } else if(action==='discussion-add') {
        await rate(req,'discussion-add',10);
        const clean=valid(validateDiscussionPayload,b);
        const thread=await add('discussion',{id:'disc-'+randomUUID(),...clean,createdAt:now().slice(0,10),replies:[]});
        result={ok:true,thread};
      } else {
        await requireAdmin(req);
        if(action==='submission-review') {
          const id=idFrom(b);
          const existing=(await rows('submission',id))[0];
          if(!existing) fail(404,'Submission not found.');
          const clean=valid(validateReviewPayload,b);
          result={ok:true,submission:await update('submission',id,{...existing,status:clean.decision,feedback:clean.feedback,reviewedAt:now()})};
        } else if(action==='topic-add') {
          const d=valid(validateTopicPayload,b);
          result={ok:true,topic:await add('topic',{id:'topic-'+randomUUID(),title:d.title,era:d.era,domain:d.domain,description:d.description,background:d.description,tags:[d.era,d.domain],popularity:1,createdAt:now().slice(0,10),publications:[],relatedProjects:[],contributors:[d.author]})};
        } else if(action==='event-add') {
          const d=valid(validateEventPayload,b);
          result={ok:true,event:await add('event',{id:'evt-'+randomUUID(),...d,details:'Scheduled via ResearchVerse Admin.'})};
        } else if(action==='discussion-delete') {await remove('discussion',idFrom(b));result={ok:true};}
        else if(['team-add','team-update','team-delete'].includes(action)) result=await teamMutation(action,b);
        else fail(404,'Unknown API action.');
      }
    }
    return res.status(200).json(result);
  } catch(err) {
    if(!(err instanceof ApiError)) console.error('InnoSphere backend operation failed',err?.name||'Error');
    return res.status(err instanceof ApiError?err.status:503).json({ok:false,error:err instanceof ApiError?err.message:'Service temporarily unavailable. Please try again.'});
  }
}
