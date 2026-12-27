(()=>{
 const $=s=>document.querySelector(s);
 const panel=$('#directory');
 // Keep employee views in one browser history entry.
 panel.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');
  if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const url=new URL(link.href);
  if(url.pathname!==location.pathname||url.origin!==location.origin)return;
  event.preventDefault();
  if(url.href!==location.href)location.replace(url.href);
 });
 const requested=new URLSearchParams(location.search).get('view');
 const view=['new-position','positions'].includes(requested)?requested:'profiles';
 panel.dataset.view=view;
 document.querySelector('#roleViews [data-view="'+(view==='new-position'?'positions':view)+'"]').setAttribute('aria-current','page');
 const bar=$('#roleViews'),active=bar.querySelector('[aria-current]');
 bar.scrollLeft=active.getBoundingClientRect().left-bar.getBoundingClientRect().left-12;
 if(view==='new-position'){
  location.replace('organization--settings--departments.html');
  return;
 }
 const profiles=view==='profiles';
 const heading=panel.querySelector('.lb-panel-heading h2');
 if(!profiles){
  heading.textContent='Employment Details';
 }
 const search=$('#directory .mc-search input'),list=$('#directory tbody'),dialog=$('#positionEdit');
 const form=dialog.querySelector('form'),select=form.elements.position,input=form.elements.newTitle,error=form.querySelector('[role=alert]');
 const icon=$('.claims-reports-icon svg');
 icon.innerHTML='<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12q9 4 18 0M12 13v3"/>';
 search.placeholder='Search by employee, department or job title…';
 search.setAttribute('aria-label',search.placeholder);
 $('#directory thead').innerHTML='<tr><th><button>Employee ↕</button></th><th>Department</th><th>Job title</th><th>Action</th></tr>';
 if(profiles)$('#directory thead').innerHTML='<tr><th><button>Employee ↕</button></th><th>Email</th><th>Department</th><th>Action</th></tr>';
 const tabs=$('#directory .record-index-tabs');
 let department='',order=1,person;
 function button(text,action){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b;
 }
 let filtered=[];
 const exportList=staffExcel.button(heading.parentNode,()=>[(profiles?'Employee profiles':'Employment details')+(department?' - '+department:''),staffExcel.employees(filtered)]);
 function draw(){
  const people=staffDirectory.read(),query=search.value.trim().toLowerCase();
  if(!people.some(p=>p.department===department))department='';
  const matches=people.filter(p=>(!department||p.department===department)&&[p.name,p.position,p.department,p.email].join(' ').toLowerCase().includes(query));
  matches.sort((a,b)=>order*a.name.localeCompare(b.name));
  $('.lb-tag').textContent=people.length+' employees';
  filtered=matches;exportList.disabled=!matches.length;
  tabs.replaceChildren();
  for(const dept of ['',...new Set(people.map(p=>p.department))]){
   const count=people.filter(p=>!dept||p.department===dept).length;
   const tab=button((dept||'All')+' ('+count+')',()=>{department=dept;draw();tabs.querySelector('[aria-pressed=true]').focus({preventScroll:true})});
   tab.setAttribute('aria-pressed',department===dept);
   tabs.append(tab);
  }
  list.replaceChildren();
  for(const employee of matches){
   const row=list.insertRow(),name=row.insertCell();
   name.innerHTML='<div class="record-index-name"><span class="record-index-icon"></span><strong></strong></div>';
   name.querySelector('span').append(icon.cloneNode(true));
   name.querySelector('strong').textContent=employee.name;
   const details=button(profiles?'View profile':'Edit details',()=>employeeForm(panel,view,employee,draw));
   details.className='record-index-link';
   if(profiles){
    row.insertCell().textContent=employee.email;
    row.insertCell().textContent=employee.department;
    const actions=document.createElement('div');
    actions.className='profileActions';
    const editProfile=button('Edit profile',()=>employeeForm(panel,view,employee,draw,true));
    editProfile.className='record-index-link';
    for(const action of [details,editProfile]){
     action.setAttribute('aria-label',action.textContent+' for '+employee.name);
     actions.append(action);
    }
    row.insertCell().append(actions);
    continue;
   }
   row.insertCell().textContent=employee.department;
   row.insertCell().textContent=employee.position;
   const edit=button('Edit position',()=>{
    person=employee;
    if(employee.id.startsWith('DEMO-'))form.querySelector('#customPosition + p').textContent='Changes to this sample employee last until you close this tab.';
    else form.querySelector('#customPosition + p').textContent='Position changes are saved in this browser and appear in Employees.';
    $('#staffName').textContent=employee.name+' · '+employee.department;
    select.replaceChildren(...staffDirectory.titles().map(t=>new Option(t,t)));
    select.value=employee.position;
    select.dispatchEvent(new Event('change'));
    input.value='';
    error.hidden=true;
    dialog.showModal();
   });
   edit.className='record-index-link';
   edit.setAttribute('aria-label','Edit position for '+employee.name);
   const actions=row.insertCell();
   actions.className='staffActions';actions.append(details,edit);
  }
  $('.record-index-footer').textContent=matches.length?'Showing '+matches.length+' of '+people.length+' employees':'No matching employees.';
 }
 select.onchange=()=>{
  input.disabled=!!select.value;
  $('#customPosition').hidden=input.disabled;
  input.setCustomValidity('');
  if(!input.disabled)requestAnimationFrame(()=>input.focus());
 };
 input.oninput=()=>input.setCustomValidity('');
 form.querySelector('footer [type=button]').onclick=()=>dialog.close();
 form.onsubmit=e=>{
  e.preventDefault();
  const title=select.value||input.value.trim();
  if(!title){input.setCustomValidity('Enter a job title.');input.reportValidity();return}
  try{staffDirectory.setPosition(person,title)}
  catch{error.textContent='Unable to save in this browser.';error.hidden=false;return}
  dialog.close();draw();
 };
 $('#directory th button').onclick=e=>{order*=-1;e.currentTarget.parentNode.setAttribute('aria-sort',order===1?'ascending':'descending');draw()};
 $('#addEmployee').onclick=()=>employeeForm(panel,'add',null,()=>{
  department='';
  search.value='';
  draw();
 });
 if(requested==='add'){
  history.replaceState(null,'',location.pathname);
  $('#addEmployee').click();
 }
 search.oninput=draw;
 window.addEventListener('pageshow',draw);
 window.addEventListener('storage',draw);
 draw();
})();
