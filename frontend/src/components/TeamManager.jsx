import { useState } from 'react';
import { saveTeamMember, deleteTeamMember } from '../services/researchService';
const empty={groupType:'student_leadership',role:'',name:'',department:'',note:'',displayOrder:0,removePhoto:false};

export function TeamManager({team,onChange}) {
  const [draft,setDraft]=useState(empty);
  const [id,setId]=useState('');
  const [photo,setPhoto]=useState(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [pendingDelete,setPendingDelete]=useState('');
  const members=[...(team?.faculty||[]),...(team?.studentLeadership||[])];
  const change=(key,val)=>setDraft(prev=>({...prev,[key]:val}));
  const reset=()=>{setDraft(empty);setId('');setPhoto(null);};
  const save=async e=>{
    e.preventDefault();setBusy(true);setMessage('');
    try {
      const member=await saveTeamMember({id,fields:draft,photo});
      onChange(prev=>{
        const all=[...(prev?.faculty||[]),...(prev?.studentLeadership||[])].filter(x=>x.id!==member.id).concat(member);
        return {faculty:all.filter(x=>x.groupType==='faculty'),studentLeadership:all.filter(x=>x.groupType==='student_leadership')};
      });
      setMessage('Team member saved.');reset();
    }catch(err){setMessage(err.message);}finally{setBusy(false);}
  };
  const remove=async member=>{
    setBusy(true);setMessage('');
    try{
      await deleteTeamMember(member.id);
      onChange(prev=>({faculty:prev.faculty.filter(x=>x.id!==member.id),studentLeadership:prev.studentLeadership.filter(x=>x.id!==member.id)}));
      setMessage('Team member removed.');setPendingDelete('');if(id===member.id)reset();
    }catch(err){setMessage(err.message);}finally{setBusy(false);}
  };
  return <section className="card" style={{marginTop:'1.5rem'}}>
    <h2 style={{fontSize:'1.2rem',marginBottom:'.6rem'}}>Manage team directory</h2>
    <p style={{color:'var(--text-muted)',fontSize:'.88rem',marginBottom:'1rem'}}>Changes appear on the public team page after saving. Upload only photos you have permission to publish.</p>
    {message&&<p role="status" style={{marginBottom:'1rem',color:'var(--text-secondary)'}}>{message}</p>}
    <div className="grid-2">
      <div style={{display:'grid',gap:'.65rem',alignContent:'start'}}>
        {!members.length&&<p style={{color:'var(--text-muted)'}}>No published team members yet.</p>}
        {members.map(m=><div key={m.id} style={{display:'grid',gap:'.45rem',padding:'.65rem',border:'1px solid var(--border-subtle)',borderRadius:'var(--radius-sm)'}}>
          <div style={{display:'flex',gap:'.8rem',alignItems:'center'}}>
            {m.imageUrl&&<img src={m.imageUrl} alt="" width="48" height="48" style={{objectFit:'cover',borderRadius:'50%'}}/>}
            <div><strong>{m.name}</strong><div style={{fontSize:'.8rem',color:'var(--text-muted)'}}>{m.role} · {m.department}</div></div>
          </div>
          <div style={{display:'flex',gap:'.5rem',flexWrap:'wrap'}}>
            <button type="button" className="btn btn--secondary btn--sm" disabled={busy} onClick={()=>{setId(m.id);setDraft({groupType:m.groupType,role:m.role,name:m.name,department:m.department,note:m.note||'',displayOrder:m.displayOrder||0,removePhoto:false});setPhoto(null);}}>Edit</button>
            {pendingDelete===m.id?<><button className="btn btn--secondary btn--sm" disabled={busy} onClick={()=>remove(m)}>Confirm remove</button><button className="btn btn--ghost btn--sm" onClick={()=>setPendingDelete('')}>Cancel</button></>:<button className="btn btn--ghost btn--sm" disabled={busy} onClick={()=>setPendingDelete(m.id)}>Remove</button>}
          </div>
        </div>)}
      </div>
      <form onSubmit={save} style={{display:'grid',gap:'.65rem'}}>
        <h3>{id?'Edit team member':'Add team member'}</h3>
        <label className="form-label">Group<select className="form-select" value={draft.groupType} onChange={e=>change('groupType',e.target.value)}><option value="student_leadership">Student leadership</option><option value="faculty">Faculty</option></select></label>
        {[[ 'name','Name',100],['role','Role',100],['department','Department / year',120]].map(([key,label,max])=><label className="form-label" key={key}>{label}<input className="form-input" value={draft[key]} onChange={e=>change(key,e.target.value)} minLength={2} maxLength={max} required/></label>)}
        <label className="form-label">Bio / note<textarea className="form-textarea" maxLength={400} value={draft.note} onChange={e=>change('note',e.target.value)}/></label>
        <label className="form-label">Display order<input className="form-input" type="number" min="0" max="9999" value={draft.displayOrder} onChange={e=>change('displayOrder',e.target.value)}/></label>
        <label className="form-label">Photo (JPG, PNG or WEBP, 2 MB maximum)<input key={id||'new'} className="form-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0]||null)}/></label>
        {id&&<label><input type="checkbox" checked={draft.removePhoto} onChange={e=>change('removePhoto',e.target.checked)}/> Remove existing photo</label>}
        <div style={{display:'flex',gap:'.5rem'}}><button className="btn btn--primary btn--sm" disabled={busy} type="submit">{busy?'Saving…':'Save member'}</button>{id&&<button type="button" className="btn btn--secondary btn--sm" onClick={reset}>Cancel edit</button>}</div>
      </form>
    </div>
  </section>;
}
