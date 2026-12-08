/* Small, local-only interactions for the static HTML preview. */
(() => {
 const brand = document.querySelector('.clean-brand');
 if (brand) {
   const logo = document.createElement('img');
   logo.src = 'assets/omneeverse-logo.png';
   logo.alt = 'Omneeverse';
   logo.style.cssText = 'display:block;width:168px;max-width:100%;height:auto';
   brand.replaceChildren(logo);
 }
 const dialogStyles=document.createElement('link');dialogStyles.rel='stylesheet';dialogStyles.href='assets/dialog-system.css';document.head.append(dialogStyles);
 const menu = document.querySelector('.mobile-menu');
 const closeMenu = () => { document.body.classList.remove('navigation-open'); menu?.setAttribute('aria-expanded','false'); };
 menu?.addEventListener('click', () => { const open = document.body.classList.toggle('navigation-open'); menu.setAttribute('aria-expanded', String(open)); });
 const pages = [
  ['Dashboard','home.html'],['My approvals','my-actions.html'],['Employees','organization--employees.html'],['Leave management','organization--leave-applications--schedule.html'],['Leave balances','organization--leave-balances.html'],['Claims','organization--claims.html'],['Claim balances','organization--claim-balances.html'],['Timesheets','organization--timesheets.html'],['Payroll','organization--pay-runs.html'],['Pay items','organization--pay-items.html'],['Projects','organization--projects.html'],['Clients','organization--projects--clients.html'],['Appraisals','organization--appraisals.html'],['Reports','organization--reports.html'],['Settings','organization--settings.html'],['My profile','me.html'],['My payslips','me--payslips.html'],['My leave','me--leave-applications--schedule.html'],['My claims','me--claim-applications.html'],['Company documents & account','account-home.html'],['All screens','screens.html']
 ];
 const search = document.getElementById('page-search'), results = document.getElementById('search-results');
 search?.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase(); results.replaceChildren(); results.hidden = !query;
  if (!query) return;
  const matches = pages.filter(([label]) => label.toLowerCase().includes(query));
  for (const [label, href] of matches) { const a=document.createElement('a'); a.textContent=label; a.href=href; results.append(a); }
  if(!matches.length){const p=document.createElement('p');p.textContent='No pages found. Try “leave” or “claims”.';results.append(p);}
 });
 search?.addEventListener('keydown', e => { if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('a')?.focus();} if(e.key==='Enter'){const link=results.querySelector('a');if(link)location.href=link.href;} });
 document.addEventListener('keydown', e => { if(e.key==='Escape'){closeMenu();results.hidden=true;} });
 document.addEventListener('click', e => {if(!e.target.closest('.global-search'))results.hidden=true;if(!e.target.closest('.clean-sidebar,.mobile-menu'))closeMenu();});
 const grid = document.getElementById('calendar-grid');
 if(!grid) return;
 const snapshot = new Date(2026,10,26); let month = 10, year = 2026;
 // Events transcribed from the saved organization schedule; no invented attendance data.
 const events = {
  '2026-11-08':['Deepavali','holiday'], '2026-11-09':['Deepavali holiday','holiday'],
  '2026-11-17':['Jane · Medical leave','leave'], '2026-11-27':['Jane · Business outing','leave'],
  '2026-12-03':['Jane · Annual leave PM','leave']
 };
 function renderCalendar(){
  document.getElementById('calendar-month').textContent=new Date(year,month,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  grid.replaceChildren();const first=new Date(year,month,1), offset=(first.getDay()+6)%7;
  const cells=Math.ceil((offset+new Date(year,month+1,0).getDate())/7)*7;
  for(let i=0;i<cells;i++){
   const date=new Date(year,month,i-offset+1), cell=document.createElement('div');
   cell.className='calendar-day'+(date.getMonth()!==month?' outside':'')+(i%7>=5?' weekend':'')+(date.getTime()===snapshot.getTime()?' today':'');
   const day=document.createElement('span');day.className='day-number';day.textContent=date.getDate();cell.append(day);
   const key=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
   if(events[key]){const [label,type]=events[key],link=document.createElement('a');link.className='calendar-event '+type;link.textContent=label;link.title=label;link.href='organization--leave-applications--schedule.html';cell.append(link);}
   grid.append(cell);
  }
 }
 document.getElementById('calendar-prev').addEventListener('click',()=>{if(--month<0){month=11;year--;}renderCalendar();});
 document.getElementById('calendar-next').addEventListener('click',()=>{if(++month>11){month=0;year++;}renderCalendar();});
 document.getElementById('calendar-today').addEventListener('click',()=>{month=snapshot.getMonth();year=snapshot.getFullYear();renderCalendar();});
 renderCalendar();
})();
