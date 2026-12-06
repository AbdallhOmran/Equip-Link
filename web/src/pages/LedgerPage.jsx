import { amount } from '../lib/helpers.js';

import { Empty } from '../components/EmptyState.jsx';

export function LedgerPage({data}){const balances=data.balances||{};return <><div className="pageIntro"><p>Each saved money movement must have equal debits and credits.</p><span className={`statusChip ${data.balanced?'ok':'wait'}`}>{data.balanced?'All transactions balance':'Review a transaction'}</span></div><div className="listStack">{Object.keys(balances).length?Object.entries(balances).map(([account,balance])=><div className="listRow" key={account}><div className="rowIcon">₤</div><div className="rowText"><b>{account}</b><small>Computed from transaction entries</small></div><strong>{amount(Math.abs(balance))}{balance<0?' · debit net':''}</strong></div>):<Empty title="No money movements yet" body="Recorded financial movements will appear here." action="Open equipment"/>}</div></>}
