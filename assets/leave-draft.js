(async () => {
  const $ = id => document.getElementById(id);
  const fromAll = new URLSearchParams(location.search).get('return') === 'all';
  if (fromAll) {
    const destination = 'organization--leave-applications--all.html?scope=personal#leave-all-panel';
    document.querySelector('.leave-sheet-cancel-link').href = destination;
    document.querySelector('.sub-context a').href = destination;
    document.querySelector('.sub-context a').textContent = '← Back to all applications';
  }
  for (const link of document.querySelectorAll('.leave-sheet-cancel-link, .sub-context a')) {
    link.addEventListener('click', () => {
      if (!fromAll) try { sessionStorage.setItem('leave-return-to-list', '1'); } catch {}
    });
  }
  const id = Number(new URLSearchParams(location.search).get('id'));
  try {
    if (!Number.isSafeInteger(id) || id >= 0) throw Error('Invalid draft');
    const record = await window.leaveDocuments.get(id);
    if (!record) throw Error('Application unavailable');
    const isDraft = record.action === 'draft';
    $('draft-title').textContent = 'Leave application';
    $('draft-status').textContent = isDraft ? 'Draft' : 'Submitted';
    document.querySelector('.leave-draft-banner p').textContent = isDraft
      ? 'Review your saved leave application and continue editing when ready.'
      : "Review this employee's leave application and approval progress.";
    const name = record.name || document.querySelector('.sidebar-profile strong')?.textContent.trim() || 'You';
    $('draft-name').textContent = name;
    $('draft-role').textContent = record.department || (/^(Lee Wan Chyn|Wan Chyn Lee)$/i.test(name) ? 'Human Resources (HR)' : 'Employee');
    $('draft-initials').textContent = name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
    const fields = $('draft-fields');
    const values = [
      ['Leave type', record['leave-type']],
      ['Total duration', record.duration],
      ['Start date', record.from, record['from-day']],
      ['End date', record.to, record['to-day']],
      ['Reason', record.reason]
    ];
    values.forEach(([label, value, detail]) => {
      const group = document.createElement('div');
      group.className = 'leave-overview-' + label.toLowerCase().replace(/\s+/g, '-');
      const title = document.createElement('dt');
      title.textContent = label;
      const body = document.createElement('dd');
      if (label.includes('date') && /^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
        const date = new Date(value + 'T12:00:00');
        body.textContent = date.toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
        detail = date.toLocaleDateString('en-GB', {weekday:'long'}) + (detail ? ' · ' + detail : '');
      } else body.textContent = value || '—';
      group.append(title, body);
      if (detail) { const note = document.createElement('small'); note.textContent = detail; group.append(note); }
      fields.append(group);
    });
    window.leaveDocuments.render($('draft-documents'), record.files || []);
    window.claimApprovalTimeline.render($('saved-leave-progress'), isDraft
      ? {draft: true}
      : {levels: [{role: 'Approver not recorded'}], currentStep: 1});
    const history = $('saved-leave-history');
    const event = document.createElement('div');
    event.className = 'leave-draft-history-event';
    const eventTitle = document.createElement('strong');
    eventTitle.textContent = isDraft ? 'Draft saved' : 'Submitted';
    const eventDetail = document.createElement('p');
    eventDetail.textContent = isDraft ? 'Leave application saved as a draft' : 'Sent for approval';
    event.append(eventTitle, eventDetail);
    if (record.savedAt) {
      const savedAt = new Date(record.savedAt);
      if (!Number.isNaN(savedAt.getTime())) {
        const date = document.createElement('small');
        date.textContent = name + ' · ' + savedAt.toLocaleString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'});
        event.append(date);
      }
    }
    history.append(event);
    const commentKey = 'leave-report-comments:' + id;
    let comments = [];
    try { const stored = JSON.parse(localStorage.getItem(commentKey) || '[]'); if (Array.isArray(stored)) comments = stored; } catch {}
    const commentList = $('saved-leave-comments');
    function showComments() {
      commentList.replaceChildren();
      for (const entry of comments) {
        const row = document.createElement('article');
        const author = document.createElement('strong');
        author.textContent = entry.name || 'You';
        const body = document.createElement('p');
        body.textContent = entry.text || '';
        row.append(author, body);
        commentList.append(row);
      }
    }
    $('saved-leave-comment-form').addEventListener('submit', event => {
      event.preventDefault();
      const input = $('saved-leave-comment');
      const text = input.value.trim();
      if (!text) return;
      const entry = {name: document.querySelector('.sidebar-profile strong')?.textContent.trim() || 'You', text};
      try {
        localStorage.setItem(commentKey, JSON.stringify([...comments, entry]));
        comments.push(entry);
        input.value = '';
        showComments();
      } catch { $('saved-leave-comment-form').querySelector('small').textContent = 'Unable to save the comment. Please try again.'; }
    });
    showComments();
    const editUrl = 'organization--leave-applications--schedule--new-leave-application.html?draft=' + encodeURIComponent(id);
    if (isDraft) {
      $('draft-submit').href = editUrl + (fromAll ? '&return=all' : '');
      $('draft-submit').hidden = false;
    }
  } catch {
    $('draft-title').textContent = 'Application unavailable';
    $('draft-error').textContent = 'This saved application could not be loaded. Return to your leave list and try again.';
    $('draft-error').hidden = false;
  }
})();
