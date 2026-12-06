import { useState } from 'react';

import { Status } from '../components/StatusBadge.jsx';

import { Empty } from '../components/EmptyState.jsx';
import { Button } from '../components/Button.jsx';

export function InspectorsPage({data,api,run}){
  const [form,setForm]=useState({name:'',email:'',password:''});
  function change(event){setForm({...form,[event.target.name]:event.target.value});}
  const inspectors=data.inspectors||[];
  return <><div className="pageIntro"><p>Inspectors can only see jobs assigned to them.</p></div>{inspectors.length?<div className="listStack">{inspectors.map(inspector=><div className="listRow" key={inspector.id}><div className="rowIcon">{inspector.name.slice(0,1)}</div><div className="rowText"><b>{inspector.name}</b><small>{inspector.email}</small></div><Status status="active"/></div>)}</div>:<Empty title="No inspectors yet" body="Add the first inspector for your company." action="Add an inspector"/>}<form className="formCard" onSubmit={event=>{event.preventDefault();run(()=>api('/inspection/inspectors',{method:'POST',body:JSON.stringify(form)}),'Inspector account created.');}}><span className="eyebrow">ADD INSPECTOR</span><div className="formGrid">{[['name','Full name'],['email','Email'],['password','Password (8+ characters)']].map(([name,label])=><label key={name}>{label}<input name={name} type={name==='password'?'password':name==='email'?'email':'text'} value={form[name]} onChange={change} required/></label>)}</div><Button className="button">Create inspector account ↗</Button></form></>;
}
