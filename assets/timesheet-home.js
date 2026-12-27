(()=>{
  const personal=document.getElementById('personal-timesheets');
  const team=document.getElementById('team-timesheets');
  if(!personal||!team)return;

  const fullList = (document.getElementById('timesheet-list')?.dataset.fullList || new URLSearchParams(location.search).get('list'));
  for (const panel of [personal, team]) {
    panel.querySelector('.timesheet-view-more').hidden = panel.id === fullList + '-timesheets';
  }

  function showSection(){
    const showTeam=fullList ? fullList==='team' : location.hash==='#team-timesheets';
    personal.hidden=showTeam;
    team.hidden=!showTeam;
    const createButton=document.querySelector('[data-new-timesheet]');
    if(createButton)createButton.hidden=showTeam;
  }
  window.addEventListener('hashchange',()=>{
    showSection();
    if(location.hash==='#team-timesheets'||location.hash==='#personal-timesheets'){
      requestAnimationFrame(()=>document.querySelector(location.hash)?.scrollIntoView({block:'start'}));
    }
  });
  showSection();
  if(location.hash==='#team-timesheets')requestAnimationFrame(()=>team.scrollIntoView({block:'start'}));

  const search=document.getElementById('personal-timesheet-search');
  const rows=[...personal.querySelectorAll('tbody tr[data-status]')];
  const tabs=[...personal.querySelectorAll('[data-personal-status]')];
  const count=document.getElementById('personal-timesheet-showing');
  const empty=document.getElementById('personal-timesheet-empty');
  let selected='all';

  function filter(){
    const query=search.value.trim().toLowerCase();
    let visible=0;const exportRows=[];
    for(const row of rows){
      const matches=(selected==='all'||row.dataset.status===selected)&&
        (row.dataset.period.toLowerCase().includes(query)||row.dataset.status.toLowerCase().includes(query));
      if(matches)exportRows.push(Array.from(row.cells).slice(0,5).map(c=>c.textContent.trim()));
      row.hidden=!matches || (fullList !== 'personal' && visible >= 3);
      if(!row.hidden)visible++;
    }
    window.staffExcel?.update(personal.querySelector('.mg-panel-heading'),'Personal timesheets',['Period','Hours','Progress','Projects','Status'],exportRows);
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.personalStatus===selected));
    count.textContent=`Showing ${visible} of ${rows.length} saved timesheets`;
    empty.hidden=visible!==0;
  }

  for(const tab of tabs)tab.addEventListener('click',()=>{selected=tab.dataset.personalStatus;filter();});
  search.addEventListener('input',filter);
  filter();
})();
