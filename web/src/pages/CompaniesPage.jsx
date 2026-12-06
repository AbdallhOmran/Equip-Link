import { useState } from 'react';

import { Status } from '../components/StatusBadge.jsx';
import { Button } from '../components/Button.jsx';

export function CompaniesPage({data,api,run}){
  const [reason,setReason]=useState('Please update the company details and apply again.');
  const companies=data.companies||[];
  return <><div className="pageIntro"><p>Review company applications before they can rent or list equipment.</p></div><div className="listStack">{companies.map(company=><div className="listRow companyRow" key={company.id}><div className="rowIcon">Co</div><div className="rowText"><b>{company.name}</b><small>{company.type} · {company.city} · {company.status}{company.rejectionReason?` · ${company.rejectionReason}`:''}</small></div><Status status={company.status}/>{company.status==='pending'&&<><Button className="button smallButton" onClick={()=>run(()=>api(`/companies/${company.id}/approve`,{method:'POST',body:'{}'}),'Company approved.')}>Approve</Button><input aria-label="Reason for rejecting company" value={reason} onChange={event=>setReason(event.target.value)}/><Button className="dangerButton" onClick={()=>run(()=>api(`/companies/${company.id}/reject`,{method:'POST',body:JSON.stringify({reason})}),'Company rejected with a reason.')}>Reject</Button></>}</div>)}</div></>;
}
