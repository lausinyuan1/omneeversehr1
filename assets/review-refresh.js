(() => {
 const page=document.querySelector('._page_1jcew_1'); if(!page)return;
 const title=page.querySelector('h1');if(title)title.textContent='My approvals';
 const categories={'All':'my-actions.html','Leaves':'my-actions--leaves.html','Claims':'my-actions--claims.html','Timesheets':'my-actions--timesheets.html','Leave Credits':'my-actions--leave-credits.html','Project requests':'my-actions--project-requests.html','Appraisals':'my-actions--appraisals.html'};
 page.querySelectorAll('[role=tab]').forEach(tab=>{const label=tab.textContent.trim();const key=Object.keys(categories).find(k=>label.startsWith(k));if(key)tab.addEventListener('click',()=>location.href=categories[key]);});
 page.querySelectorAll('._rowTitle_1jcew_543').forEach(el=>{el.title=el.textContent;el.textContent=el.textContent.replace('Jane Nov 2026 claims (new report testing) - ','November claims · ');});
 const detail=page.querySelector('._detailCard_1jcew_901');if(!detail)return;
 const selected=page.querySelector('._selectedRow_1jcew_448');
 const name=selected?.querySelector('._rowTitle_1jcew_543')?.textContent||'Request details';
 const meta=selected?.querySelector('._rowMeta_1jcew_567')?.textContent||'Review the saved application details';
 const banner=document.createElement('div');banner.className='review-intro';
 const identity=document.createElement('div');const label=document.createElement('small');label.textContent='APPROVAL WORKSPACE';const heading=document.createElement('h2');heading.textContent=name;const sub=document.createElement('p');sub.textContent=meta.replace('�','·');identity.append(label,heading,sub);
 const back=document.createElement('a');const active=page.querySelector('[role=tab][aria-selected=true]')?.textContent.trim()||'All';back.href=categories[Object.keys(categories).find(k=>active.startsWith(k))]||'my-actions.html';back.textContent='← Request inbox';banner.append(identity,back);detail.prepend(banner);
 const listTitle=page.querySelector('._listHeader_1jcew_131 h2');if(listTitle)listTitle.textContent='Requests';
})();
