(()=>{
 const prefix='omnee-leave-review:';
 const read=key=>{try{return JSON.parse(sessionStorage.getItem(prefix+key)||'null')}catch{return null}};
 function undo(key){if(!read(key))return null;sessionStorage.removeItem(prefix+key);return {status:'Submitted',comment:''};}
 function accept(key){if(read(key))return null;const result={status:'Accepted',comment:''};sessionStorage.setItem(prefix+key,JSON.stringify(result));return result;}
 function confirmUndo(key,onChange){
  const saved=read(key);if(!saved)return;
  const dialog=document.createElement('dialog');dialog.className='leave-review-dialog leave-undo-dialog';dialog.setAttribute('aria-labelledby','leave-undo-title');
  const header=document.createElement('div');header.className='leave-undo-header';
  const icon=document.createElement('span');icon.className='leave-undo-icon';icon.setAttribute('aria-hidden','true');icon.textContent='↶';
  const heading=document.createElement('div');const title=document.createElement('h2');title.id='leave-undo-title';title.textContent='Undo leave decision?';
  const message=document.createElement('p');message.textContent='This will reopen the request for review.';heading.append(title,message);header.append(icon,heading);
  const body=document.createElement('div');body.className='leave-undo-body';
  const transition=document.createElement('div');transition.className='leave-undo-transition';
  const current=document.createElement('span');current.textContent=saved.status;
  const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='→';
  const next=document.createElement('strong');next.textContent='Pending review';transition.append(current,arrow,next);
  const note=document.createElement('p');note.textContent='You can review the application and make a new decision afterward.';body.append(transition,note);
  const actions=document.createElement('div');actions.className='leave-undo-actions';
  const cancel=document.createElement('button');cancel.type='button';cancel.className='leave-undo-cancel';cancel.textContent='Cancel';cancel.onclick=()=>dialog.close();
  const confirm=document.createElement('button');confirm.type='button';confirm.className='leave-undo-confirm';confirm.textContent='Undo decision';confirm.onclick=()=>{const result=undo(key);dialog.close();if(result)onChange?.(result);};
  actions.append(cancel,confirm);dialog.append(header,body,actions);document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();cancel.focus({preventScroll:true});
 }
 function mount(host,key,onChange){
  const saved=read(key);host.classList.add('leave-review-actions');host.replaceChildren();
  const label=document.createElement('label'),input=document.createElement('textarea');input.id='leave-comment-'+Math.random().toString(36).slice(2);label.htmlFor=input.id;label.textContent='Review comment (required to reject)';input.rows=2;input.placeholder='Add your review comment…';input.value=saved?.comment||'';input.readOnly=!!saved;
  const status=document.createElement('p');status.setAttribute('role','status');status.textContent=saved?`Preview: ${saved.status}. ${saved.comment}`:'Saved preview · Decisions are not sent to the live system.';
  const actions=document.createElement('div');
  if(document.body.dataset.teamLeaveKey&&host.closest('.leave-detail-layout')){
   const cancel=document.createElement('button');
   cancel.type='button';cancel.textContent='Cancel';cancel.className='leave-cancel';
   cancel.onclick=()=>{
    if(new URLSearchParams(location.search).get('return')==='all'){
     location.assign('organization--leave-applications--all.html?scope=team#leave-all-panel');
     return;
    }
    try{sessionStorage.setItem('leave-return-to-team-list','1');}catch{}
    location.assign('organization--leave-applications--team-schedule.html?view=list#team-leave-schedule');
   };
   actions.append(cancel);
  }
  for(const [text,value] of [['Reject','Rejected'],['Accept','Accepted']]){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=value==='Accepted'?'leave-accept':'leave-reject';b.disabled=!!saved;b.onclick=()=>{if(value==='Rejected'&&!input.value.trim()){status.textContent='Please add a comment explaining the rejection.';input.focus();return;}const result={status:value,comment:input.value.trim()};try{sessionStorage.setItem(prefix+key,JSON.stringify(result));}catch{status.textContent='Unable to save this decision. Please try again.';return;}mount(host,key,onChange);onChange?.(result);};actions.append(b);}
  if(saved){const cancel=actions.querySelector('.leave-cancel');actions.replaceChildren();if(cancel)actions.append(cancel);const button=document.createElement('button');button.type='button';button.textContent='Undo decision';button.onclick=()=>confirmUndo(key,result=>{mount(host,key,onChange);onChange?.(result);});actions.append(button);}
  host.append(label,input,status,actions);
 }
 function review(key,onChange,action){
  const dialog=document.createElement('dialog');dialog.className='leave-review-dialog leave-decision-dialog';dialog.setAttribute('aria-labelledby','leave-decision-title');
  const header=document.createElement('div');header.className='leave-undo-header';
  const icon=document.createElement('span');icon.className='leave-undo-icon';icon.setAttribute('aria-hidden','true');icon.textContent='✎';
  const heading=document.createElement('div');const title=document.createElement('h2');title.id='leave-decision-title';title.textContent=(action||'Review')+' leave request';
  const description=document.createElement('p');description.textContent=action==='Reject'?'Add a review comment explaining the rejection.':'Review this leave request and add a comment.';
  heading.append(title,description);header.append(icon,heading);
  const host=document.createElement('div');dialog.append(header,host);document.body.append(dialog);
  mount(host,key,result=>{dialog.close();onChange?.(result);});
  if(action==='Reject')host.querySelector('.leave-accept')?.remove();
  const cancel=document.createElement('button');cancel.type='button';cancel.className='leave-undo-cancel';cancel.textContent='Cancel';cancel.onclick=()=>dialog.close();
  host.querySelector(':scope > div').prepend(cancel);
  dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();host.querySelector('textarea')?.focus({preventScroll:true});
 }
 window.teamLeaveReview={mount,read,review,undo,accept,confirmUndo};
 // Remember the actual entry page, including its current list/calendar state in history.
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');if(!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||link.target==='_blank')return;
  const target=new URL(link.href,location.href);
  if(!/organization--leave-applications--type--[^/]+\.html$/.test(target.pathname))return;
  try{sessionStorage.setItem('leave-review-return:'+target.pathname,JSON.stringify({url:location.href,historyLength:history.length}));}catch{}
 });
 function returnDestination(){
  try{const saved=JSON.parse(sessionStorage.getItem('leave-review-return:'+location.pathname)||'null');if(saved){const url=new URL(saved.url);const here=new URL(location.href);if(url.protocol===here.protocol&&url.host===here.host&&url.pathname.substring(0,url.pathname.lastIndexOf('/'))===here.pathname.substring(0,here.pathname.lastIndexOf('/'))&&url.pathname!==here.pathname)return saved;}}catch{}
  if(document.referrer){try{const url=new URL(document.referrer),here=new URL(location.href);if(url.origin===here.origin&&url.pathname!==here.pathname&&/\.html$/.test(url.pathname))return {url:url.href,historyLength:history.length-1};}catch{}}
  return null;
 }
 const ownBack=document.querySelector('main .sub-context a');
 if(ownBack&&!document.body.dataset.teamLeaveKey&&document.querySelector('.leave-application-hero')){
  const params=new URLSearchParams(location.search),view=params.get('view');
  const source=returnDestination();
  ownBack.href=params.get('return')==='all'
   ? 'organization--leave-applications--all.html?scope=personal#leave-all-panel'
   : view==='list'||view==='calendar'?'organization--leave-applications--schedule.html?view='+view+'#personal-leave-schedule':source?.url||'organization--leave-applications--schedule.html?view=list#personal-leave-schedule';
  ownBack.addEventListener('click',()=>{if(ownBack.href.includes('organization--leave-applications--schedule.html'))try{sessionStorage.setItem('leave-return-to-list','1');}catch{}});
 }
 const key=document.body.dataset.teamLeaveKey;if(key){const main=document.querySelector('main'),back=main.querySelector('.sub-context a');if(back){const source=returnDestination();back.href=source?.url||('organization--leave-applications--team-schedule.html?view='+(new URLSearchParams(location.search).get('view')==='list'?'list':'calendar')+'#team-leave-schedule');back.textContent=source?(source.url.includes('review-requests')?'← Back to review requests':source.url.includes('my-actions')?'← Back to my approvals':source.url.includes('team-schedule')?'← Back to my team leave':'← Back'):'← Back to my team leave';back.addEventListener('click',()=>{if(back.href.includes('organization--leave-applications--team-schedule.html'))try{sessionStorage.setItem('leave-return-to-team-list','1');}catch{}});if(source)back.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey)return;if(history.length===source.historyLength+1){event.preventDefault();history.back();}});}const host=document.createElement('section');(main.querySelector('.leave-detail-layout')||main).append(host);mount(host,key,result=>{if(!result||!['Accepted','Rejected'].includes(result.status))return;if(new URLSearchParams(location.search).get('return')==='all'){location.assign('organization--leave-applications--all.html?scope=team#leave-all-panel');return;}try{sessionStorage.setItem('leave-return-to-team-list','1');}catch{}location.assign('organization--leave-applications--team-schedule.html?view=list#team-leave-schedule');});}
})();
