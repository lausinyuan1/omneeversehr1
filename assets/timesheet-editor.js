(()=>{
 const $=id=>document.getElementById(id),storageKey='omnee-timesheet-drafts-v1';let drafts={},active=null,day=null;
 try{drafts=JSON.parse(omneeWorkspace.session.getItem(storageKey)||'{}');}catch{}
 const list = $('timesheet-list');
 const draft = $('timesheet-draft');
 function returnToList() {
   draft.hidden = true;
   list.hidden = false;
   document.querySelector('[data-new-timesheet]').focus();
 }
 const save=()=>{try{omneeWorkspace.session.setItem(storageKey,JSON.stringify(drafts));}catch{feedback('Browser storage is unavailable. This draft will only remain until you leave this page.');}};
 function feedback(text){$('ts-feedback').textContent=text;$('ts-feedback').hidden=false;}
 const monthName=key=>new Date(Number(key.slice(0,4)),Number(key.slice(5))-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
 const locationField=document.createElement('select'),officeLabel=document.createElement('label');
 officeLabel.textContent='Office calendar';locationField.style.cssText='display:block;width:100%;padding:9px;border-radius:8px;border:1px solid #bed7e7;background:white;color:#16374c;margin:6px 0 12px';
 locationField.add(new Option('Company-wide dates only','*'));
 window.officeCalendar.offices.forEach(([name],i)=>locationField.add(new Option(name,String(i))));
 officeLabel.append(locationField);$('month-selection').after(officeLabel);
 function schedule(key){
 if(active.status==='Submitted'&&active.days)return active.days;
 const events=window.officeCalendar.records().filter(x=>x.site==='*'||x.site===active.office);
 const [y,m]=key.split('-').map(Number),days=[];for(let d=1;d<=new Date(y,m,0).getDate();d++){const weekday=new Date(y,m-1,d).getDay();let reason=weekday===0||weekday===6?'Rest day':'';if(key==='2026-12'){if([11,25,30,31].includes(d))reason='Public holiday';if([21,22,23,24,28,29].includes(d))reason='On leave';}const event=events.find(x=>x.day===key+'-'+String(d).padStart(2,'0'));
 if(event)reason=(event.kind?'Office closed':'Public holiday')+' · '+event.titleText;
 days.push({d,reason});}return days;}
 const events=text=>active.history.unshift({text,time:new Date().toISOString()});
 function dailyTotal(d){return Object.values(active.entries[d]||{}).reduce((s,v)=>s+v.hours,0);}
 function render(){const key=active.month,days=schedule(key),eligible=days.filter(d=>!d.reason),capacity=eligible.length*8;const submitted=active.status==='Submitted';$('ts-start').hidden=true;$('ts-workspace').hidden=false;$('ts-state').hidden=false;$('ts-state').textContent=active.status;$('ts-title').textContent=monthName(key)+' timesheet';$('ts-notice-title').textContent=submitted?'Submitted in local preview':'Draft is editable';$('ts-notice-text').textContent=submitted?'This preview is read-only. Nothing was sent to the live HR system.':'Allocate your hours across relevant projects, review the monthly total, and submit it for approval.';
 const grid=$('ts-calendar');grid.replaceChildren();for(const name of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']){const el=document.createElement('div');el.className='ts-weekday';el.textContent=name;grid.append(el);}const [y,m]=key.split('-').map(Number);for(let i=0;i<(new Date(y,m-1,1).getDay()+6)%7;i++)grid.append(document.createElement('div'));
 let total=0;const projects={};for(const {d,reason} of days){const n=dailyTotal(d);total+=n;const button=document.createElement('button');button.type='button';button.className='ts-day'+(n>8?' over':'');button.disabled=(!!reason&&!n)||submitted;button.setAttribute('aria-label',`${d} ${monthName(key)}: ${reason||n+' of 8 hours. Edit allocation'}`);const label=document.createElement('strong');label.textContent=d;const hours=document.createElement('small');hours.textContent=reason||`${n}h / 8h`;button.append(label,hours);for(const [project,entry] of Object.entries(active.entries[d]||{})){projects[project]=(projects[project]||0)+entry.hours;const tag=document.createElement('span');tag.className='ts-entry';tag.textContent=project+' · '+entry.hours+'h';button.append(tag);}button.onclick=()=>openDay(d);grid.append(button);}
 // Keep every month the same six-week height as the saved timesheet calendar.
 while(grid.children.length<49)grid.append(document.createElement('div'));
 $('ts-total').textContent=total;$('ts-capacity').textContent=capacity;$('ts-remaining').textContent=total>capacity?`${total-capacity}h over scheduled capacity`:`${capacity-total}h remaining`;$('ts-progress').max=capacity||1;$('ts-progress').value=Math.min(total,capacity);$('ts-allocations').replaceChildren();for(const [project,n] of Object.entries(projects)){const row=document.createElement('div');row.className='ts-allocation';const name=document.createElement('span');name.textContent=project;const value=document.createElement('strong');value.textContent=n+'h';row.append(name,value);$('ts-allocations').append(row);}const over=days.some(d=>dailyTotal(d.d)>8||(d.reason&&dailyTotal(d.d)>0));$('submit-timesheet').disabled=!total||over||submitted;$('ts-submit-help').textContent=submitted?'Submitted in this preview only.':over?'Resolve days exceeding 8 scheduled hours before submitting.':!total?'Add at least one project entry before submitting.':'Ready to submit in this local preview.';
 $('submit-timesheet-draft').disabled=$('submit-timesheet').disabled;$('save-timesheet-draft').disabled=submitted;
 $('ts-calendar-note').textContent=eligible.length+' eligible days × 8h = '+capacity+'h · '+(window.officeCalendar.offices[active.office]?.[0]||'Company-wide dates only');
 $('ts-history').replaceChildren();for(const event of active.history){const li=document.createElement('li');li.textContent=event.text;const small=document.createElement('small');small.textContent=new Date(event.time).toLocaleString('en-GB');li.append(small);$('ts-history').append(li);}}
 function openDay(d){day=d;$('day-title').textContent=d+' '+monthName(active.month);$('day-project').value=Object.keys(active.entries[d]||{})[0]||$('day-project').options[0]?.value;loadDay();$('day-dialog').showModal();}
 function loadDay(){$('day-hours').value=active.entries[day]?.[$('day-project').value]?.hours||0;}
 $('day-project').onchange=loadDay;
 $('month-form').onsubmit=e=>{e.preventDefault();const key=$('ts-month').value;if(!key)return;if(!drafts[key])drafts[key]={month:key,status:'Draft',entries:{},history:[{text:'Created · Timesheet created',time:new Date().toISOString()}]};active=drafts[key];if(active.status!=='Submitted')active.office=locationField.value;if(list?.querySelector(`.personal-timesheet-row[data-period="${monthName(key)}"][data-status="Draft"]`)){active.status='Draft';active.history=(active.history||[]).filter(event=>!event.text?.startsWith('Submitted ·'));}$('month-dialog').close();if(list){list.hidden=true;draft.hidden=false;}$('ts-feedback').hidden=true;save();render();};
 $('day-form').onsubmit=e=>{e.preventDefault();if(active.status!=='Draft')return;active.entries[day]??={};const hours=Number($('day-hours').value),project=$('day-project').value;if(hours===0)delete active.entries[day][project];else active.entries[day][project]={hours,task:$('day-task').value};events('Updated allocation · '+day+' '+monthName(active.month));save();$('day-dialog').close();render();};
 $('submit-timesheet').onclick=()=>{if($('submit-timesheet').disabled)return;active.days=schedule(active.month);active.status='Submitted';events('Submitted · Local preview only');save();render();feedback('Timesheet marked submitted in this browser session. No live submission was made.');};
 for(const button of document.querySelectorAll('.timesheet-editor [data-close]'))button.onclick=()=>$(button.dataset.close).close();
 const monthLabels=['January','February','March','April','May','June','July','August','September','October','November','December'];
 function drawMonthPicker(){
  const [year,month]=$('ts-month').value.split('-').map(Number);
  $('month-picker-year').textContent=year;$('previous-year').disabled=year<=2000;$('next-year').disabled=year>=2100;
  $('month-options').replaceChildren();
  monthLabels.forEach((name,index)=>{const label=document.createElement('label'),radio=document.createElement('input'),text=document.createElement('span');radio.type='radio';radio.name='picker-month';radio.value=String(index+1).padStart(2,'0');radio.checked=index+1===month;radio.setAttribute('aria-label',name+' '+year);text.textContent=name.slice(0,3);label.append(radio,text);$('month-options').append(label);radio.onchange=()=>{$('ts-month').value=year+'-'+radio.value;updateMonthSelection();};});
  updateMonthSelection();
 }
 function updateMonthSelection(){locationField.value=drafts[$('ts-month').value]?.office||'*';$('month-selection').textContent='Selected: '+monthName($('ts-month').value);}
 for(const [id,step] of [['previous-year',-1],['next-year',1]])$(id).onclick=()=>{const [year,month]=$('ts-month').value.split('-');const next=Number(year)+step;if(next<2000||next>2100)return;$('ts-month').value=next+'-'+month;drawMonthPicker();};
 function showMonthPicker(){if(active)$('ts-month').value=active.month;drawMonthPicker();$('month-dialog').showModal();$('month-options').querySelector('input:checked').focus();}
 $('open-month').onclick=$('change-month').onclick=showMonthPicker;
 $('cancel-timesheet-draft').onclick=()=>{if(list)returnToList();else location.href='organization--timesheets.html#personal-timesheets';};
 $('save-timesheet-draft').onclick=()=>{if(!active||active.status!=='Draft')return;save();$('ts-save-status').textContent='Draft saved in this browser session.';};
 $('submit-timesheet-draft').onclick=()=>$('submit-timesheet').click();
 if (list) {
   list.addEventListener('click', event => {
     const trigger = event.target.closest('[data-new-timesheet], a[href="organization--timesheets--new-timesheet.html"]');
     if (!trigger) return;
     event.preventDefault();
     active = null;
     showMonthPicker();
   });
   $('return-timesheets').onclick = event => { event.preventDefault(); returnToList(); };
 } else {
   showMonthPicker();
 }
})();
