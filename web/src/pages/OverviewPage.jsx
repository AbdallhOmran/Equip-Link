import { Metric } from '../components/MetricCard.jsx';

import { amount } from '../lib/helpers.js';

import { QuickCard } from '../components/QuickCard.jsx';

export function OverviewPage({data,setPage}){return <><div className="metricGrid"><Metric title="Companies awaiting review" value={data.pendingCompanies??'—'} tone="lime"/><Metric title="Rentals in progress" value={data.activeRentals??'—'} tone="violet"/><Metric title="Claims needing a decision" value={data.openClaims??'—'} tone="cyan"/><Metric title="Money held in escrow" value={amount(data.escrowBalance)} tone="lime"/><Metric title="Late inspection jobs" value={data.lateJobs??0} tone="cyan"/><Metric title="Statements to pay" value={data.pendingStatements??0} tone="violet"/></div><div className="quickGrid"><QuickCard title="Company approvals" body="Check applications and approve companies." action="Review companies" onClick={()=>setPage('Companies')}/><QuickCard title="Inspection jobs" body={`${data.jobs??0} inspection jobs are in progress.`} action="Review inspections" onClick={()=>setPage('Inspections')}/><QuickCard title="Statements" body="Generate and review inspection company statements." action="Open statements" onClick={()=>setPage('Statements')}/></div></>}
