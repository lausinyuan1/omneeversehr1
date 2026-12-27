(()=>{
 const link=document.createElement('link');
 link.rel='stylesheet';
 link.href='assets/appearance.css';
 document.head.append(link);
})();
(()=>{
 const root=document.documentElement;
 const key='omnee.appearance';
 const read=()=>{try{return localStorage.getItem(key)==='dark'?'dark':'light'}catch{return 'light'}};
 function apply(value){
   root.dataset.appearance=value;
   document.querySelectorAll('.appearance-choice button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===value)));
 }
 apply(read());
 window.addEventListener('storage',e=>{if(!e.key||e.key===key)apply(read())});
 window.addEventListener('pageshow',e=>{if(e.persisted)apply(read())});
 document.addEventListener('DOMContentLoaded',()=>{
   const host=document.querySelector('.topbar-right');
   if(!host)return;
   const picker=document.createElement('div');
   picker.className='appearance-choice';
   picker.setAttribute('role','group');
   picker.setAttribute('aria-label','Theme');
   for(const [name,icon] of [['Light','<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'],['Dark','<path d="M21 13A9 9 0 0 1 11 3a7 7 0 0 0 10 10Z"/>']]){
     const button=document.createElement('button');
     button.type='button';
     button.value=name.toLowerCase();
     button.title=name+' theme';
     button.setAttribute('aria-label',button.title);
     button.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">'+icon+'</svg><span>'+name+'</span>';
     button.onclick=()=>{
       apply(button.value);
       try{localStorage.setItem(key,button.value)}catch{}
     };
     picker.append(button);
   }
   host.insertBefore(picker,host.querySelector('.top-avatar'));
   apply(root.dataset.appearance);
 });
})();

(()=>{
 function signedOut(){
  try{return sessionStorage.getItem('omnee.signedOut')==='1'}catch{return false}
 }
 if(signedOut()){location.replace('signed-out.html');return}
 const companies=[
  {id:'omneeverse',name:'Omneeverse'},
  {id:'advisor',name:'Advisor Consulting'},
  {id:'meridian',name:'Meridian Studio'},
  {id:'harbour',name:'Harbour Logistics'}
 ];
 const key='omnee.activeWorkspace.v1';
 function selected(){
  try{return companies.find(c=>c.id===sessionStorage.getItem(key))||companies[0]}
  catch{return companies[0]}
 }
 const current=selected();
 const prefix=current.id==='advisor'?'':'omnee.'+current.id+'.';
 function scoped(area){
  return {
   getItem:k=>window[area].getItem(prefix+k),
   setItem:(k,v)=>window[area].setItem(prefix+k,v),
   removeItem:k=>window[area].removeItem(prefix+k)
  };
 }
 window.omneeWorkspace={...current,prefix,local:scoped('localStorage'),session:scoped('sessionStorage')};
 window.addEventListener('pageshow',e=>{
  if(signedOut())location.replace('signed-out.html');
  else if(e.persisted&&selected()!==current)location.reload();
 });
 document.addEventListener('DOMContentLoaded',()=>{
  const host=document.querySelector('.clean-sidebar .company-name');
  if(!host)return;
  const brand=document.querySelector('.clean-sidebar .clean-brand');
  if(brand){
   const logo=new Image();
   logo.src='assets/'+current.id+'-logo.'+(current.id==='omneeverse'?'png':'svg');
   logo.alt=current.name;
   logo.style.cssText='display:block;width:168px;max-width:100%;height:auto';
   brand.replaceChildren(logo);
   brand.setAttribute('aria-label',current.name+' dashboard');
  }
  if(prefix){
   const rename=text=>text.replaceAll('Advisor Consulting',current.name);
   const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
   while(walker.nextNode()){
    const n=walker.currentNode;
    if(!n.parentElement.closest('script,style,textarea')&&n.data.includes('Advisor Consulting'))n.data=rename(n.data);
   }
   for(const attr of ['title','aria-label','alt','value']){
    for(const node of document.querySelectorAll('['+attr+'*="Advisor Consulting"]'))node.setAttribute(attr,rename(node.getAttribute(attr)));
   }
   document.title=rename(document.title);
  }
  host.classList.add('companyPicker');
  host.innerHTML='<button type="button" class="companyTrigger" aria-expanded="false" aria-controls="companyMenu"><span></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div id="companyMenu" popover="auto" role="group" aria-label="Switch company"><h2>Switch company</h2></div>';
  const trigger=host.querySelector('button'),menu=host.querySelector('#companyMenu');
  trigger.setAttribute('aria-label','Switch company, current company '+current.name);
  const caption=document.createElement('small');
  caption.textContent='People & workplace';
  trigger.firstChild.append(current.name,caption);
  for(const company of companies){
   const b=document.createElement('button');
   b.type='button';b.textContent=company.name;
   if(current===company){
    b.setAttribute('aria-current','true');
    const tick=document.createElement('span');tick.textContent='✓';b.append(tick);
   }
   b.onclick=()=>{
    if(company===current){menu.hidePopover();trigger.focus();return}
    try{sessionStorage.setItem(key,company.id)}
    catch{menu.querySelector('h2').textContent='Enable browser storage to switch companies.';return}
    location.reload();
   };
   menu.append(b);
  }
  const tip=document.createElement('small');
  tip.textContent='Demo companies · Saved changes stay with each company.';
  menu.append(tip);
  function place(){
   const rect=trigger.getBoundingClientRect();
   menu.style.left=Math.max(12,Math.min(rect.left,innerWidth-menu.offsetWidth-12))+'px';
   const above=innerHeight-rect.bottom<215&&rect.top>innerHeight-rect.bottom;
   menu.style.maxHeight=Math.max(80,(above?rect.top:innerHeight-rect.bottom)-18)+'px';
   menu.style.top=(above?rect.top-6-menu.offsetHeight:rect.bottom+6)+'px';
  }
  trigger.popoverTargetElement=menu;
  menu.addEventListener('beforetoggle',e=>{
   trigger.setAttribute('aria-expanded',e.newState==='open');
   if(e.newState==='open')requestAnimationFrame(place);
  });
  menu.addEventListener('keydown',e=>{
   if(!['ArrowUp','ArrowDown'].includes(e.key))return;
   e.preventDefault();
   const choices=[...menu.querySelectorAll('button')];
   choices[(choices.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length].focus();
  });
  for(const event of ['scroll','resize'])window.addEventListener(event,()=>{
   if(menu.matches(':popover-open'))place();
  },true);
 });
})();
