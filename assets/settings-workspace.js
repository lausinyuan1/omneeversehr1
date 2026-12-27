(() => {
'use strict';
const app=document.querySelector('#ts-config'), data=JSON.parse(document.querySelector('#roster-data').textContent);
const names=data.map(r=>r[0]), weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const store='timesheet-employee-settings-v1';
let prefs={};try{prefs=JSON.parse(omneeWorkspace.local.getItem(store))||{}}catch{}
const links=[...app.querySelectorAll('nav a')];
function route(focus=false){
 const link=links.find(a=>a.hash===location.hash)||links[0];
 links.forEach(a=>{document.querySelector(a.hash).hidden=a!==link;if(a===link)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(focus)document.querySelector(link.hash+' h2').focus({preventScroll:true});
}
window.addEventListener('hashchange',()=>route(true));route();
function elt(tag,txt){const e=document.createElement(tag);e.textContent=txt;return e}
const teams=JSON.parse(document.getElementById('workTeams').textContent),employees=names;
const work=document.getElementById('work-hours'),editor=document.getElementById('teamEditor'),scopes=work.querySelectorAll('.scope-menu button'),refresh=[];
function teamOf(name){return prefs[name]?.team??(name==='Advisor ADMIN'?'BD':'')}
function teamLabel(code){return teams.find(t=>t[1]===code)?.[0]||'Unassigned'}
scopes.forEach((b,i)=>b.onclick=()=>{
 scopes.forEach((button,j)=>button.setAttribute('aria-pressed',i===j));
 work.querySelectorAll('.roster').forEach((r,j)=>r.hidden=i!==j);
 document.getElementById('scopeHint').textContent=i?'Set individual hours or restore the department or company schedule.':'Individual schedules take priority over department hours.';
 refresh.forEach(fn=>fn());
});
document.getElementById('manageTeams').onclick=()=>{
 const list=editor.querySelector('form>div');list.replaceChildren();
 for(const name of employees){
 const label=elt('label',name),select=document.createElement('select');
 select.add(new Option('Unassigned',''));for(const [title,code] of teams)select.add(new Option(title,code));
 select.value=teamOf(name);label.append(select);list.append(label)}
 editor.showModal()
};
editor.querySelector('button').onclick=()=>editor.close();
editor.querySelector('form').onsubmit=e=>{
 e.preventDefault();const next={...prefs};
 editor.querySelectorAll('select').forEach((field,i)=>{const name=employees[i];next[name]={...next[name],team:field.value}});
 try{omneeWorkspace.local.setItem(store,JSON.stringify(next));prefs=next;editor.close();refresh.forEach(fn=>fn())}catch{editor.querySelector('p').textContent='Could not save changes.'}
};
app.querySelectorAll('.roster').forEach(box=>{
 const dept=box.dataset.kind==='department',names=dept?teams.map(t=>t[0]):employees;
 const keyFor=i=>dept?'team:'+teams[i][1]:names[i];
 const selected=new Set();
 box.innerHTML='<div class="tools"><label>Employee name<input type="search" placeholder="Search employees"></label></div><div class="bulk" hidden></div><div class="table-scroll" tabindex="0" aria-label="Employee settings"><table><thead><tr><th><input type="checkbox" aria-label="Select all matching employees"></th><th scope="col">Employee</th><th scope="col">Work hours</th><th scope="col">Effective from</th></tr></thead><tbody></tbody></table></div><p class="empty" hidden>No employees match your filters.</p><footer class="roster-footer"><span class="count"></span><small>Saved employee records</small></footer><p class="notice" role="status"></p>';
 const q=box.querySelector('input[type=search]'),body=box.querySelector('tbody'),all=box.querySelector('thead input'),bulk=box.querySelector('.bulk'), notice=box.querySelector('.notice');
 bulk.innerHTML='<strong class="num"></strong><form><div class="schedule"><label>Daily hours<input name="hours" type="number" min="0.25" max="24" step="0.25" value="8" required></label><label>Effective from<input type="date" name="start" required></label></div><fieldset><legend>Working days</legend>'+weekdays.map((d,i)=>'<label><input type="checkbox" value="'+d+'" '+(i<5?'checked':'')+'> '+d+'</label>').join('')+'</fieldset><div><button type="submit">Apply schedule</button><button type="button" data-act="Company">Use company hours</button></div></form>';
{
 const list=document.createElement('div');list.className='employee-list';
 list.append(box.querySelector('.tools'),box.querySelector('.table-scroll'),box.querySelector('.empty'),box.querySelector('footer'));
 box.prepend(list);bulk.append(notice);
 const form=bulk.querySelector('form');
 bulk.insertAdjacentHTML('afterbegin','<h3>Weekly schedule</h3>');
 const clear=elt('button','Clear selection');clear.type='button';clear.className='clear-selection';clear.onclick=()=>{selected.clear();draw();q.focus()};
 bulk.querySelector('.num').after(clear);
 form.querySelector('fieldset').insertAdjacentHTML('afterend','<div class="week-total"><span>Weekly hours</span><output></output></div>');
 const update=()=>{const days=form.querySelectorAll(':checked').length;form.querySelector('output').textContent=form.hours.validity.valid?days*Number(form.hours.value)+' h':'—'};
 form.oninput=()=>{notice.textContent='';update()};update();
}
 if(dept){
  box.querySelector('.tools label').firstChild.textContent='Department name';q.placeholder='Search departments';
  all.setAttribute('aria-label','Select all matching departments');box.querySelectorAll('thead th')[1].textContent='Department';
  box.querySelector('.empty').textContent='No matching departments.';
 }else bulk.querySelector('[data-act]').textContent='Use default hours';
 box.querySelector('.table-scroll').setAttribute('aria-label',dept?'Department schedules':'Employee schedules');
 function state(i){
 if(dept){const p=prefs[keyFor(i)]||{};return {hours:p.hours||'Company work hours',date:p.date||'—'}}
 const r=data[i];return scheduleFor(r,prefs[r[0]]||{})}
 function scheduleFor(r,p){
 const inherited=prefs['team:'+teamOf(r[0])];
 if(p.hours&&p.hours!=='Company work hours')return {hours:p.hours,date:p.date||'—'};
 if(p.hours===undefined&&r[3]!=='Company work hours')return {hours:r[3],date:'—'};
 if(inherited?.hours&&inherited.hours!=='Company work hours')return {hours:inherited.hours,date:inherited.date||'—',inherited:true};
 return {hours:'Company work hours',date:'—'}
 }
 function matching(){return names.map((_,i)=>i).filter(i=>names[i].toLowerCase().includes(q.value.trim().toLowerCase()))}
 function draw(){
 const ids=matching(),exported=[];body.replaceChildren();ids.forEach(i=>{const r=state(i);
 const tr=document.createElement('tr'),check=document.createElement('input');check.type='checkbox';check.checked=selected.has(i);check.setAttribute('aria-label','Select '+names[i]);check.onchange=()=>{if(check.checked)selected.add(i);else selected.delete(i);sync()};tr.insertCell().append(check);const name=elt('th',names[i]);name.scope='row';tr.append(name);

  const detail=dept?employees.filter(n=>teamOf(n)===teams[i][1]).length+' assigned':teamLabel(teamOf(names[i]));
  exported.push([names[i],detail,r.hours,r.date||'',r.inherited?'Department hours':'']);
  name.append(elt('small',detail));
  const hours=tr.insertCell();
  hours.textContent=r.hours;
  if(r.inherited)hours.append(elt('small','Department hours'));
  tr.insertCell().textContent=r.date||'—';
  tr.onclick=e=>{if(e.target!==check)check.click()};
 body.append(tr)});
 window.staffExcel?.update(box.querySelector('.roster-footer'),dept?'Department hours':'Employee hours',[dept?'Department':'Employee',dept?'Assigned employees':'Department','Work hours','Effective from','Inherited schedule'],exported);
 box.querySelector('.empty').hidden=ids.length!==0;box.querySelector('.count').textContent='Showing '+ids.length+' of '+names.length+(dept?' departments':' employees');sync();
 }
 function sync(){const ids=matching();all.disabled=!ids.length;all.checked=ids.length>0&&ids.every(i=>selected.has(i));all.indeterminate=!all.checked&&ids.some(i=>selected.has(i));bulk.hidden=false;
 bulk.querySelectorAll('button').forEach(b=>b.disabled=!selected.size);
 bulk.querySelector('.num').textContent=selected.size+' selected'}
 function save(patch){const next={...prefs};for(const i of selected)next[keyFor(i)]={...next[keyFor(i)],...patch};try{omneeWorkspace.local.setItem(store,JSON.stringify(next));prefs=next;notice.textContent='Updated '+selected.size+(dept?' department schedules.':' employee records in this browser.');selected.clear();draw();q.focus()}catch{notice.textContent='Could not save these changes.'}}
 bulk.onclick=e=>{const a=e.target.closest('[data-act]');if(a)save({hours:'Company work hours',date:''})};
 bulk.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.target,days=[...f.querySelectorAll(':checked')].map(c=>c.value);if(!days.length){notice.textContent='Select at least one working day.';f.querySelector('fieldset input').focus();return}save({hours:f.hours.value+' h · '+days.join(', '),date:f.start.value})};
 all.onchange=()=>{for(const i of matching())if(all.checked)selected.add(i);else selected.delete(i);
 body.querySelectorAll('input[type=checkbox]').forEach(check=>check.checked=all.checked);
 sync();
 };
 const reset=()=>{selected.clear();notice.textContent='';draw()};refresh.push(reset);q.oninput=reset;
 app.querySelector('#rules').addEventListener('submit',()=>setTimeout(draw),true);
 window.addEventListener('hashchange',draw);draw();
});
})();
