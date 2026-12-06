import { useState } from 'react';

import { amount } from '../lib/helpers.js';

import { Status } from '../components/StatusBadge.jsx';
import { Button } from '../components/Button.jsx';

export function InspectionCompaniesPage({data,api,run}){
  const [form,setForm]=useState({name:'',city:'Cairo',certificationPrice:'2000',returnPrice:'1200',adminName:'',adminEmail:'',password:''});
  function change(event){setForm({...form,[event.target.name]:event.target.value});}
  const companies=data.inspectionCompanies||[];
  return <><div className="pageIntro"><p>Manage inspection partners and their quoted prices. New prices apply to new jobs.</p></div><div className="listStack">{companies.map(company=><div className="listRow" key={company.id}><div className="rowIcon">IP</div><div className="rowText"><b>{company.name}</b><small>{company.city} · Certification {amount(company.certificationPrice)} · Return {amount(company.returnPrice)}</small></div><Status status={company.isActive?'active':'paused'}/></div>)}</div><form className="formCard" onSubmit={event=>{event.preventDefault();run(()=>api('/admin/inspection-companies',{method:'POST',body:JSON.stringify(form)}),'Inspection company and admin account created.');}}><span className="eyebrow">NEW INSPECTION PARTNER</span><div className="formGrid">{[['name','Company name'],['city','City'],['certificationPrice','Certification price (EGP)'],['returnPrice','Return inspection price (EGP)'],['adminName','Admin name'],['adminEmail','Admin email'],['password','Admin password (8+ characters)']].map(([name,label])=><label key={name}>{label}<input name={name} type={name==='password'?'password':name==='adminEmail'?'email':'text'} value={form[name]} onChange={change} required/></label>)}</div><Button className="button">Create inspection company ↗</Button></form></>;
}
