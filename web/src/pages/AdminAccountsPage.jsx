import { useState } from 'react';

import { Status } from '../components/StatusBadge.jsx';
import { Button } from '../components/Button.jsx';

const ADMIN_PERMISSION_OPTIONS = [
  ['dashboard', 'Platform overview'],
  ['companies', 'Review companies'],
  ['inspections', 'Inspection operations'],
  ['rentals', 'Rental management'],
  ['claims', 'Claims review'],
  ['finance', 'Statements and ledger']
];

export function AdminAccountsPage({data,api,run}){
  const blank={name:'',email:'',password:'',permissions:['companies']};
  const [form,setForm]=useState(blank);
  const admins=data.admins||[];
  function change(event){setForm({...form,[event.target.name]:event.target.value});}
  function togglePermission(permission){setForm(current=>({...current,permissions:current.permissions.includes(permission)?current.permissions.filter(item=>item!==permission):[...current.permissions,permission]}));}
  return <><div className="pageIntro"><p>Only the platform administrator can create staff accounts. Each staff member can access only the areas assigned here.</p></div><div className="listStack">{admins.map(admin=><div className="listRow" key={admin.id}><div className="rowIcon">{admin.isRootAdmin?'★':'A'}</div><div className="rowText"><b>{admin.name}{admin.isRootAdmin?' · Platform administrator':''}</b><small>{admin.email} · {admin.isRootAdmin?'All permissions':(admin.adminPermissions||[]).map(permission=>ADMIN_PERMISSION_OPTIONS.find(item=>item[0]===permission)?.[1]||permission).join(', ')||'No permissions'}</small></div><Status status={admin.isActive===false?'paused':'active'}/>{!admin.isRootAdmin&&<><Button className="secondaryButton smallButton" onClick={()=>run(()=>api(`/admin/users/${admin.id}`,{method:'PATCH',body:JSON.stringify({isActive:admin.isActive===false})}),admin.isActive===false?'Administrator activated.':'Administrator suspended.')}>{admin.isActive===false?'Activate':'Suspend'}</Button><Button className="dangerButton" onClick={()=>{if(window.confirm(`Delete administrator account for ${admin.email}?`))run(()=>api(`/admin/users/${admin.id}`,{method:'DELETE'}),'Administrator deleted.');}}>Delete</Button></>}</div>)}</div><form className="formCard" onSubmit={event=>{event.preventDefault();run(()=>api('/admin/users',{method:'POST',body:JSON.stringify(form)}).then(()=>setForm(blank)),'Administrator account created.');}}><span className="eyebrow">CREATE STAFF ACCOUNT</span><div className="formGrid">{[['name','Full name'],['email','Email'],['password','Temporary password (12+ characters)']].map(([name,label])=><label key={name}>{label}<input name={name} type={name==='password'?'password':name==='email'?'email':'text'} value={form[name]} onChange={change} required minLength={name==='password'?12:undefined}/></label>)}</div><fieldset className="permissionChoices"><legend>Give access to</legend>{ADMIN_PERMISSION_OPTIONS.map(([permission,label])=><label key={permission}><input type="checkbox" checked={form.permissions.includes(permission)} onChange={()=>togglePermission(permission)}/>{label}</label>)}</fieldset><Button className="button" disabled={!form.permissions.length}>Create administrator ↗</Button></form></>;
}
