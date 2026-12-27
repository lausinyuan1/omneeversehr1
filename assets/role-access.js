function renderRoleAccess(){
 const el=id=>document.getElementById(id);
 const role=el('accessRole'),search=el('accessSearch'),groups=el('accessGroups');
 const save=el('accessSave'),cancel=el('accessCancel'),message=el('accessMessage');
 const rows=JSON.parse(el('directoryData').textContent);
 const areas={Populus:'Employees',Expensa:'Claims',Vacatio:'Leave',Tempus:'Timesheets',Salarium:'Payroll',Project:'Projects',Meritum:'Appraisals',Romulus:'Forms',AskCivitas:'Ask Omnee'};
 const grouped=new Map();
 for(const row of rows){
  const key=row[1].split('.').find(part=>Object.hasOwn(areas,part));
  const area=areas[key]||'Organization';
  if(!grouped.has(area))grouped.set(area,[]);
  grouped.get(area).push(row);
 }
 const storageKey=()=> 'omnee.rolePermissions.v1.'+role.value;
 const entries=[];
 let saved=new Set(),blocked=false;
 const titles=staffDirectory.titles();
 role.replaceChildren(...titles.map(t=>new Option(t,t)));
 const requested=new URLSearchParams(location.search).get('role');
 if(titles.includes(requested))role.value=requested;
 function update(note){
  const chosen=entries.filter(e=>e.input.checked);
  const dirty=entries.some(e=>e.input.checked!==saved.has(e.code));
  el('accessCount').textContent=chosen.length+' of '+entries.length+' selected';
  for(const section of groups.children){
   section.querySelector('span').textContent=section.querySelectorAll(':checked').length+' of '+section.querySelectorAll('input').length;
  }
  cancel.disabled=save.disabled=blocked||!dirty;
  role.disabled=dirty;
  message.textContent=note||(dirty?'Save or cancel your changes before switching roles.':'This preview saves settings in this browser only. Live access is unchanged.');
 }
 function load(){
  const members=staffDirectory.read().filter(p=>p.position===role.value);
  el('accessMembers').textContent=members.length?'Assigned to '+members.map(p=>p.name).join(', '):'No employees assigned to this role.';
  blocked=false;
  try{saved=new Set(JSON.parse(omneeWorkspace.local.getItem(storageKey())||'[]'))}
  catch{blocked=true;saved=new Set()}
  for(const {input,code} of entries){input.checked=saved.has(code);input.disabled=blocked}
  update(blocked?'Unable to read saved permissions in this browser.':'');
 }
 for(const [area,items] of [...grouped].sort(([a],[b])=>a.localeCompare(b))){
  const section=document.createElement('details'),heading=document.createElement('summary');
  section.dataset.area=area;section.open=area==='Employees';
  heading.append(area,document.createElement('span'));section.append(heading);
  for(const [name,code,description] of items){
   const label=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.onchange=()=>update();
   const copy=document.createElement('span'),title=document.createElement('b');
   title.textContent=name;copy.append(title,description);label.append(input,copy);section.append(label);
   entries.push({input,code,label,text:[area,name,description].join(' ').toLowerCase()});
  }
  groups.append(section);
 }
 search.oninput=()=>{
  const q=search.value.trim().toLowerCase();
  for(const e of entries)e.label.hidden=!e.text.includes(q);
  for(const section of groups.children){
   section.hidden=!section.querySelector('label:not([hidden])');
   section.open=q?!section.hidden:section.dataset.area==='Employees';
  }
  el('accessEmpty').hidden=!!groups.querySelector('details:not([hidden])');
 };
 role.onchange=()=>{load();const url=new URL(location.href);url.searchParams.set('role',role.value);history.replaceState(history.state,'',url)};
 cancel.onclick=load;
 save.onclick=()=>{
  const codes=entries.filter(e=>e.input.checked).map(e=>e.code);
  try{omneeWorkspace.local.setItem(storageKey(),JSON.stringify(codes))}
  catch{message.textContent='Unable to save changes in this browser.';return}
  saved=new Set(codes);update('Saved for '+role.value+' in this browser. Live access is unchanged.');
 };
 load();
}
