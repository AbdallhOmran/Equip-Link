import { useState, useEffect } from 'react';

import { amount, rentalUnitLabel, rentalUnitCount } from '../lib/helpers.js';

import { rentalActionSuccess } from './rentalActionSuccess.js';

import { rentalActionError } from './rentalActionError.js';

import { rentalStatusText } from './rentalStatusText.js';

import { MoneyBar } from './MoneyBar.jsx';

import { RentalAgreement } from './RentalAgreement.jsx';

import { SettlementSummary } from './SettlementSummary.jsx';

import { rentalEventText } from './rentalEventText.js';
import { Button } from '../components/Button.jsx';

export function RentalDetail({rental,api,run,user,platform,language}){
  const [counter,setCounter]=useState(String(rental.agreedRate/100));
  useEffect(()=>setCounter(String(rental.agreedRate/100)),[rental.id,rental.agreedRate]);
  const [repair,setRepair]=useState(String(((rental.claim?.repairCost??rental.damageCost)||0)/100));
  useEffect(()=>setRepair(String(((rental.claim?.repairCost??rental.damageCost)||0)/100)),[rental.id,rental.claim?.repairCost,rental.damageCost]);
  const [agreementCode,setAgreementCode]=useState('');
  const [agreementCodeSent,setAgreementCodeSent]=useState(false);
  const [handoverInput,setHandoverInput]=useState('');
  const [returnCodeInput,setReturnCodeInput]=useState('');
  const [returnCodeError,setReturnCodeError]=useState('');
  const [returnCodeConfirmed,setReturnCodeConfirmed]=useState(false);
  const [actionError,setActionError]=useState('');
  const [actionNotice,setActionNotice]=useState('');
  const [paymentPhone,setPaymentPhone]=useState(user.phone||'');
  const defaultReturnDate=new Date(Date.now()+86400000).toISOString().slice(0,10);
  const [earlyReturnDate,setEarlyReturnDate]=useState(defaultReturnDate);
  const [earlyReturnRefund,setEarlyReturnRefund]=useState('');
  useEffect(()=>{const days=Math.max(0,Math.ceil((Date.parse(`${rental.endDate}T00:00:00Z`)-Date.parse(`${earlyReturnDate}T00:00:00Z`))/86400000));setEarlyReturnRefund(String(((Number(rental.quote?.rent)||0)*days/Math.max(1,Number(rental.days)||1)/100).toFixed(2)));},[rental.id,rental.endDate,rental.days,rental.quote?.rent,earlyReturnDate]);
  const actions=rental.actions||[];
  const agreementSide=user.companyId===rental.renterCompanyId?'renter':user.companyId===rental.ownerCompanyId?'owner':null;
  async function act(action,extra={},onError,onSuccess,successMessage){
    if(action==='accept_early_return'){const offer=rental.earlyReturnOffers?.at(-1);const prompt=language==='ar'?`تأكيد الاتفاق؟ موعد التسليم ${offer?.returnDate} والمبلغ المسترد من الإيجار ${amount(offer?.refundAmount)}. بعد الموافقة يبدأ تسليم المعدة والفحص.`:`Accept these terms? Return date ${offer?.returnDate}; rent refund ${amount(offer?.refundAmount)}. Handover and inspection start after acceptance.`;if(!window.confirm(prompt))return;}
    if(['cancel','reject','withdraw','object_claim'].includes(action)&&!window.confirm(`Continue with ${action.replaceAll('_',' ')}?`))return;
    setActionError('');setActionNotice('');
    const message=successMessage===undefined?rentalActionSuccess(action,language):successMessage;
    await run(()=>api(`/rentals/${rental.id}/actions`,{method:'POST',body:JSON.stringify({action,...extra})}),null,problem=>onError?onError(problem):setActionError(rentalActionError(problem,language)),result=>onSuccess?onSuccess(result):setActionNotice(message));
  }
  const stages=['requested','negotiating','agreement','payment','handover','active','early_return_negotiation','return','settlement','completed'];
  const active=stages.indexOf(rental.status);
  const isRenter=user.companyId===rental.renterCompanyId;
  const ownerVerified=(rental.handoverConfirmations||[]).includes('owner');
  return <div className="rentalDetail">
    <div className="journeyTrack">{stages.map((stage,index)=><div className={`journeyStop ${index<active?'done':''} ${index===active?'current':''}`} key={stage}><i>{index<active?'✓':index===active?'●':''}</i><small>{rentalStatusText(stage,language)}</small></div>)}</div>
    <MoneyBar quote={rental.quote}/>
    <div className="priceNegotiationSummary"><span>Owner's listed price <b>{amount(rental.listedRate||rental.quote?.listedUnitRate)} / {rentalUnitLabel(rental.pricingUnit||'day',language)}</b></span><span>Current offer <b>{amount(rental.agreedRate)} / {rentalUnitLabel(rental.pricingUnit||'day',language)}</b></span></div>
    <div className="quoteBox"><span>{rentalUnitCount(rental.quote?.pricingUnits||rental.days,rental.pricingUnit||'day',language)} · Rent <b>{amount(rental.quote?.rent)}</b></span><span>Service fee <b>{amount(rental.quote?.serviceFee)}</b></span>{Number(rental.quote?.protectionFee)>0&&<span>{language==='ar'?'رسوم الحماية المتفق عليها سابقاً':'Previously agreed protection fee'} <b>{amount(rental.quote.protectionFee)}</b></span>}<span>Inspection share <b>{amount(rental.quote?.renterInspectionShare)}</b></span><b className="dueNow">Due now <span>{amount(rental.quote?.dueNow)}</span></b><strong>Deposit held separately <b>{amount(rental.quote?.deposit)}</b></strong></div>
    {rental.offers?.length>0&&<div className="offerHistory"><b>Offer history · price per {rentalUnitLabel(rental.pricingUnit||'day',language)}</b>{rental.offers.map(offer=><span key={offer.id}><i>{offer.side==='owner'?'Owner':'Renter'}</i><b>{amount(offer.amount)}</b><small>{offer.status.replaceAll('_',' ')}</small></span>)}</div>}
    {['agreement','payment','handover','active','return','inspection','settlement','completed'].includes(rental.status)&&<RentalAgreement rental={rental} language={language}/>}
    {rental.status==='agreement'&&agreementSide&&rental.agreementConfirmedAt?.[agreementSide]&&<div className="message">{language==='ar'?'تم تأكيدك. في انتظار تأكيد الشركة الأخرى للاتفاق.':'You confirmed. Waiting for the other company to confirm the agreement.'}</div>}
    {platform?.checkoutMode==='unavailable'&&rental.status==='payment'&&<div className="message">Secure rental checkout is not connected yet. No payment will be taken.</div>}
    {rental.returnReport?.status==='approved'&&<section className="reportEvidence"><h4>Return inspection report · {rental.returnReport.result}</h4><p>{rental.returnReport.notes}</p><div className="photoGallery">{rental.returnReport.photos?.map(photo=><a href={photo.url} target="_blank" rel="noreferrer" key={photo.url}><img src={photo.url} alt={photo.angle}/><small>{photo.angle}</small></a>)}</div>{rental.returnReport.findings?.map((finding,index)=><p key={index}>{finding.classification.replaceAll('_',' ')}: {finding.description} · {amount(finding.estimatedCost)}</p>)}</section>}
    {rental.status==='handover'&&isRenter&&rental.handoverCode&&<div className="codeBox">{language==='ar'?'كود التسليم — أعطه للمالك عند وصول المعدة، ولا تشاركه قبل التسليم.':'Handover code — give it to the owner when the equipment arrives. Keep it private until then.'}<b>{rental.handoverCode}</b></div>}
    {rental.status==='handover'&&!isRenter&&!ownerVerified&&<div className="message">{language==='ar'?'أدخل كود التسليم الذي يعطيه لك المستأجر بعد وصول المعدة فعلياً.':'Enter the handover code provided by the renter after the equipment physically arrives.'}</div>}
    {rental.status==='handover'&&!isRenter&&ownerVerified&&<div className="message">{language==='ar'?'تحققت من الكود. في انتظار تأكيد المستأجر استلام المعدة.':'Code verified. Waiting for the renter to confirm receipt of the equipment.'}</div>}
    {rental.status==='handover'&&isRenter&&ownerVerified&&<div className="message">{language==='ar'?'أكد استلام المعدة بعد وصولها فعلياً.':'Confirm receipt only after the equipment has physically arrived.'}</div>}
    {rental.status==='return'&&rental.returnCode&&<div className="codeBox">{language==='ar'?'كود الإرجاع — أعطه للمستأجر عند تسليم المعدة للمالك.':'Return code — give it to the renter when returning the equipment to you.'}<b>{rental.returnCode}</b></div>}
    {rental.status==='return'&&!isRenter&&!rental.returnCodeVerifiedAt&&<div className="message">{language==='ar'?'في انتظار إدخال المستأجر كود الإرجاع عند تسليم المعدة.':'Waiting for the renter to enter your return code when handing the equipment back.'}</div>}
    {rental.status==='return'&&!isRenter&&rental.returnCodeVerifiedAt&&<div className="message">{language==='ar'?'تحقق المستأجر من الكود. أكد الاستلام بعد وصول المعدة إليك فعلياً.':'The renter verified the code. Confirm receipt after the equipment physically reaches you.'}</div>}
    {rental.status==='early_return_negotiation'&&rental.earlyReturnOffers?.length>0&&(()=>{const offer=rental.earlyReturnOffers.at(-1);return <section className="earlyReturnOffer"><b>{language==='ar'?'آخر اقتراح للإرجاع المبكر':'Latest early return proposal'}</b><span>{language==='ar'?'مقدم من':'Proposed by'}: {offer.side==='owner'?(language==='ar'?'المالك':'Owner'):(language==='ar'?'المستأجر':'Renter')}</span><span>{language==='ar'?'موعد التسليم':'Return date'}: <strong>{offer.returnDate}</strong></span><span>{language==='ar'?'المبلغ المسترد من الإيجار':'Rent refund'}: <strong>{amount(offer.refundAmount)}</strong></span><small>{language==='ar'?'المبلغ المتفق عليه يُضاف إلى رد التأمين بعد فحص الإرجاع، ويُخصم من مستحقات المالك.':'The agreed amount is added to the deposit refund after return inspection and deducted from the owner payout.'}</small></section>;})()}
    {['completed','cancelled'].includes(rental.status)&&<SettlementSummary rental={rental} user={user} platform={platform} api={api} run={run}/>}
    <div className="actionRow">{actions.map(action=>{
      if(action==='request_early_return'||action==='counter_early_return')return <form className="earlyReturnForm" key={action} onSubmit={event=>{event.preventDefault();act(action,{returnDate:earlyReturnDate,refundAmount:Math.round(Number(earlyReturnRefund)*100)},null,null,language==='ar'?'تم إرسال اقتراح موعد ومبلغ الإرجاع للطرف الآخر.':'Your return date and refund proposal was sent to the other company.');}}><label>{language==='ar'?'موعد تسليم المعدة':'Equipment return date'}<input type="date" min={new Date().toISOString().slice(0,10)} max={new Date(Date.parse(`${rental.endDate}T00:00:00Z`)-86400000).toISOString().slice(0,10)} value={earlyReturnDate} onChange={event=>setEarlyReturnDate(event.target.value)} required/></label><label>{language==='ar'?'المبلغ المطلوب رده من الإيجار (جنيه)':'Rent refund requested (EGP)'}<input type="number" min="0" step="0.01" value={earlyReturnRefund} onChange={event=>setEarlyReturnRefund(event.target.value)} required/></label><small>{language==='ar'?'الطرف الآخر يقدر يوافق أو يرفض أو يرسل اقتراحاً مضاداً. الحد الأعلى هو قيمة إيجار الأيام المتبقية المحسوبة بالتناسب.':'The other party can accept, reject, or counter. The maximum is the prorated rent for unused days.'}</small><Button className="secondaryButton">{action==='request_early_return'?(language==='ar'?'إرسال اقتراح الإرجاع المبكر':'Propose early return'):(language==='ar'?'إرسال اقتراح مقابل':'Send counteroffer')} ↗</Button></form>;
      if(action==='accept_early_return'||action==='reject_early_return')return <Button className={action==='reject_early_return'?'dangerButton':'button'} key={action} onClick={()=>act(action,{},null,null,action==='accept_early_return'?(language==='ar'?'تم الاتفاق. بدأت إجراءات التسليم والفحص.':'Terms accepted. Return handover and inspection have started.'):(language==='ar'?'تم رفض الاقتراح. يظل الإيجار جارياً حسب الاتفاق الأصلي.':'Proposal declined. The original rental remains active.'))}>{action==='accept_early_return'?(language==='ar'?'قبول الموعد والمبلغ':'Accept date and amount'):(language==='ar'?'رفض الإرجاع المبكر':'Decline early return')}</Button>;
      if(action==='start_return')return <Button className="button" key={action} onClick={()=>act(action)}>{language==='ar'?'بدء إجراءات الإرجاع':'Start return process'} ↗</Button>;
      if(action==='counter')return <form className="inlineAction" key={action} onSubmit={event=>{event.preventDefault();act(action,{amount:Math.round(Number(counter)*100)});}}><label className="counterRateLabel">Your counter per {rentalUnitLabel(rental.pricingUnit||'day',language)} (EGP)<input aria-label={`Counter rate per ${rentalUnitLabel(rental.pricingUnit||'day',language)} in EGP`} type="number" min="0.01" step="0.01" value={counter} onChange={event=>setCounter(event.target.value)}/></label><Button className="button">Counter offer</Button></form>;
      if(action==='raise_claim'||action==='decide_claim')return <form className="inlineAction" key={action} onSubmit={event=>{event.preventDefault();act(action,action==='raise_claim'?{repairCost:Math.round(Number(repair)*100),reason:'New damage listed in the return inspection.'}:{decidedAmount:Math.round(Number(repair)*100)});}}><input aria-label="Claim amount in EGP" type="number" min="0" value={repair} onChange={event=>setRepair(event.target.value||'0')}/><Button className="button">{action.replaceAll('_',' ')}</Button></form>;
      if(action==='confirm_agreement')return <div className="inlineAction" key={action}>{!agreementCodeSent?<Button type="button" className="secondaryButton" onClick={()=>run(async()=>{await api(`/rentals/${rental.id}/agreement-code`,{method:'POST',body:'{}'});setAgreementCodeSent(true);},'Confirmation code sent to your account email.')}>Email me a confirmation code</Button>:<form className="inlineAction" onSubmit={event=>{event.preventDefault();act(action,{otp:agreementCode});}}><input aria-label="Six-digit agreement code" type="text" inputMode="numeric" pattern="[0-9]{6}" minLength="6" maxLength="6" placeholder="6-digit email code" required value={agreementCode} onChange={event=>setAgreementCode(event.target.value)}/><Button className="button">Confirm agreement</Button><Button type="button" className="quiet" onClick={()=>{setAgreementCodeSent(false);setAgreementCode('');}}>Send a new code</Button></form>}</div>;
      if(action==='confirm_handover'&&isRenter)return <Button className="button" key={action} onClick={()=>act(action)}>{language==='ar'?'تأكيد استلام المعدة':'Confirm equipment received'} ↗</Button>;
      if(action==='confirm_handover')return <form className="inlineAction" key={action} onSubmit={event=>{event.preventDefault();act(action,{otp:handoverInput});}}><input aria-label="Handover code provided by renter" type="text" inputMode="numeric" pattern="[0-9]{6}" minLength="6" maxLength="6" placeholder={language==='ar'?'أدخل كود المستأجر المكوّن من 6 أرقام':'Enter renter’s 6-digit code'} required value={handoverInput} onChange={event=>setHandoverInput(event.target.value)}/><Button className="button">{language==='ar'?'تحقق من التسليم':'Verify handover'}</Button></form>;
      if(action==='confirm_return_code')return returnCodeConfirmed||rental.returnCodeVerifiedAt?null:<form className="inlineAction returnCodeAction" key={action} onSubmit={event=>{event.preventDefault();setReturnCodeError('');act(action,{otp:returnCodeInput},problem=>setReturnCodeError(language==='ar'&&problem.message.includes('does not match')?'الكود غير مطابق. راجع الأرقام الستة الظاهرة عند المالك وحاول مرة أخرى.':problem.message),()=>{setReturnCodeConfirmed(true);setReturnCodeInput('');},null);}}><input className="returnCodeInput" aria-label="Return code provided by owner" type="text" inputMode="numeric" pattern="[0-9]{6}" minLength="6" maxLength="6" placeholder={language==='ar'?'أدخل كود الإرجاع المكوّن من 6 أرقام':'Enter the 6-digit return code'} required value={returnCodeInput} onChange={event=>{setReturnCodeInput(event.target.value);setReturnCodeError('');}}/><Button className="button">{language==='ar'?'تأكيد كود الإرجاع':'Confirm return code'}</Button>{returnCodeError&&<small className="returnCodeError" role="alert">{returnCodeError}</small>}</form>;
      if(action==='pay')return <form className="inlineAction" key={action} onSubmit={event=>{event.preventDefault();run(async()=>{const result=await api(`/rentals/${rental.id}/checkout`,{method:'POST',body:JSON.stringify({phone:paymentPhone})});if(result.checkoutUrl)window.location.assign(result.checkoutUrl);},'Rental payment completed from your wallet.');}}><Button className="button">Pay from wallet ↗</Button></form>;
      return <Button className={['reject','cancel','withdraw','object_claim'].includes(action)?'dangerButton':'button'} key={action} onClick={()=>act(action)}>{action.replaceAll('_',' ')} ↗</Button>;
    })}</div>
    {actionError&&<div className="actionInlineError" role="alert">{actionError}</div>}{actionNotice&&<div className="actionInlineSuccess" role="status">{actionNotice}</div>}
    {rental.status==='return'&&isRenter&&(returnCodeConfirmed||rental.returnCodeVerifiedAt)&&<div className="returnCodeSuccess" role="status">{language==='ar'?'تم تأكيد الكود. في انتظار تأكيد المالك استلام المعدة.':'Code confirmed. Waiting for the owner to confirm receipt of the equipment.'}</div>}
    {rental.claim&&<div className="claimBox"><b>{language==='ar'?'مبلغ التلف المعتمد':'Approved damage amount'}: {amount(rental.claim.decidedAmount??rental.claim.liability)}</b><span>{language==='ar'?'تكلفة الإصلاح':'Repair cost'} {amount(rental.claim.repairCost)} · {rental.claim.status}</span></div>}
    {rental.events?.length>0&&<div className="eventLine" dir={language==='ar'?'rtl':'ltr'}><strong>{language==='ar'?'سجل خطوات الإيجار':'Rental activity'}</strong>{[...new Map(rental.events.map(item=>[`${item.rentalId}:${item.userId}:${item.event}:${item.createdAt}`,item])).values()].map(item=><span key={item.id||`${item.event}:${item.createdAt}`}>{rentalEventText(item.event,language)}</span>)}</div>}
  </div>;
}
