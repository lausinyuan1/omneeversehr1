(()=>{
 const $=id=>document.getElementById(id);
 const key='omnee.annual.v1',example=[[0,12],[3,16],[6,20]];
 let state;
 try{state=JSON.parse(omneeWorkspace.local.getItem(key))||{staff:{}}}
 catch{state={staff:{}}}
 const people=staffDirectory.read().map(p=>({...p,joined:p.joined.split('/').reverse().join('-')}));
 for(const [name] of leaveBalanceData.rows){
  const annual=leaveBalanceData.details.find(r=>r[0]===name&&r[1]==='Annual Leave');
  people.push({name,id:'leave-'+name,original:annual?.[2]});
 }
 const tiers=$('tiers'),rows=$('tierRows'),status=tiers.querySelector('[role=status]');
 const dialog=$('annualEdit'),form=dialog.querySelector('form'),{joined,custom,days}=form.elements;
 const date=$('asOf'),now=new Date();
 date.value=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
 function save(next){
  try{omneeWorkspace.local.setItem(key,JSON.stringify(next));state=next;return true}
  catch{alert('Could not save in this browser. Your changes are still open.');return false}
 }
 const buttons=[...$('leaveNav').children];
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
  [tiers,$('allowances')].forEach((panel,j)=>panel.hidden=i!==j);
  if(i===1)draw();
 });
 function tier(year,count){
  const row=document.createElement('div');
  row.innerHTML='<label>Completed years<input type="number" min="0" max="100" required></label><label>Days per year<input type="number" min="0" max="366" step="0.5" required></label><span></span><button type="button">Remove</button>';
  const [start,amount]=row.querySelectorAll('input');
  start.value=year;amount.value=count;
  start.readOnly=!rows.children.length;
  row.querySelector('button').disabled=start.readOnly;
  row.querySelector('button').onclick=()=>{row.remove();changed()};
  rows.append(row);
 }
 function values(){return [...rows.children].map(row=>[...row.querySelectorAll('input')].map(i=>i.valueAsNumber))}
 function ranges(){
  const data=values();
  data.forEach(([y,n],i)=>{
   const end=data[i+1]?.[0];
   const range=end===undefined?y+'+ years':y+' to under '+end+' years';
   rows.children[i].querySelector('span').textContent=Number.isFinite(y+n)&&(!data[i+1]||end>y)?range+' · '+n+' days':'Check this tier';
  });
 }
 function changed(){ranges();status.textContent='Unsaved changes'}
 function restore(){
  rows.replaceChildren();(state.rules||example).forEach(r=>tier(...r));ranges();
  status.textContent=state.rules?'Rules saved in this browser.':'Example tiers. Adjust and save to apply them in this browser.';
 }
 tiers.oninput=changed;
 $('resetTiers').onclick=restore;
 $('addTier').onclick=()=>{
  if(!tiers.reportValidity())return;
  const [y,n]=values().at(-1);
  if(y>=100){status.textContent='The last tier already starts at 100 years.';return}
  tier(y+1,n);changed();rows.lastChild.querySelector('input').select();
 };
 tiers.onsubmit=e=>{
  e.preventDefault();const rules=values();
  const invalid=rules.findIndex(([y],i)=>i&&y<=rules[i-1][0]);
  if(invalid>=0){status.textContent='Each tier must start after the previous one.';rows.children[invalid].querySelector('input').focus();return}
  if(save({...state,rules}))restore();
 };
 function allowance(p,start,override){
  let years=null;
  if(start&&date.value)years=Number(date.value.slice(0,4))-Number(start.slice(0,4))-Number(date.value.slice(5)<start.slice(5));
  const service=years===null?'Start date needed':years<0?'Not started':years+' completed '+(years===1?'year':'years');
  if(years<0)return [service,'—','Not started'];
  if(override!=null)return [service,override+' days','Custom'];
  if(years!==null&&state.rules){
   const rule=state.rules.filter(([y])=>years>=y).at(-1);
   return [service,rule[1]+' days','Service tier'];
  }
  return [service,p.original||'—',p.original?'Existing allowance':state.rules?'Start date needed':'No saved rule'];
 }
 function draw(){
  const list=$('allowanceList');list.replaceChildren();const exported=[];
  if(!date.value){$('leaveCount').textContent='Choose a calculation date.';return}
  for(const p of people){
   if(![p.name,p.department].join(' ').toLowerCase().includes($('findStaff').value.toLowerCase().trim()))continue;
   const record=state.staff[p.id]||{},start=record.start??p.joined??'';
   const [service,total,source]=allowance(p,start,record.days);
   const row=document.createElement('div');
   for(const [primary,secondary] of [[p.name,p.department||''],[service,start?start.split('-').reverse().join('/'):''],[total,source]]){
    const cell=document.createElement('span'),sub=document.createElement('small');
    sub.textContent=secondary;cell.append(primary,sub);row.append(cell);
   }
   exported.push([p.name,p.department,start,service,total,source,date.value]);const edit=document.createElement('button');edit.textContent='Customize';
   edit.onclick=()=>{
    $('editName').textContent=p.name;joined.value=start;custom.checked=record.days!=null;days.value=record.days??'';
    function preview(){
     days.disabled=$('customDays').hidden=!custom.checked;
     const [service,total,source]=allowance(p,joined.value,custom.checked&&days.value?days.valueAsNumber:null);
     $('serviceInfo').textContent=service+' as of '+date.value.split('-').reverse().join('/');
     $('allowancePreview').textContent=custom.checked?'This amount replaces the service tier. Uncheck to restore the standard allowance.':source+' · '+total;
    }
    form.oninput=preview;preview();dialog.showModal();
    form.onsubmit=e=>{
     e.preventDefault();
     const staff={...state.staff,[p.id]:{start:joined.value,days:custom.checked?days.valueAsNumber:null}};
     if(save({...state,staff})){dialog.close();draw()}
    };
   };
   row.append(edit);list.append(row);
  }
  staffExcel.update($('allowances').querySelector('h2'),'Annual leave allowances',['Employee','Department','Start date','Service','Allowance','Source','As of'],exported);
  $('leaveCount').textContent=list.childElementCount?'Showing '+list.childElementCount+' of '+people.length+' employees · Saved in this browser only.':'No matching employees.';
 }
 form.querySelector('button').onclick=()=>dialog.close();
 $('findStaff').oninput=date.onchange=draw;
 restore();
})();
