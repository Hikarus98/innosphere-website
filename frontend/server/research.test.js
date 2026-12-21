import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { handleResearch } from './research.js';

const adminPass='mock-test-password-do-not-use';
const adminEmail='administrator@example.test';
const adminId='42fb3640-dcb8-42d4-ae71-64ccb81a0241';
let allowedAdmin=true,verifiedEmail=true,authUserId=adminId;
let authCalls=0;
const credentials={email:adminEmail,password:adminPass};
// A stale ADMIN_TOKEN must never authenticate in production.
process.env.ADMIN_TOKEN=adminPass;
process.env.SUPABASE_URL='https://test.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY='mock-only';
const members=new Map(),sessions=new Map(),photos=new Map();
let rateAllowed=true;
const reply=(data,status=200,headers={})=>new Response(data===null?null:JSON.stringify(data),{status,headers});
globalThis.fetch=async (url,opt={})=>{
  const u=new URL(url),method=opt.method||'GET',p=u.pathname;
  assert.equal(u.hostname,'test.invalid');
  if(p.endsWith('/rpc/check_rate_limit')) return reply(rateAllowed);
  if(p.endsWith('/memberships')) return reply(null,200,{'content-range':'0-0/7'});
  if(p.includes('/storage/v1/object/')){
    if(method==='POST'){photos.set(p,opt.body);return reply({});}
    if(method==='DELETE'){photos.delete(p);return reply({});}
  }
  const body=opt.body?JSON.parse(opt.body):null;
  const eq=(key)=>u.searchParams.get(key)?.replace(/^eq\./,'');
  if(p==='/auth/v1/token'){
    authCalls++;
    assert.equal(u.searchParams.get('grant_type'),'password');
    assert.equal(opt.headers.apikey,'mock-only');
    if(body.email!==adminEmail||body.password!==adminPass)return reply({error:'invalid_grant'},400);
    return reply({access_token:'mock-provider-token',refresh_token:'mock-refresh',user:{id:authUserId,email:adminEmail,email_confirmed_at:verifiedEmail?'2026-12-20T00:00:00Z':null}});
  }
  if(p.endsWith('/innosphere_admins')){
    const row={user_id:adminId,email:adminEmail};
    return reply(allowedAdmin&&(!eq('email')||eq('email')===adminEmail)&&(!eq('user_id')||eq('user_id')===adminId)?[row]:[]);
  }
  if(p.endsWith('/innosphere_admin_sessions')){
    if(method==='POST'){sessions.set(body.token_hash,body);return reply([],201);}
    if(method==='DELETE'){if(eq('token_hash'))sessions.delete(eq('token_hash'));return reply([]);}
    return reply(sessions.has(eq('token_hash'))?[sessions.get(eq('token_hash'))]:[]);
  }
  if(p.endsWith('/innosphere_records')){
    const kind=eq('kind'),id=eq('id'),key=kind+':'+id;
    if(method==='POST'){members.set(body.kind+':'+body.id,body);return reply([body],201);}
    if(method==='PATCH'){if(!members.has(key))return reply([]);const val={...members.get(key),...body};members.set(key,val);return reply([val]);}
    if(method==='DELETE'){const val=members.get(key);members.delete(key);return reply(val?[val]:[]);}
    return reply([...members.values()].filter(x=>(!kind||x.kind===kind)&&(!id||x.id===id)));
  }
  throw new Error('Unexpected mocked request '+p);
};
async function call(action,body,{cookie,origin,method,headers}={}){
  const req={url:'/api/research?action='+action,method:method||(body===undefined?'GET':'POST'),headers:{host:'example.test','content-type':'application/json',...(cookie?{cookie}:{}),...(origin?{origin}:{}),...headers},body};
  const out={headers:{}};
  const res={setHeader(k,v){out.headers[k]=v;},status(n){out.status=n;return this;},json(d){out.data=d;return this;}};
  await handleResearch(req,res);return out;
}
test('production API preserves private data and enforces server-side access',async()=>{
  assert.equal((await call('health')).data.ok,true);
  assert.equal((await call('health')).data.adminConfigStatus,'ready');
  assert.equal((await call('health')).data.adminAuth,'supabase-email');
  allowedAdmin=false;
  assert.equal((await call('health')).data.adminConfigStatus,'missing');
  assert.equal((await call('login',credentials)).status,401);
  allowedAdmin=true;
  const legacyToken='a'.repeat(64);
  sessions.set(createHash('sha256').update(legacyToken).digest('hex'),{expires_at:'2099-01-01T00:00:00Z'});
  assert.equal((await call('session',undefined,{cookie:'__Secure-inno-admin='+legacyToken})).data.authenticated,false);
  assert.equal((await call('team-add',{name:'No Access'})).status,401);
  assert.equal((await call('event-add',{title:'No access'},{headers:{'x-user-role':'admin'}})).status,401);
  assert.equal((await call('login',credentials,{origin:'https://evil.test'})).status,403);
  assert.equal((await call('login',{passcode:adminPass})).status,401);
  const before=authCalls;
  assert.equal((await call('login',{email:'other@example.test',password:adminPass})).status,401);
  assert.equal(authCalls,before);
  assert.equal((await call('login',{email:adminEmail,password:'incorrect'})).status,401);
  verifiedEmail=false;
  assert.equal((await call('login',credentials)).status,401);
  verifiedEmail=true;
  authUserId='00000000-0000-0000-0000-000000000001';
  assert.equal((await call('login',credentials)).status,401);
  authUserId=adminId;
  rateAllowed=false;
  assert.equal((await call('login',credentials)).status,429);
  rateAllowed=true;
  const signed=await call('login',credentials);
  assert.equal(signed.data.access_token,undefined);
  assert.equal(signed.data.refresh_token,undefined);
  assert.equal(signed.status,200);
  assert.match(signed.headers['Set-Cookie'],/HttpOnly; Secure; SameSite=Strict/);
  const cookie=signed.headers['Set-Cookie'].split(';')[0];
  assert.equal((await call('session',undefined,{cookie})).data.authenticated,true);
  assert.equal((await call('session')).data.authenticated,false);
  allowedAdmin=false;
  assert.equal((await call('session',undefined,{cookie})).data.authenticated,false);
  assert.equal((await call('team-add',{name:'Revoked admin'},{cookie})).status,401);
  allowedAdmin=true;
  const body={groupType:'student_leadership',name:'Synthetic Test',role:'Coordinator',department:'Research',note:'Test only',displayOrder:2};
  const bad=await call('team-add',{...body,photo:{type:'image/png',data:Buffer.from('not an image file').toString('base64')}},{cookie});
  assert.equal(bad.status,400);
  const png=Buffer.from([137,80,78,71,13,10,26,10,0,0,0,0]);
  const added=await call('team-add',{...body,photo:{type:'image/png',data:png.toString('base64')}},{cookie});
  assert.equal(added.status,200);assert.equal(photos.size,1);
  const id=added.data.member.id;
  const listed=await call('team');assert.equal(listed.data.studentLeadership[0].name,body.name);
  const edited=await call('team-update',{id,name:'Updated Test',removePhoto:true},{cookie});
  assert.equal(edited.data.member.name,'Updated Test');assert.equal(photos.size,0);
  assert.equal((await call('team-delete',{id},{cookie})).data.ok,true);
  assert.equal((await call('team')).data.studentLeadership.length,0);
  const sub=await call('submission-add',{title:'Synthetic submission',summary:'Testing persistence'},{});assert.equal(sub.status,200);
  assert.equal((await call('state')).data.submissions.length,0);
  assert.equal((await call('state',undefined,{cookie})).data.submissions.length,1);
  assert.equal((await call('state',undefined,{cookie})).data.analytics.membershipCount,7);
  assert.equal((await call('submission-review',{id:sub.data.submission.id,decision:'Approved',feedback:'Test'},{cookie})).data.submission.status,'Approved');
  assert.equal((await call('my-submissions',{ids:[sub.data.submission.id]})).data.submissions[0].status,'Approved');
  assert.equal((await call('topic-add',{title:'Synthetic topic',description:'Testing topic save'},{cookie})).status,200);
  assert.equal((await call('event-add',{title:'Synthetic event'},{cookie})).status,200);
  const disc=await call('discussion-add',{title:'Synthetic discussion',body:'Test discussion'});
  assert.equal(disc.status,200);
  assert.equal((await call('discussion-delete',{id:disc.data.thread.id},{cookie})).status,200);
  assert.equal((await call('logout',{}, {cookie})).status,200);
  assert.equal((await call('session',undefined,{cookie})).data.authenticated,false);
  assert.equal((await call('team-add',body,{cookie})).status,401);
});

