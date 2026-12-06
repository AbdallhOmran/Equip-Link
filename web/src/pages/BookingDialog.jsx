import { dateInputString, addInputDays, rentalUnitDays, listedUnitRate, rentalUnitLabel, rentalUnitCount, amount } from '../lib/helpers.js';

import { useState, useEffect } from 'react';

import { DatePickerField } from './DatePickerField.jsx';
import { Button } from '../components/Button.jsx';

export function BookingDialog({item,close,onRequestSent,api,run,platform,language}){
  const serverNow=Number(platform?.serverNow)||Date.now();
  const leadTime=Math.max(72*60*60*1000,Number(platform?.minimumLeadTimeMs)||0);
  const minimumDate=dateInputString(serverNow+leadTime);
  const [startDate,setStart]=useState(minimumDate);
  const [endDate,setEnd]=useState(()=>addInputDays(minimumDate,4));
  const [pricingUnit,setPricingUnit]=useState('day');
  const [offerAmount,setOfferAmount]=useState('');
 useEffect(()=>{if(startDate<minimumDate){setStart(minimumDate);setEnd(addInputDays(minimumDate,4));}},[minimumDate]);
  const days=Math.max(1,Math.floor((Date.parse(endDate)-Date.parse(startDate))/86400000)+1);
  const units=pricingUnit==='day'?days:Math.ceil(days/rentalUnitDays(pricingUnit));
  const listedRate=listedUnitRate(item,pricingUnit);
  const defaultOffer=(listedRate/100).toFixed(2);
  const offerUnitRate=Math.round(Number(offerAmount||defaultOffer)*100);
  const rent=offerUnitRate*units;
  const unitDiscount=pricingUnit==='month'?Number(item.monthlyDiscountBps)||0:pricingUnit==='year'?Number(item.yearlyDiscountBps)||0:0;
  const listSavings=Math.max(0,Math.round(Number(item.dailyRate||0)*rentalUnitDays(pricingUnit)*units*unitDiscount/10000));
  const ar=language==='ar';
  return <div className="modalBack"><form className="modal" onSubmit={event=>{event.preventDefault();run(async()=>{await api('/rentals',{method:'POST',body:JSON.stringify({equipmentId:item.id,startDate,endDate,pricingUnit,offerUnitRate})});close();onRequestSent?.();},'Rental request sent to the owner.');}}><Button type="button" className="modalClose" onClick={close} aria-label={ar?'إغلاق نافذة طلب الإيجار':'Close rental request'} title={ar?'إغلاق':'Close'}>×</Button><span className="eyebrow">START A REQUEST</span><h2>{item.name}</h2><label>{ar?'وحدة تسعير الإيجار':'Rental price unit'}<small className="dateHelp">{ar?'مالك المعدة يحدد خصم الشهر والسنة، و0% يعني بدون خصم.':'The owner sets optional monthly and yearly discounts; 0% means no discount.'}</small><select value={pricingUnit} onChange={event=>{setPricingUnit(event.target.value);setOfferAmount('');}}><option value="day">{ar?'باليوم':'Per day'}</option><option value="month">{ar?'بالشهر (30 يومًا)':'Per month (30 days)'}</option><option value="year">{ar?'بالسنة (365 يومًا)':'Per year (365 days)'}</option></select></label><label>Start date <small className="dateHelp">DD/MM/YYYY · Choose a date at least 3 days ahead</small><DatePickerField label="Start date" value={startDate} min={minimumDate} onChange={value=>{setStart(value);if(endDate<value)setEnd(value);}}/></label><label>End date <small className="dateHelp">DD/MM/YYYY · Choose from the calendar</small><DatePickerField label="End date" value={endDate} min={startDate||minimumDate} onChange={setEnd}/></label><label>{ar?'عرضك لكل':'Your offer per'} {rentalUnitLabel(pricingUnit,language)} ({ar?'جنيه':'EGP'})<small className="dateHelp">{ar?'يمكنك اقتراح سعر مختلف، والمالك يقدر يوافق أو يرد بعرض آخر.':'You can offer a different price; the owner can accept or counter.'}</small><input type="number" min="0.01" step="0.01" value={offerAmount||defaultOffer} onChange={event=>setOfferAmount(event.target.value)} required/></label><div className="quoteBox"><span>{rentalUnitCount(units,pricingUnit,language)} · {days} days <b>{amount(rent)}</b></span>{listSavings>0&&<span>Owner's {unitDiscount/100}% {rentalUnitLabel(pricingUnit)} discount <b>−{amount(listSavings)}</b></span>}<span>Service fee <b>{amount(rent*.04)}</b></span><strong>Separate deposit · 2 daily rates <b>{amount(item.dailyRate*2)}</b></strong></div><Button className="button" type="submit">{ar?'إرسال طلب الإيجار للمالك':'Send rental request to owner'} ↗</Button></form></div>;
}
