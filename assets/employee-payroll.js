(()=>{
 const $=id=>document.getElementById(id);
 const dialog=$('payEdit'),form=dialog.querySelector('form'),fields=form.elements;
 const list=$('payRows'),search=$('paySearch'),message=dialog.querySelector('small');
 const department=$('payDepartment');
 const money=new Intl.NumberFormat('en-MY',{style:'currency',currency:'MYR'});
 const key=p=>'omnee.preview.payroll.'+p.id;
 const mask=value=>value?'•••• '+(value.length>4?value.slice(-4):''):'Not set';
 let current;
 [...$('payNav').children].forEach((button,i)=>button.onclick=()=>{
  for(const tab of $('payNav').children)tab.setAttribute('aria-pressed',button===tab);
  $('payCompany').hidden=i===0;
  $('payStaff').hidden=i===1;
 });
 function edit(person,record){
  current=person;
  $('payPerson').textContent=person.name;
  $('payJob').textContent=person.position+' · '+person.department;
  $('payInfo').textContent=person.type+' · Joined '+person.joined+' · '+person.email;
  message.textContent='Use sample data only. Saved for this tab.';
  form.reset();
  for(const input of form.querySelectorAll('input[name]'))input.value=record[input.name]||'';
  fields.effective.dispatchEvent(new Event('change'));
  dialog.showModal();
  dialog.querySelector('.payFields').scrollTop=0;
 }
 function render(){
  list.replaceChildren();
  const staff=staffDirectory.read(),query=search.value.trim().toLowerCase();
  const names=[...new Set(staff.map(p=>p.department).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  if(department.length!==names.length+1 || names.some((name,i)=>department.options[i+1].value!==name)){
   const selected=department.value;
   department.replaceChildren(new Option('All departments',''),...names.map(name=>new Option(name,name)));
   department.value=names.includes(selected)?selected:'';
  }
  for(const p of staff){
   if(department.value && p.department!==department.value)continue;
   if(![p.name,p.department,p.email,p.position].join(' ').toLowerCase().includes(query))continue;
   let record={};
   try{record=JSON.parse(omneeWorkspace.session.getItem(key(p)))||{}}catch{}
   const row=document.createElement('div');row.className='payGrid payRow';
   function cell(label,primary,secondary){
    const box=document.createElement('div');box.dataset.label=label;
    const value=document.createElement('strong');value.textContent=primary;box.append(value);
    if(secondary){const sub=document.createElement('small');sub.textContent=secondary;box.append(sub)}
    row.append(box);return box;
   }
   const name=cell('',p.name,p.department+' · '+p.position);
   const icon=document.createElement('span');icon.textContent=p.initials;name.prepend(icon);
   cell('Monthly salary',record.base?money.format(record.base):'Not set',record.effective?'From '+record.effective.split('-').reverse().join('/'):'');
   cell('Tax ID',mask(record.tin));
   cell('Bank account',record.bank||'Not set',record.account?mask(record.account):'');
   const action=document.createElement('button');action.type='button';
   action.textContent=record.base?'Edit payroll':'Set up payroll';
   action.setAttribute('aria-label',action.textContent+' for '+p.name);
   action.onclick=()=>edit(p,record);row.append(action);list.append(row);
  }
  $('payTotal').textContent=staff.length+' employees';
  $('payStatus').textContent=list.childElementCount?'Showing '+list.childElementCount+' of '+staff.length+' employees':'No employees match these filters.';
 }
 $('payCancel').onclick=$('payClose').onclick=()=>dialog.close();
 dialog.onclose=()=>{form.reset();current=null};
 form.onsubmit=e=>{
  e.preventDefault();
  const record=Object.fromEntries(new FormData(form));
  for(const k in record)record[k]=record[k].trim();
  if(record.account||record.bank||record.holder||record.branch){
   for(const k of ['bank','holder','account'])if(!record[k]){
    message.textContent='Enter the bank, account holder and account number together.';
    fields[k].focus();return;
   }
  }
  try{omneeWorkspace.session.setItem(key(current),JSON.stringify(record))}
  catch{message.textContent='Unable to save in this tab.';return}
  const name=current.name;dialog.close();render();$('payStatus').textContent='Payroll saved for '+name+' in this tab.';
 };
 department.onchange=render;
 search.oninput=render;
 window.addEventListener('pageshow',render);
 render();
})();