test('Redesign v2 validators enforce @gnuindia.org, departments, PDF signature, and event classification', async () => {
  const {
    STUDENT_EMAIL_ERROR,
    classifyEventStatus,
    validateGnuIndiaEmail,
    validateMembershipPayload,
    validatePdfPayload,
    validateTopicPayload,
  } = await import('./validators.js');

  assert.equal(validateGnuIndiaEmail('student@gnuindia.org').valid, true);
  assert.equal(validateGnuIndiaEmail('  Student@GNUINDIA.ORG ').valid, true);
  for (const bad of [
    'user@gmail.com',
    'user@gnuindia.com',
    'user@gnuindia.org.example.com',
    'gnuindia.org@gmail.com',
    'bad-email',
  ]) {
    const res = validateGnuIndiaEmail(bad);
    assert.equal(res.valid, false);
    assert.equal(res.error, STUDENT_EMAIL_ERROR);
  }

  assert.equal(
    validateMembershipPayload({
      fullName: 'Ada Lovelace',
      email: 'ada@gnuindia.org',
      department: 'CSE',
      yearOfStudy: '3rd Year',
      preferredDomain: 'AI',
      skills: 'Python',
      motivation: 'Advancing interdisciplinary computation research.',
    }).ok,
    false
  );
  assert.equal(
    validateMembershipPayload({
      fullName: 'Ada Lovelace',
      email: 'ada@gnuindia.org',
      department: 'UICSA',
      program: 'BSc',
      yearOfStudy: '3rd Year',
      preferredDomain: 'AI',
      skills: 'Python',
      motivation: 'Advancing interdisciplinary computation research.',
    }).ok,
    true
  );

  const validPdf = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF').toString('base64');
  assert.equal(validatePdfPayload({ filename: 'paper.pdf', mimeType: 'application/pdf', contentBase64: validPdf }).ok, true);
  assert.equal(validatePdfPayload({ filename: 'evil.exe', mimeType: 'application/pdf', contentBase64: validPdf }).ok, false);
  assert.equal(validatePdfPayload({ filename: 'paper.pdf', mimeType: 'text/plain', contentBase64: validPdf }).ok, false);
  assert.equal(
    validatePdfPayload({
      filename: 'paper.pdf',
      mimeType: 'application/pdf',
      contentBase64: Buffer.from('MZ-NOT-PDF').toString('base64'),
    }).ok,
    false
  );

  assert.equal(
    validateTopicPayload({ title: 'Test', era: 'Special Research', description: 'Should fail' }).ok,
    false
  );

  const pastStart = new Date(Date.now() - 86400_000 * 3).toISOString();
  const pastEnd = new Date(Date.now() - 86400_000 * 2).toISOString();
  assert.equal(classifyEventStatus({ startAt: pastStart, endAt: pastEnd }), 'Completed');

  const futureStart = new Date(Date.now() + 86400_000 * 2).toISOString();
  assert.equal(classifyEventStatus({ startAt: futureStart }), 'Upcoming');
});
