import { useState } from 'react';

import { Panel } from '../components/Panel.jsx';

import { Empty } from '../components/EmptyState.jsx';

import { rentalStatusText } from './rentalStatusText.js';

import { Status } from '../components/StatusBadge.jsx';

import { RentalDetail } from './RentalDetail.jsx';
import { Button } from '../components/Button.jsx';

export function RentalsPage({data,api,run,user,claimsOnly=false,platform,language,loading=false,view='Rentals'}){const [open,setOpen]=useState(null);const requestStatuses=new Set(['requested','negotiating','agreement','payment','rejected','cancelled','expired']);const rentalStatuses=new Set(['handover','active','early_return_negotiation','return','inspection','settlement','completed']);const rentals=(data.rentals||[]).filter(r=>claimsOnly?r.status==='settlement':view==='Requests'?requestStatuses.has(r.status):view==='Rentals'?rentalStatuses.has(r.status):true);return <><div className="pageIntro"><p>{language==='ar'?(view==='Requests'?'تابع طلبات الإيجار التي لم تتحول إلى إيجارات جارية بعد.':'تابع الإيجارات المقبولة ومراحل التسليم والإرجاع والتسوية.'):(view==='Requests'?'Review rental requests that have not become active rentals yet.':'Track accepted rentals through handover, return, and settlement.')}</p><span className="countPill">{rentals.length} {view==='Requests'?'requests':'rentals'}</span></div>{rentals.length===0?(loading?<Panel title="Loading rentals" body="Getting the latest rental requests."/>:<Empty title="Nothing here yet" body="Start with the marketplace to find equipment and request a rental." action="Browse marketplace"/>):<div className="listStack">{rentals.map(r=><article className="rentalCard" key={r.id}><Button className="rentalHead" onClick={()=>setOpen(open===r.id?null:r.id)}><div><span className="eyebrow">{r.startDate} → {r.endDate}</span><h3>{r.equipment?.name||r.id}</h3><small className="rentalCounterparty">{user?.companyId===r.renterCompanyId?(language==='ar'?'المالك':'Owner'):(language==='ar'?'الشركة المستأجرة':'Renter company')}: <b>{user?.companyId===r.renterCompanyId?(r.ownerCompany?.name||'—'):(r.renterCompany?.name||'—')}</b></small><small>{rentalStatusText(r.status,language)}</small></div><Status status={r.status}/><span>⌄</span></Button>{open===r.id&&<RentalDetail rental={r} api={api} run={run} user={user} platform={platform} language={language}/>}</article>)}</div>}</>}
