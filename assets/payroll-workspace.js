(()=>{
 const $=s=>document.querySelector(s);
 const file=location.pathname.split('/').pop();
 if($('.payroll-home')){
   const tabs=[...$('#payViews').children];
   function switchView(monthly){
     tabs.forEach((b,i)=>b.setAttribute('aria-pressed',monthly===(i===1)));
     $('#payList').hidden=monthly;
     $('#payMonths').hidden=!monthly;
   }
   tabs.forEach((b,i)=>b.onclick=()=>switchView(i===1));
   $('#runPayroll').onclick=()=>$('#payPreview').showModal();
   const row=$('#payList tbody tr');
   [...row.cells].forEach((td,i)=>td.dataset.label=$('#payList thead tr').cells[i].textContent);
   const searchText=row.innerText.toLowerCase();
   $('#payQuery').oninput=e=>{
     row.hidden=!searchText.includes(e.target.value.trim().toLowerCase());
     $('#payList .record-index-footer').textContent=row.hidden?'No matching pay runs.':'Showing 1 of 1 pay runs';
   };
   return;
 }
 const stack=$('main .ws-content-width').firstElementChild;
 $('main').id='payWorkspace';
 stack.classList.add('pay-stack');
 const parts=[...stack.children];
 const back=document.createElement('a');
 back.href='organization--settings--payroll--runs.html';
 back.className='pay-return';
 back.textContent='← Back to pay runs';
 stack.before(back);
 const isItems=file.includes('pay-items'),isRun=file.includes('pay-runs');
 const intro=parts[0];
 intro.classList.add('pay-header');
 if(isRun){
   for(const a of intro.querySelectorAll('a'))if(a.textContent.includes('Back to pay runs'))a.remove();
   parts[1].remove();
   parts[6].id='paySlips';
   parts[6].querySelector('h3')?.insertAdjacentHTML('afterend','<input class="pay-find" type="search" placeholder="Search payslips by employee or error…" aria-label="Search payslips">');
 }else if(isItems){
   const headerButtons=intro.querySelectorAll('button');
   for(const button of headerButtons){
     const slug=button.textContent.trim()==='New pay item'?'new-pay-item':'add-mapping';
     button.onclick=()=>location.href='organization--pay-items--'+slug+'-dialog.html';
   }
   const panel=document.createElement('section');
   panel.className='pay-surface';
   stack.append(panel);panel.append(...parts.slice(1,5));
   const mapping=document.createElement('section');
   mapping.className='pay-surface';stack.append(mapping);mapping.append(...parts.slice(5));
   const filters=document.createElement('nav');
   filters.className='pay-filters';filters.setAttribute('aria-label','Pay item type');
   const routes=['','addition','wage-correction','deduction','benefit-in-kind','employer-contribution','memo','tax-relief'];
   const controls=panel.querySelector('.mantine-SegmentedControl-root');
   const selected=routes.findIndex(slug=>slug&&file.endsWith('--'+slug+'.html'));
   const memo=location.hash==='#memo';
   ['All','Addition','Wage correction','Deduction','Benefit in kind','Employer contribution','Memo','Tax relief'].forEach((label,i)=>{
     const a=document.createElement('a');
     a.textContent=label;
     a.href='organization--pay-items'+(i&&i!==6?'--'+routes[i]:'')+'.html'+(i===6?'#memo':'');
     if(i===(memo?6:Math.max(0,selected)))a.setAttribute('aria-current','page');
     filters.append(a);
   });
   controls?.remove();
   parts[1].replaceWith(filters);
   filters.scrollLeft=filters.querySelector('[aria-current]').offsetLeft-filters.offsetLeft-16;
   filters.insertAdjacentHTML('afterend','<input class="pay-find" type="search" aria-label="Search pay items" placeholder="Search by name or code…">');
   window.addEventListener('hashchange',()=>location.reload());
   if(file.includes('dialog')){
     for(const b of document.querySelectorAll('[role=dialog] button'))if(b.textContent.trim()==='Cancel'||b.getAttribute('aria-label')==='Close')b.onclick=()=>location.href='organization--pay-items.html';
   }
 }else{
   parts[1].classList.add('pay-surface');
 }
 for(const table of stack.querySelectorAll('table')){
   const labels=Array.from(table.querySelectorAll('thead th'),h=>h.textContent.trim());
   for(const row of table.querySelectorAll('tbody tr')){
     [...row.cells].forEach((cell,i)=>cell.dataset.field=labels[i]||'');
   }
 }
 const input=$('.pay-find');
 if(input){
   const table=$(isItems?'.pay-surface table':'#paySlips table');
   const rows=[...table.querySelectorAll('tbody tr')];
   const status=document.createElement('small');
   status.className='pay-count';status.setAttribute('role','status');
   input.after(status);
   if(isItems){const original=[...parts[3].querySelectorAll('p,span')].find(el=>/^\d+ pay items?$/.test(el.textContent.trim()));if(original)original.hidden=true;}
   input.oninput=()=>{
     let count=0;
     for(const row of rows){
       row.hidden=(location.hash==='#memo'&&row.cells[2]?.textContent.trim()!=='Memo')||!row.textContent.toLowerCase().includes(input.value.toLowerCase().trim());
       if(!row.hidden)count++;
     }
     status.textContent=count?'Showing '+count+' '+(isItems?'pay items':'of 16 payslips in this saved view'):'No matches';
   };
   input.oninput();
 }
})();