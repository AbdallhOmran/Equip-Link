export function homeCardsFor(user,mode){
  if(user.role==='inspector')return [
    {icon:'✓',title:'Your assigned inspections',body:'Review scheduled jobs, complete the checklist, and submit reports.',action:'Open my tasks',page:'My tasks'},
    {icon:'?',title:'Inspection workflow guide',body:'Review the steps for a complete inspection report.',action:'Open guide',page:'Help'}
  ];
  if(user.role==='inspection_admin')return [
    {icon:'▤',title:'Assign inspection jobs',body:'Schedule incoming requests and assign them to your inspectors.',action:'Open inbox',page:'Inbox'},
    {icon:'✓',title:'Review inspection reports',body:'Check submitted reports and approve them or request changes.',action:'Review inspections',page:'Inspections'},
    {icon:'≋',title:'Inspection company statements',body:'Review payouts and released holdbacks.',action:'Open statements',page:'Statements'}
  ];
  if(user.role==='admin')return [
    {icon:'⌂',title:'Review company applications',body:'Approve eligible companies so they can rent or list equipment.',action:'Review companies',page:'Companies'},
    {icon:'✓',title:'Monitor inspections',body:'Review jobs, reports, and overdue work.',action:'Open inspections',page:'Inspections'},
    {icon:'⊞',title:'Check the platform ledger',body:'Review balances and confirm transactions remain balanced.',action:'Open ledger',page:'Ledger'}
  ];
  const renting=user.company?.type==='renter'||(user.company?.type==='both'&&mode!=='lending');
  return renting?[
    {icon:'⌕',title:'Browse verified equipment',body:'See equipment with a current inspection report.',action:'Open marketplace',page:'Marketplace'},
    {icon:'⇄',title:'Track your rental requests',body:'Review offers, payment, handover, and return steps.',action:'Open rentals',page:'Rentals'},
    {icon:'◉',title:'Review rental payments',body:'See charges, held deposit, and final settlement.',action:'Open wallet',page:'Wallet'}
  ]:[
    {icon:'▰',title:'Manage your equipment',body:'List a machine and arrange independent certification.',action:'Open equipment',page:'My equipment'},
    {icon:'↗',title:'Review rental requests',body:'Respond to renter requests and agree on rental terms.',action:'Open requests',page:'Requests'},
    {icon:'⇄',title:'Track active rentals',body:'Follow handover, return, inspection, and settlement.',action:'Open rentals',page:'Rentals'}
  ];
}
