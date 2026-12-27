(async()=>{
const $=id=>document.getElementById(id),kind=document.body.dataset.management,personal=kind==='leave'&&document.body.dataset.leaveScope==='personal',team=kind==='leave'&&!personal,user=document.body.dataset.currentUserName||document.querySelector('.sidebar-profile strong')?.textContent.trim()||'';
const title=document.querySelector('[data-personal-schedule-title]');if(title)title.textContent=user+"'s Leave Schedule";
const data=kind==='leave'?(personal?(['Wan Chyn Lee','Lee Wan Chyn'].includes(user)?[[user,'Marriage Leave','11–12 Nov 2026','Submitted','2026-11-11','2026-11-12']]:[]):[['Jane','Medical Leave','17 Nov 2026','Submitted','2026-11-17'],['Jane','Business Outing','27 Nov 2026','Submitted','2026-11-27'],['Tang Pui Yen','Annual Leave','25 Nov 2026 · AM','Submitted','2026-11-25']]):kind==='claims'?[['Jane May 2026 Expenses',5,'1,497.50','In approval'],['Jane Nov 2026',23,'3,721.32','In approval'],['Jane Nov 2026 claims (new report testing) - Cipher',10,'1,416.90','In approval'],['Jane Nov 2026 claims (new report testing) - HC',3,'10.00','In approval'],['Jane Nov 2026 claims (new report testing) - Nomad',9,'983.70','In approval'],['None',1,'1,258.85','Ungrouped']]:[['Jane (Employee)','Nomad · Cipher','144.00','Pending review','Pending review'],['Kok Jun Sern','OMN 001','168.00','Approved','Approved']];
if(personal){try{for(const d of await window.leaveDocuments.all()){const row=[user,d['leave-type']||'Leave application',(d.from||'')+' – '+(d.to||''),d.action==='submit'?'Submitted':'Draft',d.from,d.to];row.localDetails=d;data.push(row);}}catch{const p=document.createElement('p');p.textContent='Unable to load saved applications. Please reload and try again.';document.querySelector('main').prepend(p);}if(![...$('management-status').options].some(o=>o.value==='Draft'))$('management-status').add(new Option('Draft','Draft'));}
const key=r=>r[1].toLowerCase().replaceAll(' ','-');let month=10,year=2026,calendar=kind==='leave'&&new URLSearchParams(location.search).get('view')!=='list',personalTab='all',personalTabs=null,personalDateFilter=null,personalTypeFilter=null,personalDateControl=null,personalTypeControl=null,teamTab='all',teamTabs=null,teamDateFilter=null,teamTypeFilter=null,teamDateControl=null,teamTypeControl=null;
const timesheetTabs=kind==='timesheets'?document.getElementById('timesheet-status-tabs'):null;
function el(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
function openLocal(event,d){event.preventDefault();const modal=el('dialog');modal.style.cssText='width:min(680px,90vw);border:1px solid #bed2df;border-radius:16px;padding:24px;background:#f6fbff;color:#213c52';modal.append(el('h2',d['leave-type']+' · '+(d.action==='submit'?'Submitted':'Draft')));for(const [label,value] of [['From',d.from+' · '+d['from-day']],['To',d.to+' · '+d['to-day']],['Duration',d.duration],['Reason',d.reason]])modal.append(el('p',label+': '+(value||'—')));const files=el('section');window.leaveDocuments.render(files,d.files);modal.append(files);const close=el('button','Close');close.onclick=()=>modal.close();modal.append(close);modal.onclose=()=>modal.remove();document.body.append(modal);modal.showModal();}
function link(r,view){const a=el('a',kind==='leave'?'View request →':kind==='claims'?'Browse claims →':r[2]==='—'?'Create timesheet →':'Browse timesheets →');a.className='mg-record-link';a.href=kind==='leave'?'organization--leave-applications--type--'+key(r)+'.html'+('?return='+(personal?'personal':'team')+'&view='+view):kind==='claims'?'organization--claims--list-view.html':r[2]==='—'?'organization--timesheets--new-timesheet.html':'organization--timesheets--record.html';if(r.localDetails){a.href='organization--leave-applications--saved.html?id='+encodeURIComponent(r.localDetails.id);}return a;}
const headers=kind==='leave'?(personal?['Leave type & reason','Period','Duration','Status']:['Employee','Leave type','Date','Day type','Status']):kind==='claims'?['Report / employee','Claims','Amount (RM)','Status']:['Employee','Hours (month)','Projects','Status'];const head=el('tr');for(const h of [...headers,'Action']){const th=el('th',h);th.scope='col';head.append(th);}$('record-head').replaceChildren(head);
function dateLabel(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return value||'—';return new Date(value+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
function leavePeriod(row){const d=row.localDetails;if(!d)return row[2].includes('PM')?'Half day PM':row[2].includes('AM')?'Half day AM':'Full day';const from=d['from-day']||'Full day',to=d['to-day']||from;if(from===to)return from;if(row[4]===row[5])return from;return from+' → '+to;}
function leaveDates(row){if(!row.localDetails)return personal?row[2]:dateLabel(row[4]);return row[4]===row[5]?dateLabel(row[4]):dateLabel(row[4])+' – '+dateLabel(row[5]);}
function leaveTypeCell(row){const td=el('td'),wrap=el('div');wrap.className='mg-leave-type';const icon=el('span',({'Annual Leave':'AL','Medical Leave':'MC','Maternity Leave':'ML','Marriage Leave':'MR','Business Outing':'BO','Unpaid Leave':'UL'})[row[1]]||'LV');icon.className='mg-leave-icon mg-leave-'+row[1].toLowerCase().replaceAll(' ','-');icon.setAttribute('aria-hidden','true');const name=el('strong',row[1]);if(personal){const copy=el('div');copy.append(name,el('small',row.localDetails?.reason||'ROM'));wrap.append(icon,copy);}else wrap.append(icon,name);td.append(wrap);return td;}
function employeeCell(row){const td=el('td'),wrap=el('div');wrap.className='mg-leave-employee';const avatar=el('span',row[0].split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase());avatar.className='mg-leave-avatar';avatar.setAttribute('aria-hidden','true');wrap.append(avatar,el('strong',row[0]));td.append(wrap);return td;}
function statusCell(value){const td=el('td'),label=kind==='leave'&&!personal&&value==='Submitted'?'Pending review':value,badge=el('span',label),dot=el('i');badge.className='mg-status '+(/approval|Pending review|Submitted/.test(value)?'pending':value==='Approved'||value==='Accepted'?'approved':value==='Rejected'?'rejected':value==='Draft'?'draft':'');dot.setAttribute('aria-hidden','true');badge.prepend(dot);td.append(badge);return td;}
if(personal){
 const panel=$('personal-leave-schedule'),filters=panel.querySelector('.mg-filters');
 personalTabs=el('div');personalTabs.className='mg-personal-tabs';personalTabs.setAttribute('role','group');personalTabs.setAttribute('aria-label','Application status');
 for(const [value,label] of [['all','All'],['Submitted','Submitted'],['Draft','Draft']]){const button=el('button',label);button.type='button';button.dataset.status=value;personalTabs.append(button);}
 panel.querySelector('.mg-view-tabs').after(personalTabs);
 personalDateFilter=el('select');personalDateFilter.className='mg-personal-date-filter';personalDateFilter.setAttribute('aria-label','Filter by date');personalDateFilter.add(new Option('All dates','all'));
 for(const value of [...new Set(data.map(row=>(row[4]||'').slice(0,7)).filter(Boolean))])personalDateFilter.add(new Option(new Date(value+'-01T12:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'}),value));
 personalTypeFilter=el('select');personalTypeFilter.className='mg-personal-type-filter';personalTypeFilter.setAttribute('aria-label','Filter by leave type');personalTypeFilter.add(new Option('All leave types','all'));
 for(const value of [...new Set(data.map(row=>row[1]))])personalTypeFilter.add(new Option(value,value));
 personalDateControl=el('div');personalDateControl.className='mg-personal-filter mg-personal-date-control';personalDateControl.append(personalDateFilter);
 personalTypeControl=el('div');personalTypeControl.className='mg-personal-filter mg-personal-type-control';personalTypeControl.append(personalTypeFilter);
 filters.insertBefore(personalDateControl,$('reset-filters'));filters.insertBefore(personalTypeControl,$('reset-filters'));
}
if(team){
 const panel=$('team-leave-schedule'),filters=panel.querySelector('.mg-filters');
 teamTabs=el('div');teamTabs.className='mg-team-tabs';teamTabs.setAttribute('role','group');teamTabs.setAttribute('aria-label','Request status');
 for(const [value,label] of [['all','All'],['Submitted','Pending'],['Accepted','Approved'],['Rejected','Rejected']]){const button=el('button',label);button.type='button';button.dataset.status=value;teamTabs.append(button);}
 panel.querySelector('.mg-view-tabs').after(teamTabs);
 teamDateFilter=el('select');teamDateFilter.className='mg-team-date-filter';teamDateFilter.setAttribute('aria-label','Filter by date');teamDateFilter.add(new Option('All dates','all'));
 for(const value of [...new Set(data.map(row=>(row[4]||'').slice(0,7)).filter(Boolean))])teamDateFilter.add(new Option(new Date(value+'-01T12:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'}),value));
 teamTypeFilter=el('select');teamTypeFilter.className='mg-team-type-filter';teamTypeFilter.setAttribute('aria-label','Filter by leave type');teamTypeFilter.add(new Option('All leave types','all'));
 for(const value of [...new Set(data.map(row=>row[1]))])teamTypeFilter.add(new Option(value,value));
 teamDateControl=el('div');teamDateControl.className='mg-team-filter mg-team-date-control';teamDateControl.append(teamDateFilter);
 teamTypeControl=el('div');teamTypeControl.className='mg-team-filter mg-team-type-control';teamTypeControl.append(teamTypeFilter);
 filters.insertBefore(teamDateControl,$('reset-filters'));filters.insertBefore(teamTypeControl,$('reset-filters'));
}
function render(){
 if(kind==='timesheets')for(const row of data)row[3]=window.teamTimesheetReview.status(row);
 if(kind==='leave'&&!personal)for(const r of data)r[3]=window.teamLeaveReview.read(key(r))?.status||'Submitted';
 if(kind==='leave'&&!personal){const select=$('management-status'),selected=select.value,statuses=[...new Set(data.map(row=>row[3]))];select.replaceChildren(new Option('All statuses','All statuses'),...statuses.map(value=>new Option(value==='Submitted'?'Pending review':value,value)));select.value=statuses.includes(selected)?selected:'All statuses';}
 if(personal)document.querySelector('#personal-leave-schedule .mg-panel-heading p').textContent=calendar?'Your leave applications and public holidays.':'Review your applications and their details.';
 if(personal){personalTabs.hidden=calendar;personalDateControl.hidden=calendar;personalTypeControl.hidden=calendar;document.querySelector('#personal-leave-schedule .listing-status').hidden=!calendar;document.querySelector('#personal-leave-schedule .mg-calendar-tools').hidden=!calendar;for(const button of personalTabs.children){const value=button.dataset.status,count=data.filter(row=>value==='all'||row[3]===value).length;button.textContent=(value==='all'?'All':value)+' ('+count+')';button.setAttribute('aria-pressed',String(value===personalTab));}}
 if(team){const panel=$('team-leave-schedule');panel.querySelector('.mg-panel-heading p').textContent=calendar?'Saved schedule · November 2026.':'Review your team’s applications and their details.';teamTabs.hidden=calendar;teamDateControl.hidden=calendar;teamTypeControl.hidden=calendar;panel.querySelector('.listing-status').hidden=!calendar;panel.querySelector('.mg-calendar-tools').hidden=!calendar;for(const button of teamTabs.children){const value=button.dataset.status,count=data.filter(row=>value==='all'||row[3]===value).length;button.textContent=({all:'All',Submitted:'Pending',Accepted:'Approved',Rejected:'Rejected'}[value]||value)+' ('+count+')';button.setAttribute('aria-pressed',String(value===teamTab));}}
 const query=$('management-search').value.trim().toLowerCase(),filter=!calendar&&personal?personalTab:!calendar&&team?teamTab:$('management-status').value;
 const rows=data.filter(r=>{
  const matches=[...r,r.localDetails?.reason||''].join(' ').toLowerCase().includes(query);
  return matches&&(filter==='All statuses'||filter==='all'||r[3]===filter)&&(!personal||calendar||((personalDateFilter.value==='all'||(r[4]||'').startsWith(personalDateFilter.value))&&(personalTypeFilter.value==='all'||r[1]===personalTypeFilter.value)))&&(!team||calendar||((teamDateFilter.value==='all'||(r[4]||'').startsWith(teamDateFilter.value))&&(teamTypeFilter.value==='all'||r[1]===teamTypeFilter.value)));
 });
 if(window.staffExcel && ['timesheets','leave'].includes(kind)){
  const header=$('result-count')?.closest('.mg-panel-heading');
  if(kind==='timesheets')staffExcel.update(header,'Team timesheets',['Employee','Projects','Hours (month)','Status'],rows.map(r=>[r[0],r[1],r[2],r[3]]));
  else{
   const monthKey=year+'-'+String(month+1).padStart(2,'0');
   const selected=rows.filter(r=>!calendar||((r[4]||'').slice(0,7)<=monthKey&&(r[5]||r[4]||'').slice(0,7)>=monthKey));
   staffExcel.update(header,(personal?'Personal leave':'Team leave')+(calendar?' '+monthKey:''),['Employee','Leave type','Dates','Period','Status'],selected.map(r=>[personal?user:r[0],r[1],leaveDates(r),leavePeriod(r),!personal&&r[3]==='Submitted'?'Pending review':r[3]]));
  }
 }
 const preview = kind === 'timesheets' && (document.getElementById('timesheet-list')?.dataset.fullList || new URLSearchParams(location.search).get('list')) !== 'team';
 const displayed = preview ? rows.slice(0, 3) : rows;
 $('record-rows').replaceChildren();
 for(const r of displayed){
  const tr=el('tr');
  if(personal){tr.className='mg-personal-leave-row';const period=el('td'),date=el('strong',leaveDates(r)),weekday=/^\d{4}-\d{2}-\d{2}$/.test(r[4]||'')?new Date(r[4]+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long'}):'';period.append(date,el('small',weekday));const duration=el('td'),value=r.localDetails?.duration||'2 days',pill=el('strong',value);pill.className='mg-leave-duration';duration.append(pill,el('small',leavePeriod(r)));tr.append(leaveTypeCell(r),period,duration,statusCell(r[3]));}
  else if(kind==='leave'){tr.className='mg-team-leave-row';tr.append(employeeCell(r),leaveTypeCell(r),el('td',leaveDates(r)),el('td',leavePeriod(r)),statusCell(r[3]));}
  else if(kind==='timesheets'){tr.className='mg-timesheet-row';tr.append(employeeCell(r));const hours=el('td');if(r[2]==='—')hours.textContent='—';else{const pill=el('span',r[2]+' h');pill.className='mg-timesheet-hours';hours.append(pill);}tr.append(hours,el('td',r[1]),statusCell(r[3]));}
  else for(let i=0;i<4;i++){if(i===3){tr.append(statusCell(r[i]));continue;}const td=el('td',r[i]);if(i===0&&kind==='claims')td.append(el('small','Jane (Employee)'));tr.append(td);}
  const td=el('td'),requestLink=link(r,'list');if(kind==='leave')requestLink.textContent='View details →';if(kind==='timesheets'){requestLink.textContent='View details →';requestLink.href='team-timesheet-detail.html?employee='+encodeURIComponent(r[0])+'&from='+($('timesheet-list')?.dataset.fullList==='team'?'list':'overview');const actions=el('div');actions.className='mg-timesheet-actions';actions.append(requestLink);const approve=el('button','Approve'),reject=el('button','Reject');approve.type=reject.type='button';approve.className='mg-timesheet-approve';reject.className='mg-timesheet-reject';approve.onclick=()=>window.teamTimesheetReview.approve(r,render);reject.onclick=()=>window.teamTimesheetReview.reject(r,render);const decisionActions=el('div');decisionActions.className='mg-timesheet-decision-actions';decisionActions.append(approve,reject);actions.append(decisionActions);td.append(actions);}else td.append(requestLink);
  if(kind==='leave'&&!personal){const actions=el('div');actions.className='mg-review-actions';actions.append(requestLink);for(const label of window.teamLeaveReview.read(key(r))?['Undo']:['Accept','Reject']){const b=el('button',label);b.type='button';b.onclick=()=>{if(label==='Undo')window.teamLeaveReview.confirmUndo(key(r),render);else if(label==='Accept'){window.teamLeaveReview.accept(key(r));render();}else window.teamLeaveReview.review(key(r),render,label);};actions.append(b);}td.append(actions);}
  tr.append(td);$('record-rows').append(tr);
 }
 $('result-count').textContent=rows.length+' '+(kind==='leave'?'applications':kind==='claims'?'groups':'timesheets');
 $('showing-count').textContent=kind==='timesheets'?'Showing '+displayed.length+' of '+data.length+' team timesheets':'Showing '+rows.length+' of '+data.length+(team&&calendar?'':' saved records');
 if(timesheetTabs)for(const button of timesheetTabs.children){const value=button.dataset.status;button.textContent=button.dataset.label+' ('+data.filter(row=>value==='All statuses'||row[3]===value).length+')';button.setAttribute('aria-pressed',String($('management-status').value===value));}
 if(personal){$('calendar-showing-count').textContent='Showing '+rows.length+' of '+data.length;$('calendar-footer').hidden=!calendar;$('list-footer').hidden=calendar;}
 if(team)$('team-view-more').hidden=calendar;
 $('mg-empty').hidden=!!rows.length;$('record-list').hidden=calendar||!rows.length;
 if(kind==='leave')drawCalendar(rows);
}
function drawCalendar(rows){$('calendar-navigation').hidden=!calendar;$('leave-list-label').hidden=calendar;$('snapshot-month').hidden=year===2026&&month===10;$('calendar-view').setAttribute('aria-pressed',String(calendar));$('list-view').setAttribute('aria-pressed',String(!calendar));$('list-view').classList.toggle('needs-action',data.some(r=>r[3]==='Submitted'));const grid=$('leave-calendar');grid.hidden=!calendar;$('month-label').textContent=new Date(year,month,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});grid.replaceChildren();for(const day of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']){const e=el('div',day);e.className='mg-weekday';grid.append(e);}const offset=(new Date(year,month,1).getDay()+6)%7,count=Math.ceil((offset+new Date(year,month+1,0).getDate())/7)*7;for(let i=0;i<count;i++){const date=new Date(year,month,i-offset+1),key=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-'),cell=el('div');cell.className='mg-day'+(date.getMonth()!==month?' outside':'');cell.append(el('b',date.getDate()));for(const r of rows.filter(r=>key>=r[4]&&key<=(r[5]||r[4]))){const a=link(r,'calendar');a.className='mg-event';a.textContent=r[0]+' · '+r[1]+(r[4]==='2026-12-03'?' PM':'');cell.append(a);}const holiday={'2026-11-08':'Deepavali','2026-11-09':'Deepavali replacement'}[key];if(holiday){const h=el('span',holiday);h.className='mg-event holiday';cell.append(h);}grid.append(cell);}}
function reset(){$('management-search').value='';$('management-status').selectedIndex=0;if(personal){personalTab='all';personalDateFilter.value='all';personalTypeFilter.value='all';}if(team){teamTab='all';teamDateFilter.value='all';teamTypeFilter.value='all';}$('management-status').dispatchEvent(new Event('change',{bubbles:true}));render();}$('management-search').oninput=render;$('management-status').onchange=render;$('reset-filters').onclick=reset;$('empty-reset').onclick=reset;if(personal){$('management-search').placeholder='Search leave type or reason…';for(const button of personalTabs.children)button.onclick=()=>{personalTab=button.dataset.status;render();};personalDateFilter.onchange=render;personalTypeFilter.onchange=render;}if(team){$('management-search').placeholder='Search employee, leave type, or reason…';for(const button of teamTabs.children)button.onclick=()=>{teamTab=button.dataset.status;render();};teamDateFilter.onchange=render;teamTypeFilter.onchange=render;}
if(timesheetTabs)for(const button of timesheetTabs.children)button.onclick=()=>{$('management-status').value=button.dataset.status;render();};
if(kind==='leave'){for(const [id,step] of [['previous-month',-1],['next-month',1]])$(id).onclick=()=>{const date=new Date(year,month+step,1);year=date.getFullYear();month=date.getMonth();render();};$('snapshot-month').onclick=()=>{year=2026;month=10;render();};for(const [id,value] of [['calendar-view',true],['list-view',false]])$(id).onclick=()=>{calendar=value;const url=new URL(location.href);url.searchParams.set('view',value?'calendar':'list');history.replaceState(history.state,'',url.href);render();};}
function focusLeaveSection(){
 if(kind!=='leave')return;
 const flag=personal?'leave-return-to-list':'leave-return-to-team-list';
 const id=personal?'personal-leave-schedule':'team-leave-schedule';
 let requested=location.hash==='#'+id;
 try{requested=omneeWorkspace.session.getItem(flag)==='1'||requested;omneeWorkspace.session.removeItem(flag);}catch{}
 if(!requested)return;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  const panel=document.getElementById(id);if(!panel)return;
  const previous=document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior='auto';
  window.scrollTo({top:panel.getBoundingClientRect().top+window.scrollY-16,behavior:'instant'});
  document.documentElement.style.scrollBehavior=previous;
 }));
}
window.addEventListener('pageshow',()=>{render();focusLeaveSection();});render();focusLeaveSection();
})();
