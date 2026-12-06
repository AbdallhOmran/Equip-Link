import { useRef } from 'react';

import { displayDate } from '../lib/helpers.js';
import { Button } from '../components/Button.jsx';

export function DatePickerField({label,value,min,onChange}){const picker=useRef(null);function openCalendar(){try{picker.current?.showPicker?.();}catch{picker.current?.focus();picker.current?.click();}}return <div className="datePickerField"><input type="text" value={displayDate(value)} placeholder="DD/MM/YYYY" readOnly aria-label={`${label} · DD/MM/YYYY`}/><Button type="button" className="datePickerButton" aria-label={`Choose ${label.toLowerCase()} from calendar`} onClick={openCalendar}>▦</Button><input ref={picker} className="datePickerNative" type="date" lang="en-GB" value={value} min={min} aria-label={`${label} calendar`} onChange={event=>onChange(event.target.value)}/></div>}
