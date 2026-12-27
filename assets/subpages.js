(() => {
 const main=document.querySelector('.subpage-main');if(!main)return;
 const status=document.createElement('p');status.className='sub-form-status';status.setAttribute('role','status');status.hidden=true;main.append(status);
 const inform=text=>{status.textContent=text;status.hidden=false;status.scrollIntoView({block:'nearest',behavior:'smooth'});};
 for(const button of main.querySelectorAll('.mantine-Accordion-control')){
  const panel=document.getElementById(button.getAttribute('aria-controls'));if(!panel)continue;
  panel.hidden=button.getAttribute('aria-expanded')==='false';
  button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));button.toggleAttribute('data-active',!panel.hidden);panel.style.height='auto';panel.style.display=panel.hidden?'none':'block';});
 }
 const form=main.querySelector('form');
 if(form){
  const toolbar=document.createElement('nav');toolbar.className='sub-form-toolbar';toolbar.setAttribute('aria-label','Form sections');
  for(const [i,item] of [...form.querySelectorAll('.mantine-Accordion-item')].entries()){item.id='form-section-'+i;const label=item.querySelector('.mantine-Accordion-label');if(!label)continue;const a=document.createElement('a');a.href='#'+item.id;a.textContent=label.textContent.trim();a.onclick=()=>{const b=item.querySelector('.mantine-Accordion-control');if(b?.getAttribute('aria-expanded')==='false')b.click();};toolbar.append(a);}
  if(toolbar.children.length)form.before(toolbar);
  form.addEventListener('submit',e=>{e.preventDefault();for(const b of form.querySelectorAll('.mantine-Accordion-control[aria-expanded=false]'))b.click();if(!form.reportValidity())return;inform('Your form is ready for review. This saved preview cannot create or update live records.');});
 }
 for(const input of main.querySelectorAll('input')){
  const label=main.querySelector('label[for="'+CSS.escape(input.id)+'"]')?.textContent||'';
  if(/date/i.test(label)&&!input.value&&!input.disabled){input.type='date';input.removeAttribute('readonly');input.removeAttribute('role');}
  if(/email/i.test(label)&&!input.readOnly)input.type='email';
 }
 for(const tabs of main.querySelectorAll('[role=tablist]')){
  for(const tab of tabs.querySelectorAll('[role=tab]')){tab.addEventListener('click',()=>{const target=document.getElementById(tab.getAttribute('aria-controls'));if(!target){inform('This tab has no additional content in the saved page. Use the section navigation to browse the available records.');return;}for(const other of tabs.querySelectorAll('[role=tab]')){const active=other===tab;other.setAttribute('aria-selected',String(active));other.toggleAttribute('data-active',active);other.tabIndex=active?0:-1;const p=document.getElementById(other.getAttribute('aria-controls'));if(p){p.hidden=!active;p.style.display=active?'':'none';}}});}
 }
 const table=main.querySelector('table');
 if(table&&main.id!=='timesheet-settings'&&!table.classList.contains('mantine-Month-month')&&table.querySelector('tbody tr')){
  const wrap=document.createElement('label');wrap.className='sub-search';const existing=main.querySelector('input[placeholder*="name" i],input[placeholder*="search" i],input[type="search"]');const input=existing||document.createElement('input');input.type='search';input.placeholder='Search the records on this page…';input.setAttribute('aria-label','Search saved records');const count=document.createElement('span');count.setAttribute('role','status');if(existing){wrap.append(count);}else{wrap.append(input,count);}table.closest('.sub-table-scroll').before(wrap);const rows=[...table.querySelectorAll('tbody tr')];function filter(){let n=0;for(const r of rows){r.hidden=!r.textContent.toLowerCase().includes(input.value.toLowerCase());if(!r.hidden)n++;}count.textContent=n+' of '+rows.length+' saved rows';}input.addEventListener('input',filter);filter();
 }
 for(const button of main.querySelectorAll('button')){
  if(button.closest('.mantine-Accordion-control,[role=tablist]')||button.type==='submit')continue;
  const text=button.textContent.trim();
  if(/^(Save|Save changes|Add employee|Submit|Cancel claim|Alter claim|Approve|Reject)$/i.test(text))button.addEventListener('click',e=>{e.preventDefault();inform('This is a saved preview. No changes have been submitted to the live HR system.');});
 }
})();
