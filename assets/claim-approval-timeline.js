/* Routes accept ordered management levels with name, role and currentStep (1-based).
   Saved exports without a single report route must not invent an approval chain. */
(() => {
  function render(host, route) {
    host.replaceChildren();
    const levels = Array.isArray(route.levels) ? route.levels : [];
    const labels = ['First approval', 'Second approval', 'Third approval'];
    const steps = route.draft
      ? [{label: 'Draft', detail: 'Not submitted', state: 'current'}, {label: 'Submitted', detail: 'After submission', state: 'pending'}]
      : [{label: 'Submitted', detail: 'Request received', state: 'done'}];
    if (route.draft) {
      steps.push({label: 'First approval', detail: 'After submission', state: 'pending'});
    } else if (route.unresolved || !levels.length) {
      steps.push({label: 'Approval route', detail: 'Awaiting route confirmation', state: 'current'});
    } else {
      levels.forEach((level, index) => {
        const state = route.completed || index + 1 < route.currentStep ? 'done' : index + 1 === route.currentStep ? 'current' : 'pending';
        steps.push({label: labels[index] || `Approval ${index + 1}`, detail: [level.name, level.role].filter(Boolean).join(' · ') || 'Approver not recorded', state});
      });
    }
    steps.push({label: 'Completed', detail: route.completed ? 'All approvals complete' : 'After all approvals', state: route.completed ? 'done' : 'pending'});
    const list = document.createElement('ol');
    list.className = 'cr-progress';
    list.setAttribute('aria-label', 'Report approval progress');
    const completedLinks = steps.slice(0, -1).filter(step => step.state === 'done').length;
    list.style.setProperty('--cr-progress-ratio', `${Math.round(completedLinks / Math.max(1, steps.length - 1) * 100)}%`);
    steps.forEach(step => {
      const item = document.createElement('li');
      item.className = `cr-progress-step is-${step.state}`;
      if (step.state === 'current') item.setAttribute('aria-current', 'step');
      const dot = document.createElement('span');
      dot.className = 'cr-progress-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.textContent = step.state === 'done' ? '✓' : '';
      const title = document.createElement('strong');
      title.textContent = step.label;
      const detail = document.createElement('span');
      detail.className = 'cr-progress-person';
      detail.textContent = step.detail;
      const status = document.createElement('small');
      status.textContent = {done: 'Completed', current: 'Current step', pending: 'Not started'}[step.state];
      item.append(dot, title, detail, status);
      list.append(item);
    });
    host.append(list);
    if (route.unresolved) {
      const note = document.createElement('p');
      note.className = 'cr-muted';
      note.textContent = 'The saved items have different approval routes. A single report route needs to be confirmed.';
      host.append(note);
    }
  }
  window.claimApprovalTimeline = {render};
  function mountDecision(host, route) {
    const key = 'claim-report-decision:' + location.pathname;
    const actions = document.createElement('div');
    actions.className = 'cr-report-decision';
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    const buttons = document.createElement('div');
    buttons.className = 'cr-report-decision-buttons';
    actions.append(message, buttons);
    host.after(actions);
    let saved = null;
    try { saved = JSON.parse(omneeWorkspace.local.getItem(key) || 'null'); } catch {}
    function update() {
      const currentStep = Math.max(1, Number(route.currentStep) || 1);
      const levelCount = Array.isArray(route.levels) ? route.levels.length : 0;
      const accepted = saved?.status === 'Accepted' && !route.draft && !route.unresolved && levelCount > 0;
      render(host, accepted ? {
        ...route,
        currentStep: Math.min(currentStep + 1, levelCount),
        completed: route.completed || currentStep >= levelCount
      } : route);
      buttons.replaceChildren();
      message.textContent = saved
        ? `Your decision: ${saved.status}. Saved in this browser only.`
        : 'Review the whole report. Decisions are saved in this browser only.';
      for (const label of saved ? ['Undo'] : ['Reject', 'Accept']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.className = label === 'Accept' ? 'cr-accept' : 'cr-secondary';
        button.addEventListener('click', () => {
          const input = document.querySelector('.cr-comment-form textarea');
          let comment = input?.value.trim() || '';
          if (!comment) {
            try {
              const comments = JSON.parse(omneeWorkspace.local.getItem('claim-report-comments:' + location.pathname) || '[]');
              comment = comments[comments.length - 1]?.text || '';
            } catch {}
          }
          if (label === 'Reject' && !comment) {
            message.textContent = 'Add a comment above before rejecting this report.';
            input?.focus({preventScroll: true});
            return;
          }
          const next = label === 'Undo' ? null : {status: label === 'Accept' ? 'Accepted' : 'Rejected', comment};
          try {
            if (next) omneeWorkspace.local.setItem(key, JSON.stringify(next));
            else omneeWorkspace.local.removeItem(key);
            saved = next;
            update();
          } catch {
            message.textContent = 'Unable to save your decision. Please try again.';
          }
        });
        buttons.append(button);
      }
    }
    update();
  }
  document.querySelectorAll('.cr-approval-route').forEach(source => {
    const host = source.parentElement.querySelector('.cr-approval-tracker');
    let route;
    try { route = JSON.parse(source.textContent); }
    catch { route = {unresolved: true}; }
    mountDecision(host, route);
  });
})();
