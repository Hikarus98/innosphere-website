/** Production uses Vercel + Supabase; Vite dev retains the SQLite Express API. */
const STORAGE_KEY='researchverse_local_state_v1';
const LOCAL_TOKEN='researchverse_dev_admin_token';
const dev=import.meta.env.DEV;
export function loadPersistedState() {
  try {return JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');}catch{return null;}
}
export function savePersistedState(state) {
  try {localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{}
}
function localToken(){try{return sessionStorage.getItem(LOCAL_TOKEN)||'';}catch{return '';}}
function setLocalToken(value){try{if(value)sessionStorage.setItem(LOCAL_TOKEN,value);else sessionStorage.removeItem(LOCAL_TOKEN);}catch{}}
async function request(action,{body,localPath,localMethod,read=false,form}={}) {
  const url=dev&&localPath?localPath:read&&['state','team','health'].includes(action)?'/api/'+action:'/api/research?action='+encodeURIComponent(action);
  const method=read?'GET':dev&&localMethod?localMethod:'POST';
  const headers={};
  if(dev&&localToken()) headers['x-admin-token']=localToken();
  let payload;
  if(method!=='GET'&&method!=='DELETE'){
    if(dev&&form) payload=form;
    else {headers['Content-Type']='application/json';payload=JSON.stringify(body||{});}
  }
  let res;
  try{res=await fetch(url,{method,headers,body:payload,credentials:'same-origin',cache:'no-store'});}catch{throw new Error('Could not connect to the server. Nothing was saved.');}
  const data=await res.json().catch(()=>null);
  if(!res.ok||data?.ok!==true) throw new Error(data?.error||'Server request failed. Please try again.');
  return data;
}
export async function fetchBackendState() {
  return request('state',{read:true,localPath:'/api/state'});
}
export async function getAdminSession() {
  return request('session',{read:true,localPath:'/api/admin/session'});
}
export async function loginAdmin(email,password) {
  const result=await request('login',{body:dev?{passcode:password}:{email,password},localPath:'/api/admin/login'});
  if(dev&&result.token)setLocalToken(result.token);
  return result;
}
export async function logoutAdmin() {
  await request('logout',{body:{},localPath:'/api/admin/logout'});
  setLocalToken('');
}
export async function fetchTeam() {return request('team',{read:true,localPath:'/api/team'});}
export async function createSubmission(payload) {return (await request('submission-add',{body:payload,localPath:'/api/submissions'})).submission;}
export async function fetchMySubmissions(ids) {
  if(dev||!ids.length)return [];
  return (await request('my-submissions',{body:{ids:ids.slice(0,50)}})).submissions;
}
export async function reviewSubmissionOnServer({submissionId,decision,feedback}) {
  return (await request('submission-review',{body:{id:submissionId,decision,feedback},localPath:'/api/submissions/'+encodeURIComponent(submissionId)+'/review',localMethod:'PATCH'})).submission;
}
export async function createTopicOnServer({payload}) {return (await request('topic-add',{body:payload,localPath:'/api/topics'})).topic;}
export async function createEventOnServer({payload}) {return (await request('event-add',{body:payload,localPath:'/api/events'})).event;}
export async function createDiscussionOnServer(payload) {return (await request('discussion-add',{body:payload,localPath:'/api/discussions'})).thread;}
export async function deleteDiscussionOnServer({id}) {return request('discussion-delete',{body:{id},localPath:'/api/discussions/'+encodeURIComponent(id),localMethod:'DELETE'});}
function encodePhoto(file) {
  if(!file)return Promise.resolve(undefined);
  if(file.size>2*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)) return Promise.reject(new Error('Use a JPG, PNG or WEBP image of 2 MB or smaller.'));
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve({type:file.type,data:String(reader.result).split(',')[1]});
    reader.onerror=()=>reject(new Error('Could not read the image.'));
    reader.readAsDataURL(file);
  });
}
export async function saveTeamMember({id,fields,photo}) {
  const body={...fields,...(id?{id}:{}),photo:await encodePhoto(photo)};
  let form;
  if(dev){
    form=new FormData();
    for(const [k,v] of Object.entries(fields))form.append(k,String(v));
    if(photo)form.append('photo',photo);
  }
  return (await request(id?'team-update':'team-add',{body,form,localPath:'/api/admin/team'+(id?'/'+encodeURIComponent(id):''),localMethod:id?'PATCH':'POST'})).member;
}
export async function deleteTeamMember(id) {return request('team-delete',{body:{id},localPath:'/api/admin/team/'+encodeURIComponent(id),localMethod:'DELETE'});}
