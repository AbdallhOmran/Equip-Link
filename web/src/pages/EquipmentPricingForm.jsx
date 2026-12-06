import { useState, useEffect } from 'react';

import { amount, listedUnitRate } from '../lib/helpers.js';
import { Button } from '../components/Button.jsx';

export function EquipmentPricingForm({item,api,run}){
  const [form,setForm]=useState({dailyRate:String((item.dailyRate||0)/100),monthlyDiscount:String((item.monthlyDiscountBps||0)/100),yearlyDiscount:String((item.yearlyDiscountBps||0)/100)});
  useEffect(()=>setForm({dailyRate:String((item.dailyRate||0)/100),monthlyDiscount:String((item.monthlyDiscountBps||0)/100),yearlyDiscount:String((item.yearlyDiscountBps||0)/100)}),[item.id,item.dailyRate,item.monthlyDiscountBps,item.yearlyDiscountBps]);
  const preview={dailyRate:Math.round(Number(form.dailyRate||0)*100),monthlyDiscountBps:Math.round(Number(form.monthlyDiscount||0)*100),yearlyDiscountBps:Math.round(Number(form.yearlyDiscount||0)*100)};
  return <form className="pricingEditorForm" onSubmit={event=>{event.preventDefault();run(()=>api(`/equipment/${item.id}/pricing`,{method:'PATCH',body:JSON.stringify({dailyRate:preview.dailyRate,monthlyDiscountBps:preview.monthlyDiscountBps,yearlyDiscountBps:preview.yearlyDiscountBps})}),'Rental prices saved.');}}><label>Daily price (EGP)<input type="number" min="1" step="1" value={form.dailyRate} onChange={event=>setForm({...form,dailyRate:event.target.value})} required/></label><label>Monthly discount (%)<input type="number" min="0" max="90" step="0.1" value={form.monthlyDiscount} onChange={event=>setForm({...form,monthlyDiscount:event.target.value})} required/></label><label>Yearly discount (%)<input type="number" min="0" max="90" step="0.1" value={form.yearlyDiscount} onChange={event=>setForm({...form,yearlyDiscount:event.target.value})} required/></label><small>Month: {amount(listedUnitRate(preview,'month'))} · Year: {amount(listedUnitRate(preview,'year'))}</small><Button className="secondaryButton">Save prices</Button></form>;
}
