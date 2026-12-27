(()=>{
const key='omnee-calendar-v1',seed=[{"day": "2026-01-01", "titleText": "New Year's Day", "kind": 0, "site": "0"}, {"day": "2026-02-01", "titleText": "Thaipusam", "kind": 0, "site": "0"}, {"day": "2026-02-02", "titleText": "Thaipusam (replacement)", "kind": 0, "site": "0"}, {"day": "2026-02-17", "titleText": "Chinese New Year", "kind": 0, "site": "0"}, {"day": "2026-02-18", "titleText": "Chinese New Year (second day)", "kind": 0, "site": "0"}, {"day": "2026-03-07", "titleText": "Nuzul Al-Quran", "kind": 0, "site": "0"}, {"day": "2026-03-20", "titleText": "Hari Raya Aidilfitri Extra Holiday", "kind": 0, "site": "0"}, {"day": "2026-03-21", "titleText": "Hari Raya Aidilfitri", "kind": 0, "site": "0"}, {"day": "2026-03-22", "titleText": "Hari Raya Aidilfitri (second day)", "kind": 0, "site": "0"}, {"day": "2026-03-23", "titleText": "Hari Raya Aidilfitri (replacement)", "kind": 0, "site": "0"}];
let offices=[[(omneeWorkspace.name+" Sdn Bhd"), "Symphony, Petaling Jaya, Selangor, 46200, Malaysia", "HQ"], ["Onsite - iForte", "Symphony, Petaling Jaya, Selangor, 46200, Malaysia", "Branch"], ["Offsite - Ampang", "Ampang, Kuala Lumpur, Kuala Lumpur, 52000, Malaysia", "Branch"], ["Onsite - Sabah", "Sabah, Sabah, Sabah, 90000, Malaysia", "Branch"], ["Developer Office", "Jalan PP 2/6, Kuala Lumpur, Johor, 34567, Malaysia", "Branch"]];
try{offices=JSON.parse(omneeWorkspace.local.getItem('omnee-office-directory-v1'))||offices}catch{}
function records(){try{return JSON.parse(omneeWorkspace.local.getItem(key))||seed}catch{return seed}}
window.officeCalendar={offices,records};
const page=document.getElementById('holidays');if(!page)return;
const get=s=>page.querySelector(s),modal=get('dialog'),form=get('form'),{titleText,day,site,kind}=form.elements,filter=get('#siteFilter'),year=get('#holidayYear'),tabs=[...page.querySelectorAll('.scope-menu button')],list=get('tbody'),status=get('[role=status]');
let type=0,index=-1,items=records();
const types=['Public holiday','Special office closure'];
for(const select of [site,filter])offices.forEach(([name],i)=>select.add(new Option(name,String(i))));
function draw(){
 const years=[...new Set(items.map(x=>x.day.slice(0,4)))].sort(),prev=year.value;
 year.replaceChildren(new Option('All years',''));years.forEach(y=>year.add(new Option(y,y)));year.value=years.includes(prev)?prev:'';
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===type));
 get('#newHoliday').textContent=type?'+ Add closure':'+ Add holiday';
 list.replaceChildren();
 items.map((x,i)=>({...x,i})).filter(x=>x.kind===type&&x.day.startsWith(year.value)&&(!filter.value||x.site==='*'||x.site===filter.value)).sort((a,b)=>a.day.localeCompare(b.day)).forEach(x=>{
 const tr=list.insertRow(),date=new Date(x.day+'T12:00:00');
 for(const v of [date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),x.titleText,x.site==='*'?'All offices':offices[x.site][0]])tr.insertCell().textContent=v;
 const span=document.createElement('small');span.textContent=date.toLocaleDateString('en-GB',{weekday:'long'});tr.cells[0].append(span);
 const actions=tr.insertCell();for(const text of ['Edit','Remove']){const b=document.createElement('button');b.textContent=text;b.setAttribute('aria-label',text+' '+x.titleText);b.onclick=()=>text==='Edit'?open(x.i):remove(x.i);actions.append(b)}
 });
 get('.holidayEmpty').hidden=!!list.rows.length;
 get('.holidayCount').textContent=list.rows.length+' '+(list.rows.length===1?'date':'dates');
}
function open(i){
 index=i;const item=items[i];form.reset();get('#holidayHeading').textContent=(item?'Edit ':'Add ')+types[type].toLowerCase();
 titleText.value=item?.titleText||'';day.value=item?.day||'';site.value=item?.site??(filter.value||'*');kind.value=String(type);
 get('[role=alert]').textContent='';modal.showModal();titleText.focus()
}
function save(next){
 try{omneeWorkspace.local.setItem(key,JSON.stringify(next));items=next;return true}catch{(modal.open?get('[role=alert]'):status).textContent='Unable to save in this browser.';return false}
}
function remove(i){if(confirm('Remove “'+items[i].titleText+'” on '+items[i].day+'?')&&save(items.filter((_,j)=>i!==j))){draw();status.textContent='Date removed.'}}
form.onsubmit=e=>{
 e.preventDefault();const x={titleText:titleText.value.trim(),day:day.value,site:site.value,kind:Number(kind.value)};
 if(!x.titleText){get('[role=alert]').textContent='Enter a name.';return}
 if(items.some((y,i)=>i!==index&&y.day===x.day&&(x.site==='*'||y.site==='*'||y.site===x.site))){get('[role=alert]').textContent='A holiday or closure already covers this office on that date.';return}
 const next=items.slice();next[index<0?items.length:index]=x;if(!save(next))return;
 modal.close();type=x.kind;filter.value='';year.value='';draw();status.textContent=types[type]+' saved.'
};
tabs.forEach((b,i)=>b.onclick=()=>{type=i;status.textContent='';draw()});
filter.onchange=year.onchange=draw;get('#newHoliday').onclick=()=>open(-1);get('#closeHoliday').onclick=()=>modal.close();draw()
})();