(()=>{
const $=s=>document.querySelector(s);
function tabs(labels,select){
const bar=$('.record-index-tabs');
function pick(i){Array.from(bar.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));select(i)}
labels.forEach((text,i)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>pick(i);bar.append(b)});pick(0)
}
if($('#payConfig')){
const form=$('#payConfig form'),sets=Array.from(form.querySelectorAll('fieldset'));
tabs(sets.map(s=>s.querySelector('legend').textContent),i=>sets.forEach((s,j)=>s.hidden=i!==j));
const note=document.createElement('p');note.setAttribute('role','status');form.append(note);
form.onsubmit=e=>{e.preventDefault();note.textContent='Preview only. Payroll changes are not sent to the live system.'};return
}
const n=$('#directory').dataset.module,rows=JSON.parse($('#directoryData').textContent),dialog=$('#officeEdit');
if(n==='roles')return;
if(n==='departments' && $('#departmentDialog')){
 const key='omnee.departments.v1', modal=$('#departmentDialog');
 const code=$('#departmentCode'),name=$('#departmentName'),error=$('#departmentError');
 const saved=()=>JSON.parse(omneeWorkspace.local.getItem(key)||'[]');
 try{rows.push(...saved())}catch{}
 $('#directoryData').textContent=JSON.stringify(rows);
 $('#openDepartment').onclick=()=>{
  $('#departmentForm').reset();error.textContent='';modal.showModal();
 };
 $('#cancelDepartment').onclick=()=>modal.close();
 $('#departmentForm').onsubmit=event=>{
  event.preventDefault();
  const title=name.value.trim(),id=code.value.trim();
  if(!title||!id){error.textContent='Enter both a code and a name.';return}
  try{
   const extra=saved(),existing=[...rows,...extra];
   if(existing.some(row=>row[1].toLowerCase()===id.toLowerCase())){
    error.textContent='This department code is already in use.';code.focus();return;
   }
   if([...existing.map(row=>row[0]),...Array.from($('#chartMenu').children,b=>b.value)].some(value=>value.toLowerCase()===title.toLowerCase())){
    error.textContent='This department name is already in use.';name.focus();return;
   }
   omneeWorkspace.local.setItem(key,JSON.stringify([...extra,[title,id]]));
  }catch{error.textContent='Unable to save this department in this browser.';return}
  modal.close();
  history.replaceState(null,'','#department='+encodeURIComponent(title));
  location.reload();
 };
 if(location.hash==='#new-department')$('#openDepartment').click();
}
const heads={roles:['Role','Permission code','Description'],groups:['Group','Code','Description','Members'],departments:['Department','Code'],'reference-lists':['Reference list']}[n]||['Setting','Description','Records'];
let exportRows=[];
const deptExport=n==='departments'&&window.document.getElementById('departmentDialog')?staffExcel.button($('#directory .lb-panel-heading>div'),()=>['Department directory',[heads,...exportRows]]):null;
const cols=n==='roles'?[0,2]:heads.map((_,i)=>i);
let direction=0,filter=0;
const groups=n==='roles'?r=>r[1].split('.')[1]:r=>r[0][0].toUpperCase()<'N'?'A–M':'N–Z';
const labels=[...new Set(rows.map(groups))];
const header=$('#directory thead').insertRow();
for(const col of [...cols,-1]){
const h=document.createElement('th');h.textContent=heads[col]||'Action';header.append(h);
if(col===0){h.innerHTML='<button>'+heads[col]+' ↕</button>';h.firstChild.onclick=()=>{direction=direction===1?-1:1;h.setAttribute('aria-sort',direction===1?'ascending':'descending');draw()}}
}
const search=$('#directory .mc-search input'),body=$('#directory tbody');
function draw(){
const result=rows.filter(r=>(!filter||groups(r)===labels[filter-1])&&r.join(' ').toLowerCase().includes(search.value.trim().toLowerCase()));
if(direction)result.sort((a,b)=>direction*a[0].localeCompare(b[0]));
body.replaceChildren();
if(deptExport){exportRows=result;deptExport.disabled=!result.length}
for(const r of result){
const tr=body.insertRow();
for(const i of cols){
const td=tr.insertCell();
if(!i){
td.innerHTML='<div class="record-index-name"><span class="record-index-icon"></span><strong></strong></div>';
td.querySelector('span').append($('.claims-reports-icon svg').cloneNode(true));td.querySelector('strong').textContent=r[0]
}else{const v=document.createElement('span');if(heads[i]!=='Description')v.className='record-index-count';v.textContent=r[i]||'—';td.append(v)}
}
const a=document.createElement('button');a.className='record-index-link';a.textContent='View details →';tr.insertCell().append(a);
a.onclick=()=>{
if(rows.indexOf(r)===0&&['departments','groups','roles','reference-lists'].includes(n)){location.href='organization--settings--'+n+'--record.html';return}
if(r[0]==='Leave Types'||r[0]==='Claim Types'){location.href=r[0]==='Leave Types'?'organization--leave-applications--types.html':'organization--claims--types.html';return}
dialog.querySelector('h2').textContent=r[0];const box=dialog.querySelector('div');box.replaceChildren();
r.slice(1).forEach((v,i)=>{const p=document.createElement('p'),b=document.createElement('b');b.textContent=heads[i+1];p.append(b,document.createElement('br'),v);box.append(p)});
if(r.length===1)box.textContent='Individual list values are unavailable in this saved view.';
dialog.showModal()
}
}
$('.record-index-footer').textContent=result.length?'Showing '+result.length+' of '+rows.length+' available records':'No matches. Try another search or filter.'
}
$('.lb-tag').textContent=rows.length+' records';
search.oninput=draw;
if(rows.length>=10)tabs(['All ('+rows.length+')',...labels.map(l=>l+' ('+rows.filter(r=>groups(r)===l).length+')')],i=>{filter=i;draw()});
else{$('.record-index-tabs').hidden=true;draw()}
})();