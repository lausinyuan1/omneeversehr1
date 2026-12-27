(()=>{
 const get=id=>document.getElementById(id);
 const tabs=[...get('groupViews').querySelectorAll('[aria-pressed]')];
 tabs.forEach((button,i)=>button.onclick=()=>{
   tabs.forEach(b=>b.setAttribute('aria-pressed',b===button));
   get('hierarchy').hidden=i!==0;
   get('employeePositions').hidden=i!==1;
   get('directory').hidden=i!==2;

 });
 // The employee profile names the manager whose job title appears in the group membership record.
 const manager={name:'Lim Chee Yin (Angel)',position:'QA Manager',department:'Procurement'};
 const people=[...staffDirectory.read(),manager];
 const titles=[...new Set([manager.position,...staffDirectory.titles()])].sort((a,b)=>a.localeCompare(b));
 const menu=get('chartMenu'), department=get('titleDepartment');
 const departmentKey='omnee.positionDepartments.v1';
 let assignments=new Map();
 try{assignments=new Map(JSON.parse(omneeWorkspace.local.getItem(departmentKey)||'[]'))}catch{}
 const directoryNames=get('departmentDialog')?JSON.parse(get('directoryData').textContent).map(row=>row[0]):[];
 const departments=new Set([...directoryNames,...Array.from(department.options,o=>o.value),...people.map(p=>p.department),...assignments.values()]);
 for(const name of [...departments].filter(Boolean).sort()){
   if(!Array.from(department.options).some(o=>o.value===name))department.add(new Option(name,name));
   const button=add(menu,'button',name);
   button.value=name;
   button.onclick=()=>navigate(name);
 }
 let selectedDepartment='';
 let visible=titles;
 function navigate(name){
   const hash=name?'department='+encodeURIComponent(name):'organization';
   if(location.hash.slice(1)!==hash)location.hash=hash;
 }
 function updateView(){
   const name=new URLSearchParams(location.hash.slice(1)).get('department');
   selectedDepartment=departments.has(name)?name:'';
   for(const button of menu.children){
     const active=button.value===selectedDepartment;
     button.setAttribute('aria-pressed',active);
     if(active && menu.clientWidth){
       const offset=button.getBoundingClientRect().left-menu.getBoundingClientRect().left;
       if(offset<0||offset+button.offsetWidth>menu.clientWidth)
         menu.scrollLeft+=offset-(menu.clientWidth-button.offsetWidth)/2;
     }
   }
   draw();
 }
 get('allDepartments').onclick=()=>navigate('');
 window.addEventListener('hashchange',updateView);
 const key='omnee.positionParents.v1';
 const parents=new Map();
 const analyst=people.find(p=>p.name==='Lee Wan Chyn (HR)');
 if(analyst?.position==='Business Analyst')parents.set(analyst.position,manager.position);
 function below(title,ancestor){
   for(let current=title;current;current=parents.get(current)){
     if(current===ancestor)return true;
   }
   return false;
 }
 try{
   for(const [title,parent] of JSON.parse(omneeWorkspace.local.getItem(key)||'[]')){
     if(titles.includes(title)&&(!parent||titles.includes(parent))&&!below(parent,title))parents.set(title,parent);
   }
 }catch{get('hierarchy').querySelector('.chartNote').textContent='Could not read saved reporting lines. Showing the available employee records.'}
 const editor=get('reporting'), select=get('parentTitle');
 let editing;
 function edit(title){
   editing=title;
   const creating=!title;
   get('newTitleFields').hidden=!creating;
   get('newJobTitle').disabled=!creating;
   get('newJobTitle').value='';
   department.value=get('hierarchy').hidden?'':selectedDepartment;
   department.dispatchEvent(new Event('change'));
   get('lineTitle').textContent=creating?'Add employee position':'Edit reporting line';
   get('linePosition').hidden=creating;
   get('linePosition').textContent=title;
   get('lineError').textContent='';
   select.replaceChildren(new Option('Unassigned',''),new Option('Top-level position','top'));
   titles.forEach((name,i)=>{
     if(!below(name,title))select.add(new Option(name,String(i)));
   });
   const parent=parents.get(title);
   select.value=parent?String(titles.indexOf(parent)):parent===null?'top':'';
   select.dispatchEvent(new Event('change'));
   editor.showModal();
 }
 get('addPosition').onclick=()=>edit('');
 get('cancelLine').onclick=()=>editor.close();
 get('reportForm').onsubmit=e=>{
   e.preventDefault();
   const parent=select.value==='top'?null:select.value===''?'':titles[Number(select.value)];
   if(below(parent,editing))return;
   const title=editing||get('newJobTitle').value.trim();
   if(!editing){
     if(!title||titles.some(t=>t.toLowerCase()===title.toLowerCase())){
       get('lineError').textContent='Enter a unique job title.';
       return;
     }
     try{
       if(!staffDirectory.addTitle(title))throw Error();
       titles.push(title);
       assignments.set(title,department.value);
       omneeWorkspace.local.setItem(departmentKey,JSON.stringify([...assignments]));
     }catch{
       get('lineError').textContent='Unable to save the position or department. Check browser storage.';
       return;
     }
   }
   const next=new Map(parents).set(title,parent);
   try{omneeWorkspace.local.setItem(key,JSON.stringify([...next]))}
   catch{get('lineError').textContent='Unable to save in this browser.';return}
   parents.set(title,parent);
   editor.close();
   if(!editing){
     if(!get('directory').hidden)tabs[1].click();
     get("positionSearch").value="";
     if(!get("hierarchy").hidden&&department.value!==selectedDepartment)navigate(department.value);
   }
   draw();
 };
 function add(container,tag,text){
   const node=document.createElement(tag);
   if(text)node.textContent=text;
   container.append(node);
   return node;
 }
 function branch(list,title){
   const item=add(list,'li'),card=add(item,'div');
   card.className='positionCard';
   add(card,'strong',title).className='jobName';
   function departmentLink(name){
     const link=add(card,'button',name);
     link.className='departmentLink';
     link.dataset.department=name;
     link.title='View '+name+' hierarchy';
     link.onclick=e=>{
       if(!e.detail||e.pointerType==='touch'||matchMedia('(pointer:coarse)').matches)navigate(name);
     };
   }
   const members=people.filter(p=>p.position===title&&(!selectedDepartment||p.department===selectedDepartment));
   for(const person of members){
     add(card,'span',person.name).dataset.department=person.department;
     departmentLink(person.department);
   }
   if(!members.length){
     add(card,'small','No employee assigned');
     if(assignments.get(title))departmentLink(assignments.get(title));
   }
   const parent=parents.get(title);
   add(card,'em',parent?'Reports to '+parent:parent===null?'Top-level position':'Manager unassigned');
   const editLine=add(card,'button','Edit reporting line');
   editLine.className='editLine';
   editLine.onclick=()=>edit(title);
   const links=card.querySelectorAll('.departmentLink');
   const targets=new Set(Array.from(links,link=>link.dataset.department));
   if(targets.size){
     card.classList.add('hasDepartment');
     card.ondblclick=event=>{
       if(event.target.closest('.editLine'))return;
       const name=event.target.dataset.department;
       if(name)navigate(name);
       else if(targets.size===1)navigate(links[0].dataset.department);
       else links[0].focus();
     };
   }
   const children=visible.filter(name=>parents.get(name)===title);
   if(children.length){
     const group=add(item,'ul');
     children.forEach(child=>branch(group,child));
   }
 }
 const headers=['Employee','Job title','Department','Reports to'];
 const positionExport=staffExcel.button(get('employeePositions').querySelector('.lb-panel-heading'),()=>['Employee positions',[headers,...Array.from(get('positionRows').rows,row=>Array.from(row.cells).slice(0,4).map(cell=>cell.textContent))]]);
 const chartExport=staffExcel.button(get('chartHeading').parentElement,()=>[selectedDepartment||'Organization hierarchy',[headers,...visible.flatMap(title=>{
  const members=people.filter(p=>p.position===title&&(!selectedDepartment||p.department===selectedDepartment));
  const parent=parents.get(title);
  return (members.length?members:[{name:'Unassigned',department:assignments.get(title)}]).map(p=>[p.name,title,p.department,parent===null?'Top-level position':parent||'Unassigned']);
 })]]);
 function drawPositions(){
   const query=get('positionSearch').value.trim().toLowerCase();
   const body=get('positionRows');
   body.replaceChildren();
   for(const title of titles){
     const members=people.filter(p=>p.position===title);
     const managerTitle=parents.get(title);
     const reports=managerTitle===null?'Top-level position':managerTitle||'Unassigned';
     const departments=[...new Set([...members.map(p=>p.department),assignments.get(title)].filter(Boolean))];
     const cells=[members.map(p=>p.name).join(', ')||'Unassigned',title,departments.join(', ')||'Unassigned',reports];
     if(!cells.join(' ').toLowerCase().includes(query))continue;
     const row=body.insertRow();
     cells.forEach((text,i)=>{
       const cell=row.insertCell();
       cell.dataset.label=body.closest('table').tHead.rows[0].cells[i].textContent;
       cell.textContent=text;
     });
     const editLine=add(row.insertCell(),'button','Edit reporting line');
     editLine.className='record-index-link';
     editLine.onclick=()=>edit(title);
   }
   positionExport.disabled=!body.rows.length;
   get('positionStatus').textContent=body.rows.length?'Showing '+body.rows.length+' of '+titles.length+' positions':'No matching positions.';
 }
 get('positionSearch').oninput=drawPositions;
 function draw(){
   drawPositions();
   const name=selectedDepartment;
   visible=titles.filter(t=>!name||assignments.get(t)===name||people.some(p=>p.position===t&&p.department===name));
   chartExport.disabled=!visible.length;
   get('chartHeading').textContent=name?name+' hierarchy':'Organization chart';
   get('positionCount').textContent=visible.length+(visible.length===1?' position':' positions');
   const tree=get('orgTree');
   tree.replaceChildren();
   add(tree,'h3',name||(omneeWorkspace.name+' Sdn Bhd'));
   if(!visible.length){
     add(tree,'p','No positions assigned yet. Use Add position to create one for this department.');
     return;
   }
   const roots=add(tree,'ul');
   visible.filter(t=>!visible.includes(parents.get(t))).forEach(t=>branch(roots,t));
 }
 updateView();
})();
