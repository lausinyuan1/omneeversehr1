(()=>{
  const storageKey='omnee-team-timesheet-decisions-v1';
  const dialog=document.getElementById('team-timesheet-dialog');
  if(!dialog)return;
  const $=id=>document.getElementById(id);
  let decisions={};
  try{decisions=JSON.parse(omneeWorkspace.session.getItem(storageKey)||'{}')||{};}catch{}
  let current=null;
  let refresh=null;

  const id=row=>`${row[0]}|${row[1]}`;
  const save=()=>{try{omneeWorkspace.session.setItem(storageKey,JSON.stringify(decisions));}catch{}};
  const status=row=>decisions[id(row)]?.status||row[4]||row[3];

  function open(row,onDecision){
    current=row;
    refresh=onDecision;
    $('team-timesheet-dialog-title').textContent=(status(row)==='Pending review'?'Review ':'View ')+row[0]+'\u2019s timesheet';
    $('team-timesheet-employee').textContent=row[0];
    $('team-timesheet-projects').textContent=row[1];
    $('team-timesheet-hours').textContent=row[2]+' h';
    $('team-timesheet-status').textContent=status(row);
    const previousReason=decisions[id(row)]?.reason;
    $('team-timesheet-existing-reason').textContent=previousReason?'Rejection reason: '+previousReason:'';
    $('team-timesheet-existing-reason').hidden=!previousReason;
    $('team-timesheet-reason-wrap').hidden=true;
    $('team-timesheet-error').hidden=true;
    $('team-timesheet-reason').value='';
    $('team-timesheet-reject').textContent='Reject';
    $('team-timesheet-approve').hidden=false;
    $('team-timesheet-reject').hidden=false;
    $('team-timesheet-undo').hidden=!decisions[id(row)];
    dialog.showModal();
  }

  function decide(next,reason=''){
    if(!current)return;
    decisions[id(current)]={status:next,reason};
    save();
    if(dialog.open)dialog.close();
    refresh?.();
  }

  function approve(row,onDecision){
    current=row;
    refresh=onDecision;
    decide('Approved');
  }

  function reject(row,onDecision){
    open(row,onDecision);
    $('team-timesheet-reject').click();
  }

  $('team-timesheet-close').onclick=()=>dialog.close();
  $('team-timesheet-approve').onclick=()=>decide('Approved');
  $('team-timesheet-reject').onclick=()=>{
    const wrap=$('team-timesheet-reason-wrap');
    if(wrap.hidden){
      wrap.hidden=false;
      $('team-timesheet-reject').textContent='Confirm rejection';
      $('team-timesheet-reason').focus();
      return;
    }
    const reason=$('team-timesheet-reason').value.trim();
    if(!reason){$('team-timesheet-error').hidden=false;$('team-timesheet-reason').focus();return;}
    decide('Rejected',reason);
  };
  $('team-timesheet-undo').onclick=()=>{
    if(!current)return;
    delete decisions[id(current)];
    save();
    dialog.close();
    refresh?.();
  };

  window.teamTimesheetReview={status,open,approve,reject};
})();
