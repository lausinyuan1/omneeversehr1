/* Page-level return navigation. Local dialogs, wizards and list views keep their own controls. */
(() => {
 const nav=window.navigation;
 const page=url=>url.split('#')[0];
 const here=page(location.href);
 const local=url=>{
   if(!url)return false;
   const u=new URL(url,location.href);
   return u.protocol===location.protocol && u.origin===location.origin &&
    (new URL('.',u).href===new URL('.',location.href).href || u.href.split('/').pop()==='Omnee-HR-Settings.html');
 };
 // Older browsers may not expose individual history entries.
 const stateKey='omneeReturn', pending='omneeLastPage';
 let fallback=history.state?.[stateKey];
 if(!nav?.currentEntry){
   try{
     const last=omneeWorkspace.session.getItem(pending);
     omneeWorkspace.session.removeItem(pending);
     if(!fallback && performance.getEntriesByType('navigation')[0]?.type==='navigate' && history.length>1){
       const url=last||document.referrer;
       if(local(url)&&page(url)!==here)fallback={url,depth:1};
     }
     addEventListener('pagehide',()=>omneeWorkspace.session.setItem(pending,location.href));
   }catch{}
   function remember(){
     if(fallback)history.replaceState({...history.state,[stateKey]:fallback},'');
   }
   remember();
   addEventListener('hashchange',()=>{
     fallback=history.state?.[stateKey]||(fallback&&{url:fallback.url,depth:fallback.depth+1});
     remember();
   });
 }
 function previous(){
   if(!nav?.currentEntry)return fallback;
   const entries=nav.entries();
   for(let i=nav.currentEntry.index-1;i>=0;i--){
     const url=entries[i].url;
     if(!local(url))break;
     if(page(url)!==here)return {url,depth:nav.currentEntry.index-i};
   }
 }
 function isReturn(a){
   if(!a||a.hasAttribute('data-fixed-return')||a.id==='return-timesheets'||a.hasAttribute('download')||a.closest('dialog,[role=dialog]'))return false;
   const text=(a.getAttribute('aria-label')||a.textContent).trim();
   return /^(?:←\s*)?Back to\s|^←\s*(?:More settings|Back)$|^Back$/i.test(text);
 }
 function update(){
   // Some exported record screens only had a placeholder link.
   const section=location.pathname.split('/').pop().split('--record')[0];
   for(const a of document.querySelectorAll('a[href="#"]')){
     if(!isReturn(a))continue;
     const label=a.textContent.trim();
     const parent=label==='Back to project'?'organization--projects--record':
       label==='Back to month'?'organization--pay-runs':
       section.endsWith('--forms')&&label==='Back to responses'?'organization--forms--record':section;
     if(!parent.endsWith('.html'))a.href=parent+'.html';
   }
   const target=previous();
   if(!target)return;
   const file=new URL(target.url).pathname.split('/').pop();
   const name=({'Omnee-HR-Settings.html':'settings','organization--settings.html':'settings','organization--settings--more.html':'more settings','organization--timesheets.html':'timesheets','organization--timesheet-settings.html':'timesheet settings','organization--claims.html':'claims','home.html':'dashboard'})[file];
   for(const a of document.querySelectorAll('a[href]')){
     if(!isReturn(a))continue;
     if(page(a.href)!==page(target.url)||a.getAttribute('href')==='#'){
       const label=name?'Back to '+name:'Back';
       const node=a.querySelector('p,.mantine-Button-label')||a;
       node.textContent=(a.textContent.trim().startsWith('←')?'← ':'')+label;
       a.setAttribute('aria-label',label);
     }
     a.href=target.url;
   }
 }
 addEventListener('pageshow',update);
 addEventListener('click',event=>{
   if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
   const a=event.target.closest?.('a[href]');
   if(!isReturn(a)||a.target&&a.target!=='_self')return;
   const target=previous();
   if(!target)return;
   event.preventDefault();
   event.stopImmediatePropagation();
   history.go(-target.depth);
 },true);
})();
/* Small, local-only interactions for the static HTML preview. */
(() => {
 const dialogStyles=document.createElement('link');dialogStyles.rel='stylesheet';dialogStyles.href='assets/dialog-system.css';document.head.append(dialogStyles);
 const menu = document.querySelector('.mobile-menu');
 const closeMenu = () => { document.body.classList.remove('navigation-open'); menu?.setAttribute('aria-expanded','false'); };
 menu?.addEventListener('click', () => { const open = document.body.classList.toggle('navigation-open'); menu.setAttribute('aria-expanded', String(open)); });
 const pages = [
  ['Dashboard','home.html'],['My approvals','my-actions.html'],['Employees','organization--employees.html'],['Leave management','organization--leave-applications--schedule.html'],['Leave balances','organization--leave-balances.html'],['Claims','organization--claims.html'],['Claim balances','organization--claim-balances.html'],['Timesheets','organization--timesheets.html'],['Payroll','organization--pay-runs.html'],['Pay items','organization--pay-items.html'],['Projects','organization--projects.html'],['Clients','organization--projects--clients.html'],['Settings','organization--settings.html'],['My profile','me.html'],['My payslips','me--payslips.html'],['My leave','me--leave-applications--schedule.html'],['My claims','me--claim-applications.html'],['Company documents & account','account-home.html']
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
