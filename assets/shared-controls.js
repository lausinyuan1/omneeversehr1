(() => {
 const controls=new Map();let opened=null,serial=0;
 const close=(restore=false)=>{if(!opened)return;const c=opened;opened=null;c.menu.hidden=true;c.trigger.setAttribute('aria-expanded','false');if(restore)c.trigger.focus();};
 function sync(c){c.trigger.disabled=c.select.disabled;c.value.textContent=c.select.selectedOptions[0]?.textContent||c.select.getAttribute('aria-label')||'Select an option';c.trigger.setAttribute('aria-required',String(c.select.required));}
 function enhance(select){
  if(controls.has(select)||select.hidden||select.multiple||select.size>1)return;
  const trigger=document.createElement('button'),value=document.createElement('span'),menu=document.createElement('div');
  const id='ws-select-'+(++serial);trigger.type='button';trigger.className='ws-select-trigger';trigger.id=id;trigger.append(value);trigger.insertAdjacentHTML('beforeend','<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>');
  const label=select.labels?.[0];const labelCopy=label?.cloneNode(true);labelCopy?.querySelectorAll('select,input,button').forEach(e=>e.remove());const labelText=select.getAttribute('aria-label')||labelCopy?.textContent.trim()||select.name||'Select an option';
  trigger.setAttribute('aria-label',labelText);trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',id+'-menu');
  menu.id=id+'-menu';menu.className='ws-select-menu';menu.setAttribute('role','listbox');menu.setAttribute('aria-label',labelText);menu.hidden=true;
  select.after(trigger);(select.closest('dialog')||document.body).append(menu);select.classList.add('ws-native-select');select.tabIndex=-1;
  const c={select,trigger,value,menu};controls.set(select,c);sync(c);
  const open=()=>{
   if(select.disabled)return;close();sync(c);menu.replaceChildren();
   Array.from(select.options).forEach((option,index)=>{if(option.hidden)return;const b=document.createElement('button');b.type='button';b.className='ws-select-option';b.setAttribute('role','option');b.setAttribute('aria-selected',String(index===select.selectedIndex));b.disabled=option.disabled||option.parentElement.disabled;b.tabIndex=-1;const text=document.createElement('span'),check=document.createElement('span');text.textContent=option.textContent;check.textContent=index===select.selectedIndex?'✓':'';check.setAttribute('aria-hidden','true');b.append(text,check);b.onclick=()=>{select.selectedIndex=index;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));sync(c);close(true);};menu.append(b);});
   menu.hidden=false;trigger.setAttribute('aria-expanded','true');opened=c;
   const r=trigger.getBoundingClientRect(),width=Math.min(Math.max(r.width,220),420,innerWidth-24);menu.style.width=width+'px';menu.style.left=Math.max(12,Math.min(r.left,innerWidth-width-12))+'px';const below=innerHeight-r.bottom-12,above=r.top-12;menu.style.maxHeight=Math.min(320,Math.max(below,above))+'px';const h=menu.getBoundingClientRect().height;menu.style.top=(below>=h?r.bottom+6:Math.max(12,Math.min(r.top-h-6,innerHeight-h-12)))+'px';
   (menu.querySelector('[aria-selected=true]:not(:disabled)')||menu.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
  };
  trigger.onclick=()=>opened===c?close():open();trigger.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open();}};
  menu.onkeydown=e=>{const bs=[...menu.querySelectorAll('button:not(:disabled)')],i=bs.indexOf(document.activeElement);if(e.key==='Enter'||e.key===' '){e.preventDefault();bs[i]?.click();}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();bs[e.key==='Home'?0:e.key==='End'?bs.length-1:(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length]?.focus();}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);}else if(e.key==='Tab'){close(true);}else if(e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey){e.preventDefault();bs.slice(i+1).concat(bs.slice(0,i+1)).find(b=>b.textContent.toLowerCase().startsWith(e.key.toLowerCase()))?.focus();}};
  select.addEventListener('change',()=>sync(c));select.addEventListener('focus',()=>trigger.focus());const error=document.createElement('span');error.id=id+'-error';error.className='ws-control-error';error.hidden=true;trigger.after(error);select.addEventListener('invalid',e=>{e.preventDefault();trigger.setAttribute('aria-invalid','true');trigger.setAttribute('aria-describedby',error.id);error.textContent=select.validationMessage;error.hidden=false;trigger.focus();});select.addEventListener('change',()=>{if(select.validity.valid){trigger.removeAttribute('aria-invalid');trigger.removeAttribute('aria-describedby');error.hidden=true;}});
  new MutationObserver(()=>sync(c)).observe(select,{attributes:true,childList:true,subtree:true});
 }
 const scan=()=>document.querySelectorAll('select').forEach(enhance);
 scan();new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('select')||n.querySelector?.('select')))))scan();}).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('pointerdown',e=>{if(opened&&!opened.menu.contains(e.target)&&!opened.trigger.contains(e.target))close();});
 document.addEventListener('scroll',e=>{if(opened&&!opened.menu.contains(e.target))close();},true);window.addEventListener('resize',()=>close());
 document.addEventListener('reset',()=>setTimeout(()=>controls.forEach(sync),0),true);
 document.addEventListener('click',()=>queueMicrotask(()=>controls.forEach(sync)));
 document.addEventListener('toggle',()=>controls.forEach(sync),true);
 document.addEventListener('close',()=>close(),true);
})();
