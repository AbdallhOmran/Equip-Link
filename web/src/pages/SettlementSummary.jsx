import { amount } from '../lib/helpers.js';
import { Button } from '../components/Button.jsx';

export function SettlementSummary({rental,user,platform,api,run}){
  const mock=platform?.checkoutMode==='mock';
  const depositRefund=Number(rental.depositRefund??rental.refund)||0;
  const earlyRefund=Number(rental.earlyReturnRefundAmount)||0;
  const refundDue=Number(rental.refund??(depositRefund+earlyRefund))||0;
  const deposit=Number(rental.quote?.deposit)||0;
  const damage=Number(rental.deduction)||0;
  const damageFromDeposit=Math.min(deposit,damage);
  const rentalShare=Math.max(0,(Number(rental.ownerPayout)||0)-damageFromDeposit);
  const claimAmount=Number(rental.claim?.decidedAmount??rental.claim?.liability)||0;
  const canRecalculate=user.role==='admin'&&mock&&rental.claim&&['accepted','decided'].includes(rental.claim.status)&&!rental.settlementRecalculatedAt&&!rental.payoutProcessedAt&&!rental.refundSubmittedAt&&rental.refundMode!=='simulated';
  const refundStatus=rental.refundStatus==='refunded'?'Refund recorded':rental.refundStatus==='awaiting_refund_provider'?'Awaiting refund':rental.refundStatus;
  return <div className="settlementBox"><b>Settlement summary</b>
    {claimAmount>0&&<span>Approved damage amount {amount(claimAmount)}</span>}
    {rental.ownerPayout>0&&<><span>Owner rental share {amount(rentalShare)}</span>{damageFromDeposit>0&&<span>Damage taken from deposit {amount(damageFromDeposit)}</span>}<span>Net added to owner wallet {amount(rental.ownerPayout)} · {rental.payoutStatus==='credited_to_wallet'?'Credited to owner wallet':rental.payoutStatus==='simulated_paid'?'Payout recorded':rental.payoutStatus==='awaiting_payout_provider'?'Awaiting payout':rental.payoutStatus}</span></>}
    {rental.platformRevenue>0&&<span>Platform revenue {amount(rental.platformRevenue)}</span>}
    {earlyRefund>0&&<span>Agreed early return rent refund {amount(earlyRefund)} · {refundStatus}</span>}
    {depositRefund>0&&<span>Deposit returned {amount(depositRefund)} · {refundStatus}</span>}
    {rental.shortfall>0&&<span>Damage beyond deposit {amount(rental.shortfall)}</span>}
    {canRecalculate&&<Button className="secondaryButton" onClick={()=>run(()=>api(`/admin/rentals/${rental.id}/recalculate-settlement`,{method:'POST',body:'{}'}),'Settlement updated from the approved repair amount.')}>Update settlement from the approved repair amount ↗</Button>}
    {user.role==='admin'&&rental.refundStatus==='awaiting_refund_provider'&&<Button className="secondaryButton" onClick={()=>{const confirmation=mock?'Record this refund?':`Send the ${amount(refundDue)} refund through Paymob?`;if(window.confirm(confirmation))run(()=>api(`/admin/rentals/${rental.id}/refund`,{method:'POST',body:'{}'}),mock?'Refund recorded.':'Refund request sent to Paymob.');}}>{mock?'Record refund':'Process customer refund'} ↗</Button>}
    {rental.refundStatus==='refund_review_required'&&<span>Refund needs review before retrying.</span>}
  </div>;
}
