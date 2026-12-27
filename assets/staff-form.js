function employeeForm(panel,view,person,done,editing=false){
 const viewing=view==='profiles'&&!editing;
 const add=view==='add', profile=view==='profiles';
 const box=document.createElement('dialog');
 box.className='staffForm';
 box.setAttribute('aria-labelledby','staffFormTitle');
 box.innerHTML=`<form autocomplete="off"><h2 id="staffFormTitle"></h2>
 <p>Sample data only. Changes to this form last until you close this tab.</p>
 <div class="staffFields"></div><p role="alert"></p>
 <footer><button type="button" class="record-index-link">Cancel</button>
 <button type="submit" class="lb-primary"></button></footer></form>`;
 const form=box.querySelector('form'),grid=form.querySelector('.staffFields');
 form.querySelector('h2').textContent=add?'Add Employee':(profile?(editing?'Edit profile':'Employee profile'):'Employment details')+' · '+person.name;
 form.querySelector('[type=submit]').textContent=add?'Add employee':'Save changes';
 const people=staffDirectory.read();
 const payrollFields=['tin','epf','socso','payNumber','bank','holder','account','branch'];
 const privateFields=['birth','nationality','identity','personalEmail','address','emergencyName','relationship','emergencyPhone','alternatePhone'];
 const payKey=id=>'omnee.preview.payroll.'+id;
 const infoKey=id=>'omnee.preview.contact.'+id;
 const get=key=>JSON.parse(omneeWorkspace.session.getItem(key)||'{}');
 let info={},pay={};
 if(profile){
  try{info=get(infoKey(person.id));pay=get(payKey(person.id))}
  catch{box.remove();window.alert('Cannot open saved details in this tab.');return}
 }
 function section(text){
  const heading=document.createElement('h3');
  heading.textContent=text;grid.append(heading);
 }
 function summary(label,value){
  const item=document.createElement('div'),line=document.createElement('div');
  item.className='staffSummary';item.textContent=label;
  line.textContent=value||'Not set';item.append(line);grid.append(item);return line;
 }
 const sensitiveDetails=new Map();
 function field(key,label,type='text',choices=[]){
  const wrap=document.createElement('label'),input=document.createElement(type==='select'?'select':'input');
  wrap.textContent=label;input.name=key;
  if(type!=='select'){input.type=type;input.maxLength=100}
  input.required=['name','email','department','position','joined','type','status'].includes(key);
  let value=(payrollFields.includes(key)?pay[key]:privateFields.includes(key)?info[key]:person?.[key])||'';
  if(['identity','account','tin','epf','socso'].includes(key)){
   input.type='password';input.autocomplete='new-password';input.className='staffSensitive';
  }
  if(key==='account'){input.inputMode='numeric';input.pattern='[0-9]+';input.title='Use digits only';input.maxLength=34}
  if(['tin','epf','socso'].includes(key))input.maxLength=32;
  if(key==='payNumber')input.maxLength=40;
  if(key==='holder')input.maxLength=120;
  if(key==='address')input.maxLength=300;
  if(viewing){
   const line=summary(label,value);
   if(value&&input.classList.contains('staffSensitive')){
    sensitiveDetails.set(line,value);
    line.textContent='••••••';
   }
   return;
  }
  if(type==='date')value=value.split('/').reverse().join('-');
  if(type==='select'){
   for(const option of choices)input.add(new Option(option||'Select',option));
   if(!value)value=choices[0];
  }else if(choices.length){
   const list=document.createElement('datalist');list.id='staffOptions-'+key;
   for(const option of new Set(choices))list.append(new Option(option,option));
   input.setAttribute('list',list.id);wrap.append(list);
  }
  input.value=value;
  wrap.append(input);grid.append(wrap);
 }
 if(add||profile){
  box.classList.add('fullProfile');
  const reveal=document.createElement('button');
  reveal.type='button';reveal.className='record-index-link staffReveal';
  reveal.textContent='Show sensitive numbers';
  reveal.onclick=()=>{
   const show=reveal.getAttribute('aria-pressed')!=='true';
   reveal.setAttribute('aria-pressed',String(show));
   for(const [line,value] of sensitiveDetails)line.textContent=show?value:'••••••';
   grid.querySelectorAll('.staffSensitive').forEach(input=>input.type=show?'text':'password');
   reveal.textContent=show?'Hide sensitive numbers':'Show sensitive numbers';
  };
  form.querySelector('p').after(reveal);
  if(viewing){
   const download=staffExcel.button(form,()=>[person.name+' - profile',staffExcel.profile(person,info)]);
   reveal.after(download.parentNode);
   download.title='Includes contact and emergency details. Excludes identity and payroll numbers.';
  }
  section('Personal information');
  field('name','Full name');field('gender','Gender','select',['','Female','Male','Other','Prefer not to say']);
  field('birth','Date of birth','date');field('nationality','Nationality');
  field('identity','NRIC or passport number');
  section('Contact details');
  field('email','Work email','email');field('personalEmail','Personal email','email');
  field('phone','Contact number','tel');field('address','Home address');
  section('Emergency contact');
  field('emergencyName','Contact name');field('relationship','Relationship');
  field('emergencyPhone','Contact number','tel');field('alternatePhone','Alternate number','tel');
  section('Employment details');
 }
 if(profile){
  for(const [key,label] of Object.entries({department:'Department',position:'Job title',joined:'Start date',type:'Employment type',status:'Employment status'}))summary(label,person[key]);
 }else{
  field('department','Department','text',people.map(p=>p.department));
  if(add)field('position','Job title','select',['',...staffDirectory.titles()]);
  field('joined','Start date','date');
  field('type','Employment type','select',['Full Time','Part Time','Contract','Internship']);
  field('status','Employment status','select',['Onboarded','Probation','Pending','Inactive']);
 }
 if(add||profile){
  section('Bank details');
  field('bank','Bank name');field('holder','Account holder');
  field('account','Account number');field('branch','Bank branch');
  section('Tax and statutory details');
  field('tin','Employee tax ID (TIN)');field('epf','EPF number');
  field('socso','SOCSO number');field('payNumber','Payroll employee number');
 }
 function reopen(edit,next=person){
  box.close();
  box.remove();
  employeeForm(panel,view,next,done,edit);
 }
 if(viewing){
  const edit=form.querySelector('[type=submit]');
  edit.type='button';
  edit.textContent='Edit profile';
  edit.onclick=()=>reopen(true);
  form.querySelector('footer button').textContent='Close';
  form.querySelector('.staffReveal').hidden=!sensitiveDetails.size;
 }
 document.body.append(box);
 box.onclose=()=>box.remove();
 box.showModal();
 form.querySelector('footer [type=button]').onclick=()=>editing?reopen(false):box.close();
 form.onsubmit=event=>{
  event.preventDefault();
  if(viewing)return;
  const alert=form.querySelector('[role=alert]');
  const record={...person};
  const payroll=profile?get(payKey(person.id)):{};
  const contact={};
  for(const [key,value] of new FormData(form)){
   if(payrollFields.includes(key)){payroll[key]=value.trim();continue}
   if(privateFields.includes(key)){contact[key]=value.trim();continue}
   record[key]=value.trim();
   if(form.elements.namedItem(key).required&&!record[key]){
    alert.textContent='Complete all required fields.';return;
   }
  }
  if(people.some(p=>p.id!==record.id&&p.email.toLowerCase()===record.email.toLowerCase())){
   alert.textContent='This email is already assigned to an employee.';return;
  }
  if((add||profile)&&['bank','holder','account','branch'].some(k=>payroll[k])){
   for(const key of ['bank','holder','account'])if(!payroll[key]){
    alert.textContent='Enter bank name, account holder and account number together.';
    form.elements.namedItem(key).focus();return;
   }
  }
  if(add)record.id='DEMO-'+crypto.randomUUID();
  if(!profile)record.joined=record.joined.split('-').reverse().join('/');
  record.initials=record.name.split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
  if(contact.birth)contact.birth=contact.birth.split('-').reverse().join('/');
  const previous=new Map();
  try{
   if(add||profile){
    for(const [key,data] of [[infoKey(record.id),contact],[payKey(record.id),payroll]]){
     previous.set(key,omneeWorkspace.session.getItem(key));
     omneeWorkspace.session.setItem(key,JSON.stringify(data));
    }
   }
   staffDirectory.save(record);
  }
  catch{
   for(const [key,value] of previous)value===null?omneeWorkspace.session.removeItem(key):omneeWorkspace.session.setItem(key,value);
   alert.textContent='Unable to save in this tab.';return}
  if(editing)reopen(false,record);
  else box.close();
  done();
 };
}
