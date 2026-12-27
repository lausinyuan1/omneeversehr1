(()=>{
 const root=document.getElementById('portfolio'), page=root.dataset.page;
 const $=s=>root.querySelector(s);
 const url=(part='',code='')=>'organization--projects'+(part?'--'+part:'')+'.html'+(code?'?code='+encodeURIComponent(code):'');
 const code=new URLSearchParams(location.search).get('code');
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const icons=['M6 4h3m6 0h3a2 2 0 0 1 2 2v14H4V6a2 2 0 0 1 2-2M9 2h6v5H9zM8 13l3 3 5-6','M3 21h18M5 21V4h14v17M9 8h1m4 0h1M9 12h1m4 0h1M10 21v-5h4v5','M3 4h6v6H3zM3 14h6v6H3zM13 5h8m-8 4h5m-5 6h8m-8 4h5','M3 7h18v13H3zM8 7V4h8v3M3 12h18m-11 0v2h4v-2'];
 const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[i]+'"/></svg>';
 function heading(name,desc,back='',button=''){
   root.innerHTML=(page?'<a class="lb-back" href="'+url(back)+'">← Back to '+(back||'projects')+'</a>':'')+
   '<div class="mg-heading"><div class="ws-title-group"><p class="mg-eyebrow">PEOPLE &amp; WORKPLACE</p><h1 class="ws-page-title">'+esc(name)+'</h1><p>'+esc(desc)+'</p></div>'+button+'</div>';
 }
 function cards(){
   const list=[['requests','Approvals','Project requests','Review requests for new projects'],['clients','Relationships','Clients','Browse client profiles'],['work-types','Settings','Work types','Manage categories and code prefixes']];
   root.insertAdjacentHTML('beforeend','<section class="ws-summary-grid" style="--summary-columns:3">'+list.map(([path,label,name,note],i)=>
     '<a class="ws-summary-card" href="'+url(path)+'"><div class="ws-summary-top"><span>'+label+'</span><span class="ws-summary-icon">'+icon(i)+'</span></div><strong class="ws-summary-value">'+name+'</strong><div class="ws-summary-caption"><span>'+note+'</span><span>→</span></div></a>').join('')+'</section>');
 }
 function panel(title,subtitle,inside){
   root.insertAdjacentHTML('beforeend','<section class="lb-panel record-index-panel"><div class="lb-panel-heading"><div><h2>'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div></div>'+inside+'</section>');
 }
 function info(fields){
   return '<dl class="project-fields">'+fields.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v||'—')+'</dd></div>').join('')+'</dl>';
 }
 function table(headers,rows){
   return '<div class="project-scroll"><table class="record-index-table"><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((c,i)=>'<td data-label="'+esc(headers[i])+'">'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 }
 function directory(title,headers,items,filters,placeholder,action){
   let filter=0,sort=-1,order=1,current=0,size=10;
   panel(title,'','<div class="record-index-tabs"></div><div class="mc-search"><input type="search" aria-label="'+placeholder+'" placeholder="'+placeholder+'…"><button class="refresh" aria-label="Refresh list" title="Refresh list"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 10a8 8 0 1 0 0 5M20 4v6h-6"/></svg></button></div>'+table([...headers,'Action'],[])+'<div class="record-index-footer"><span role="status"></span><div class="pages"><label>Rows per page <select><option>10</option><option>20</option><option>30</option></select></label><button aria-label="Previous page">‹</button><b></b><button aria-label="Next page">›</button></div></div>');
   const block=$('.record-index-panel'),search=$('.mc-search input'),bar=$('.record-index-tabs'),body=$('tbody'),pager=$('.pages');
   $('.lb-panel-heading').insertAdjacentHTML('beforeend','<span class="lb-tag"></span>');
   const count=$('.lb-tag'), prev=pager.querySelector('button'),next=pager.lastElementChild;
   const buttons=filters.map(([name],i)=>{
     const b=document.createElement('button');bar.append(b);
     b.onclick=()=>{filter=i;current=0;draw()};return b;
   });
   const sorts=headers.map((label,i)=>{
     const th=block.querySelectorAll('th')[i],b=document.createElement('button');
     th.replaceChildren(b);
     b.onclick=()=>{order=sort===i?-order:1;sort=i;current=0;draw()};return b;
   });
   function draw(){
     buttons.forEach((b,i)=>{
       b.textContent=filters[i][0]+' ('+items.filter(filters[i][1]).length+')';
       b.setAttribute('aria-pressed',filter===i);
     });
     sorts.forEach((b,i)=>b.textContent=headers[i]+(sort===i?(order>0?' ↑':' ↓'):' ↕'));
     const result=items.filter(filters[filter][1]).filter(r=>r.join(' ').toLowerCase().includes(search.value.toLowerCase().trim()));
     if(sort>=0)result.sort((a,b)=>order*a[sort].localeCompare(b[sort],undefined,{numeric:true}));
     window.staffExcel?.update($('.lb-panel-heading'),title,headers,result.map(r=>r.slice(0,headers.length)));
     const total=result.length;
     current=Math.max(0,Math.min(current,Math.ceil(total/size)-1));
     const start=current*size;
     body.replaceChildren();
     for(const r of result.slice(start,start+size)){
       const tr=body.insertRow();
       headers.forEach((label,i)=>{
         const cell=tr.insertCell();cell.dataset.label=label;
         if(i===0)cell.innerHTML='<div class="record-index-name"><span class="record-index-icon">'+icon(!page?3:page==='clients'?1:page==='requests'?0:2)+'</span><strong>'+esc(r[i])+'</strong></div>';
         else if(label==='Status')cell.innerHTML='<span class="lb-tag '+(r[i]==='Active'?'live':'')+'">'+esc(r[i])+'</span>';
         else cell.textContent=r[i];
       });
       const cell=tr.insertCell();cell.dataset.label='Action';action(cell,r,items.indexOf(r),draw);
     }
     count.textContent=total+' '+(total===1?'record':'records');
     $('.record-index-footer span').textContent=total?'Showing '+(start+1)+'–'+Math.min(start+size,total)+' of '+total:'No matches. Try a different search or filter.';
     pager.querySelector('b').textContent=current+1;
     prev.disabled=current===0;next.disabled=start+size>=total;
   }
   search.oninput=()=>{current=0;draw()};
   pager.querySelector('select').onchange=e=>{size=Number(e.target.value);current=0;draw()};
   prev.onclick=()=>{current--;draw()};next.onclick=()=>{current++;draw()};
   $('.refresh').onclick=()=>location.reload();
   draw();
 }
 const all=['All',()=>true];
 const link=(cell,href)=>cell.innerHTML='<a class="record-index-link" href="'+esc(href)+'">View details →</a>';
 function dialog(title,content){
   const el=document.createElement('dialog');el.className='project-dialog';el.setAttribute('aria-label',title);
   el.innerHTML='<h2>'+esc(title)+'</h2>'+content;
   document.body.append(el);el.onclose=()=>el.remove();el.showModal();return el;
 }
 if(!page){
   heading('Projects','Find projects, review requests and manage client information.');
   cards();
   directory('Project directory',['Project name','Code','Status','Pending requests'],portfolio.projects,[['Active',r=>r[2]==='Active'],['My projects',r=>portfolio.my.some(m=>m[0]===r[1])],['Inactive',r=>r[2]==='Inactive']],'Search by project name or code',(cell,r)=>link(cell,url('record',r[1])));
   $('.lb-panel-heading p').textContent='14 of 18 active projects are available in this saved workspace.';
 }else if(page==='clients'){
   heading('Clients','Find client names, codes and company details.');
   directory('Client directory',['Client','Code','Company','Status'],portfolio.clients.map(([id,n,co])=>[n,id,co,'Active']),[all,['Active',r=>r[3]==='Active'],['Inactive',r=>r[3]==='Inactive']],'Search clients',(cell,r)=>link(cell,url('clients--record',r[1])));
 }else if(page==='clients--record'){
   const [id,name,company]=portfolio.clients.find(r=>r[0]===code)||portfolio.clients[0];
   heading(name,company,'clients');
   panel('Client profile','Active',info([['Code',id],['Display name',name],['Company name',company],...['Registration number','Contact name','Contact email','Contact phone','Address','Notes'].map(n=>[n,'—'])]));
 }else if(page==='requests'){
   heading('Project requests','Review submitted projects and their approval status.');
   const rows=portfolio.requests.map(([ref,by,intent,status,date,outcome])=>[intent.split(' Name ')[1].split(/ Client Project| Internal \//)[0],ref,by,status,date,outcome]);
   directory('Creation requests',['Project','Reference','Requested by','Status','Updated','Outcome'],rows,[['Submitted',()=>true],...rows.map(r=>[r[3],x=>x[3]===r[3]])],'Search requests',(cell,r,i)=>{
     cell.innerHTML='<button class="record-index-link">View details →</button>';
     cell.firstChild.onclick=()=>{
       const details=portfolio.requests[i][2].split(/(?=Project window|Proposed managers|Requested clients|Estimate Estimate|Phases Phases|Initial assignments|Uses allocation % each month )/);
       dialog(r[0],info([['Reference',r[1]],['Requested by',r[2]],['Status',r[3]],['Outcome',r[5]]])+details.map(s=>'<p>'+esc(s)+'</p>').join('')+'<form method="dialog"><button class="lb-primary">Close</button></form>');
     };
   });
 }else if(page.startsWith('work-types')){
   const key='omnee.workTypes.v1';
   let rows=portfolio.work.map(r=>r.slice(0,5));
   try{rows=JSON.parse(omneeWorkspace.local.getItem(key))||rows}catch{}
   heading('Work types','Manage project categories, prefixes and estimate requirements. Changes are saved in this browser.','', '<button class="mg-primary">+ Add work type</button>');
   function save(data){
     try{omneeWorkspace.local.setItem(key,JSON.stringify(data))}
     catch{alert('Could not save work types in this browser.');return}
     location.replace(url('work-types'));
   }
   function edit(i){
     const r=rows[i]||['','','Delivery','No','Active',''];
     const modal=dialog(i<0?'Add work type':'Edit work type','<form><label>Name<input name="title" required></label><label>Description<textarea name="notes"></textarea></label><label>Prefix<input name="prefix" required></label><label>Kind<select name="kind"><option>Delivery</option><option>Pipeline</option><option>Internal</option></select></label><label><input type="checkbox" name="estimate"> Requires estimate</label><footer><button type="button">Cancel</button><button class="lb-primary">Save changes</button></footer></form>');
     const form=modal.querySelector('form'),f=form.elements;
     f.title.value=r[0];f.notes.value=r[6]||'';f.prefix.value=r[1];f.kind.value=r[2];f.estimate.checked=r[3]==='Yes';
     form.querySelector('button').onclick=()=>modal.close();
     form.onsubmit=e=>{
       e.preventDefault();
       const next=rows.slice();
       next[i<0?rows.length:i]=[f.title.value.trim(),f.prefix.value.trim(),f.kind.value,f.estimate.checked?'Yes':'No',r[4],'',f.notes.value];
       save(next);
     };
   }
   $('.mg-primary').onclick=()=>edit(-1);
   directory('Work type directory',['Work type','Prefix','Kind','Estimate required','Status'],rows,[all,...['Active','Inactive'].map(s=>[s,r=>r[4]===s])],'Search work types',(cell,r,i)=>{
     cell.innerHTML='<button class="record-index-link">Edit</button> <button class="record-index-link">'+(r[4]==='Active'?'Deactivate':'Reactivate')+'</button>';
     cell.firstChild.onclick=()=>edit(i);
     cell.lastChild.onclick=()=>save(rows.map((x,j)=>j===i?[...x.slice(0,4),x[4]==='Active'?'Inactive':'Active',...x.slice(5)]:x));
   });
   if(page.endsWith('dialog'))edit(page.includes('add-dialog')?-1:0);
 }else{
   const row=portfolio.projects.find(r=>r[1]===code)||portfolio.projects[0];
   const [name,id,status,pending]=row, mine=portfolio.my.find(r=>r[0]===id);
   heading(name,id+' · '+status);
   const full=id==='PRJ-0002';
   if(full){
     const sections=['Project','Employees','Clients','Resource plan','Request'];
     const paths=['record','record--employees','record--clients','record--resource-plan','record--request'];
     root.insertAdjacentHTML('beforeend','<nav class="project-tabs" aria-label="Project sections">'+paths.map((path,i)=>'<a '+(path===page?'aria-current="page" ':'')+'href="'+esc(url(path,id))+'">'+sections[i]+'</a>').join('')+'</nav>');
   }
   if(full){const active=$('.project-tabs [aria-current]');if(active)active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.offsetLeft-24}
   if(!full||page==='record'){
     const fields=[['Project name',name],['Project code',id],['Lifecycle',status],['Pending requests',pending]];
     if(mine)fields.push(['My role',mine[3]],['Duration',mine[4]]);
     if(full)fields.push(['Work type','Client Project (PRJ)'],['Estimated window','01/10/2026 – 28/02/2027'],['Health','No health reported'],['Phases','No phases'],['Estimate','No estimate'],['Resource plan','No resource plan'],['Project history','No history recorded']);
     panel('Project details',full?'Team members can book time to this code.':'Available information in this saved workspace.',info(fields)+'<button class="record-index-link copy">Copy code</button>');
     $('.copy').onclick=async e=>{
       const b=e.currentTarget;
       try{await navigator.clipboard.writeText(id);b.textContent='Copied'}catch{prompt('Copy project code',id)}
     };
     if(full){
       panel('Approval policy','Originating request REQ-2026-0043',info([['Requested by','TPY · 28/09/2026'],['Project administrator','—'],['Approval','Wan Chyn Lee · 18/11/2026 @ 18:22'],['Timesheet','Inherit · Project manager'],['Claims','Inherit'],['Leave','Allow']]));
       const plan=portfolio.plan;
       panel('Project team','2 people · 214 planned man-days · 0 booked',table(plan[0],plan.slice(1,3)));
       panel('Resource loading','Monthly allocation and planned days',table(plan[4],plan.slice(5)));
     }
   }else if(page==='record--employees'){
     panel('Employees','Project roles and assignments','<div class="mc-search"><input type="search" aria-label="Search employees" placeholder="Search employees…"></div>'+table(['Employee','Position','Employment','Joined','Manager','Role & assignment'],portfolio.team)+'<p class="empty" hidden>No matching employees.</p>');
     $('.mc-search input').oninput=e=>{
       for(const tr of $('tbody').rows)tr.hidden=!tr.textContent.toLowerCase().includes(e.target.value.toLowerCase());
       $('.empty').hidden=!!$('tbody tr:not([hidden])');
     };
   }else if(page==='record--clients')panel('Clients','No clients assigned.','');
   else if(page==='record--request')panel('Submitted requests','No project requests yet.','');
   else panel('Resource plan','No resource plan yet.','<a class="record-index-link copy" href="'+url('record',id)+'">View project details →</a>');
 }
})();