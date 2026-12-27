(() => {
 const get=id=>document.getElementById(id);
 const form=get('ruleForm'), editor=get('ruleEditor'), fields=form.elements;
 const key='omnee.claimRules.v1';
 let rules=[], editing=-1;
 // Supplement the saved roster with employee records, using stable keys for individual rules.
 const employees=new Map(staffDirectory.read().map(person=>[person.email,person.name]));
 for(const option of fields.employee.options){
   if(option.value && ![...employees.values()].includes(option.text))employees.set(option.value,option.text);
 }
 try {
   rules=JSON.parse(omneeWorkspace.local.getItem(key)||'[]');
   if(!Array.isArray(rules))throw Error();
 } catch {
   get('ruleStatus').textContent='Cannot load saved rules. Check browser storage before editing.';
   get('newRule').disabled=true;
   return;
 }
 const money=new Intl.NumberFormat('en-MY',{style:'currency',currency:'MYR'});
 function save(next){
   try {omneeWorkspace.local.setItem(key,JSON.stringify(next))}
   catch {get(editor.open?'ruleError':'ruleStatus').textContent='Unable to save. Check browser storage.';return false}
   rules=next;
   render();
   return true;
 }
 const scopes=[...get('ruleScopes').children];
 let individual=false;
 function showScope(employeeView){
   individual=employeeView;
   scopes.forEach((button,i)=>button.setAttribute('aria-pressed',individual===(i===1)));
   get('scopeHelp').textContent=individual
     ? 'Set eligibility and limits for individual employees.'
     : 'Choose a department, a job position or both. Leave both set to all for a company-wide rule.';
   get('scopeColumn').textContent=individual?'Employee name':'Department / Position';
   get('findRule').value='';
   get('findRule').placeholder=individual?'Search by employee or claim type...':'Search by department, position or claim type...';
   get('individualScope').hidden=fields.employee.disabled=!individual;
   get('groupScope').hidden=fields.department.disabled=fields.position.disabled=individual;
   render();
 }
 scopes.forEach((button,i)=>button.onclick=()=>showScope(i===1));
 function render(){
   const body=get('ruleRows'), query=get('findRule').value.trim().toLowerCase();
   body.replaceChildren();
   let total=0;const exported=[];
   rules.forEach((rule,index)=>{
     if(Boolean(rule.employee)!==individual)return;
     total++;
     const limit=rule.eligibility==='Not eligible'?'Not eligible':rule.period==='No limit'?'Eligible - No limit':money.format(rule.amount)+' '+rule.period.toLowerCase();
     const target=rule.employee
       ? employees.get(rule.employee)||'Unavailable employee'
       : [rule.department,rule.position].filter(Boolean).join(' / ')||'All employees';
     const cells=[rule.category,target,limit];
     if(!cells.join(' ').toLowerCase().includes(query))return;
     exported.push(cells);const row=body.insertRow();
     cells.forEach((value,i)=>{
       const cell=row.insertCell();
       cell.dataset.label=body.closest('table').tHead.rows[0].cells[i].textContent;
       cell.textContent=value;
     });
     if(rule.notes){
       const note=document.createElement('small');
       note.textContent=rule.notes;
       row.cells[0].append(note);
     }
     const actions=row.insertCell();
     for(const label of ['Edit','Remove']){
       const button=document.createElement('button');
       button.textContent=label;
       button.onclick=()=>{
         if(label==='Edit')openRule(index);
         else if(confirm('Remove the '+cells.slice(0,2).join(' - ')+' rule?'))save(rules.filter((_,i)=>i!==index));
       };
       actions.append(button);
     }
   });
   staffExcel.update(get('scopeHelp').closest('.lb-panel-heading'),'Claim entitlements',['Claim type',get('scopeColumn').textContent,'Eligibility and limit'],exported);
   get('ruleStatus').textContent=!total?'No rules yet. Add a rule to set your first claim entitlement.':!body.rows.length?'No matching rules.':'Showing '+body.rows.length+' of '+total+(total===1?' rule':' rules');
 }
 function limits(){
   get('limits').hidden=fields.eligibility.value==='Not eligible';
   fields.amount.disabled=get('limits').hidden||fields.period.value==='No limit';
   fields.amount.parentElement.hidden=fields.amount.disabled;
 }
 function openRule(index){
   editing=index;
   form.reset();
   get('ruleError').textContent='';
   get('ruleHeading').textContent=(index<0?'Add':'Edit')+(individual?' employee rule':' department rule');
   const rule=rules[index];
   const options=[...employees].sort((a,b)=>a[1].localeCompare(b[1])).map(([id,name])=>new Option(name,id));
   if(rule?.employee&&!employees.has(rule.employee))options.push(new Option('Unavailable employee',rule.employee));
   fields.employee.replaceChildren(new Option('Select an employee',''),...options);
   const titles=new Set(staffDirectory.titles());
   if(rule?.position)titles.add(rule.position);
   fields.position.replaceChildren(new Option('All positions',''),...[...titles].sort().map(t=>new Option(t,t)));
   if(rule)for(const [k,value] of Object.entries(rule))fields.namedItem(k).value=value;
   for(const select of form.querySelectorAll("select"))select.dispatchEvent(new Event("change"));
   editor.showModal();
 }
 fields.eligibility.onchange=fields.period.onchange=limits;
 get('newRule').onclick=()=>openRule(-1);
 get('cancelRule').onclick=()=>editor.close();
 get('findRule').oninput=render;
 form.onsubmit=e=>{
   e.preventDefault();
   const rule=Object.fromEntries(new FormData(form));
   if(rules.some((r,i)=>i!==editing&&['category','employee','department','position'].every(k=>(r[k]||'')===(rule[k]||'')))){
     get('ruleError').textContent='A rule already exists for this combination. Edit the existing rule instead.';
     return;
   }
   const next=rules.slice();
   next[editing<0?next.length:editing]=rule;
   if(save(next)){editor.close();get('findRule').value='';render()}
 };
 showScope(false);
})();