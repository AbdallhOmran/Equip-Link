import { useState, useEffect } from 'react';

import { Empty } from '../components/EmptyState.jsx';

import { amount } from '../lib/helpers.js';
import { Button } from '../components/Button.jsx';

export function StatementsPage({data,api,run,user,platform}){
  const [companies,setCompanies]=useState([]);
  const [companyId,setCompanyId]=useState('');
  const statements=data.statements||[];
  useEffect(()=>{if(user.role==='admin')api('/admin/inspection-companies').then(result=>{setCompanies(result.inspectionCompanies);if(!companyId)setCompanyId(result.inspectionCompanies.find(company=>company.isActive)?.id||'');}).catch(()=>{});},[user.role]);
  return <><div className="pageIntro"><p>Approved inspection statements credit the inspection company wallet. The company can track its balance and activity on the Wallet page.</p>{user.role==='admin'&&<div className="inlineAction"><select aria-label="Inspection company" value={companyId} onChange={event=>setCompanyId(event.target.value)}>{companies.map(company=><option value={company.id} key={company.id}>{company.name}</option>)}</select><Button className="button" onClick={()=>run(()=>api('/admin/statements/generate',{method:'POST',body:JSON.stringify({inspectionCompanyId:companyId})}),'Statement generated.')}>Generate statement</Button></div>}</div><div className="listStack">{statements.length===0?<Empty title="No statements yet" body="Approve inspection jobs, then generate the first statement." action="Open inspections"/>:statements.map(statement=><div className="statementCard" key={statement.id}><div><span className="eyebrow">{statement.status} · {statement.id}</span><h3>{companies.find(company=>company.id===statement.inspectionCompanyId)?.name||'Inspection company statement'}</h3></div><span>Gross <b>{amount(statement.gross)}</b></span><span>Penalties <b>{amount(statement.penalties)}</b></span><span>Holdback <b>{amount(statement.holdback)}</b></span><span>Net <b>{amount(statement.net)}</b></span>{user.role==='admin'&&statement.status==='draft'&&<Button className="button" onClick={()=>run(()=>api(`/admin/statements/${statement.id}/pay`,{method:'POST',body:'{}'}),'Inspection statement credited to wallet.')}>Credit inspection wallet ↗</Button>}{user.role==='admin'&&statement.status==='paid'&&statement.holdback>0&&!statement.holdbackReleasedAt&&Date.now()>=Number(statement.holdbackReleaseAt||0)&&<Button className="secondaryButton" onClick={()=>run(()=>api(`/admin/statements/${statement.id}/release-holdback`,{method:'POST',body:'{}'}),'Holdback credited to inspection wallet.')}>Release holdback ↗</Button>}{statement.status==='paid'&&<span className="statusChip ok">Credited to wallet</span>}</div>)}</div></>;
}
