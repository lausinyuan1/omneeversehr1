(() => {
  const $ = id => document.getElementById(id);
  const scope = new URLSearchParams(location.search).get('scope') === 'team' ? 'team' : 'personal';
  const personal = scope === 'personal';
  const user = document.querySelector('.sidebar-profile strong')?.textContent.trim() || 'You';
  const seenKey = `omnee-leave-seen:${scope}`;
  let seen = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(seenKey) || '[]');
    if (Array.isArray(stored)) seen = new Set(stored);
  } catch {}
  const noticeId = row => row.id !== undefined ? `saved:${row.id}` : !personal && row.slug ? `team:${row.slug}` : null;
  const isNew = row => row.status === 'Submitted' && noticeId(row) !== null && !seen.has(noticeId(row));
  const markSeen = row => {
    const id = noticeId(row);
    if (id === null) return;
    seen.add(id);
    try { localStorage.setItem(seenKey, JSON.stringify([...seen])); } catch {}
  };
  const section = personal ? 'personal-leave-schedule' : 'team-leave-schedule';
  const base = personal ? 'organization--leave-applications--schedule.html' : 'organization--leave-applications--team-schedule.html';
  const back = $('leave-all-back');
  back.href = `${base}?view=list#${section}`;
  back.textContent = personal ? '← Back to my leave schedule' : '← Back to team leave schedule';
  back.addEventListener('click', () => {
    try { sessionStorage.setItem(personal ? 'leave-return-to-list' : 'leave-return-to-team-list', '1'); } catch {}
  });
  $('leave-all-title').textContent = personal ? `${user}'s leave applications` : 'Team leave applications';
  $('leave-all-description').textContent = personal
    ? 'Browse all your leave applications and their details.'
    : 'Browse and review your team’s leave applications.';
  if (personal) document.querySelector('.claims-reports-banner .lb-primary').href = 'organization--leave-applications--schedule--new-leave-application.html?return=all';

  const team = [
    {employee: 'Jane', type: 'Medical Leave', date: '17 Nov 2026', iso: '2026-11-17', day: 'Full day', duration: '1 day', reason: 'Gastroenteritis - MC attached', slug: 'medical-leave'},
    {employee: 'Jane', type: 'Business Outing', date: '27 Nov 2026', iso: '2026-11-27', day: 'Full day', duration: '1 day', reason: 'On-site UAT session at Cipher client office', slug: 'business-outing'},
    {employee: 'Tang Pui Yen', type: 'Annual Leave', date: '25 Nov 2026', iso: '2026-11-25', day: 'Half day AM', duration: '0.5 day', reason: 'jalan jalan', slug: 'annual-leave'}
  ];
  const formatDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '')
    ? new Date(`${value}T12:00:00`).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'})
    : value || 'Date not recorded';
  const create = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  };
  async function load() {
    let loadError = false;
    let rows = personal && /^(Wan Chyn Lee|Lee Wan Chyn)$/i.test(user)
      ? [{employee: user, type: 'Marriage Leave', date: '11–12 Nov 2026', iso: '2026-11-11', day: 'Full day', duration: '2 days', reason: 'ROM', status: 'Submitted', slug: 'marriage-leave'}]
      : [];
    if (personal) {
      try {
        const saved = await window.leaveDocuments.all();
        rows.push(...saved.sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || '')).map(record => ({
          employee: user,
          type: record['leave-type'] || 'Leave application',
          date: record.from === record.to ? formatDate(record.from) : `${formatDate(record.from)} – ${formatDate(record.to)}`,
          iso: record.from || '',
          day: record['from-day'] === record['to-day'] ? record['from-day'] || 'Day type not recorded' : [record['from-day'], record['to-day']].filter(Boolean).join(' → ') || 'Day type not recorded',
          duration: record.duration || 'Not recorded',
          reason: record.reason || 'Not recorded',
          status: record.action === 'draft' ? 'Draft' : 'Submitted',
          id: record.id
        })));
      } catch {
        loadError = true;
        $('leave-all-empty').textContent = 'Saved applications could not be loaded. Reload this page to try again.';
      }
    } else {
      rows = team.map(row => ({...row, status: window.teamLeaveReview.read(row.slug)?.status || 'Submitted'}));
    }
    let activeTeamStatus = 'all';
    let teamView = null;
    {
      document.body.classList.add('leave-team-table-page');
      if (personal) document.body.classList.add('leave-personal-table-page');
      const panel = $('leave-all-panel');
      panel.querySelector('.lb-panel-heading h2').textContent = personal ? 'My applications' : 'Leave requests';
      panel.querySelector('.lb-panel-heading p').textContent = personal ? 'Review your applications and their details.' : 'Review your team’s applications and their details.';
      const tabs = create('div', 'leave-request-tabs');
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', 'Request status');
      const tabOptions = personal
        ? [['all', 'All applications'], ['Submitted', 'Submitted'], ['Draft', 'Draft']]
        : [['all', 'All requests'], ['Submitted', 'Pending'], ['Accepted', 'Approved'], ['Rejected', 'Rejected']];
      for (const [value, label] of tabOptions) {
        const button = create('button', '', label);
        button.type = 'button';
        button.dataset.status = value;
        tabs.append(button);
      }
      panel.querySelector('.lb-panel-heading').after(tabs);
      const filterRow = panel.querySelector('.leave-all-filter-row');
      const search = $('leave-all-search');
      search.setAttribute('aria-label', personal ? 'Search by leave type or reason' : 'Search by employee, leave type, or reason');
      search.placeholder = personal ? 'Search leave type or reason…' : 'Search employee, leave type, or reason…';
      panel.querySelector('label[for="leave-all-search"]').hidden = true;
      const searchWrap = create('div', 'leave-team-search');
      searchWrap.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';
      searchWrap.append(search);
      const dateFilter = create('select');
      dateFilter.setAttribute('aria-label', 'Filter by date');
      dateFilter.add(new Option('All dates', 'all'));
      for (const month of [...new Set(rows.map(row => row.iso.slice(0, 7)).filter(Boolean))]) {
        const label = new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'});
        dateFilter.add(new Option(label, month));
      }
      const typeFilter = create('select');
      typeFilter.setAttribute('aria-label', 'Filter by leave type');
      typeFilter.add(new Option('All leave types', 'all'));
      for (const type of [...new Set(rows.map(row => row.type))]) typeFilter.add(new Option(type, type));
      $('leave-all-status').hidden = true;
      filterRow.replaceChildren(searchWrap, dateFilter, typeFilter, $('leave-all-status'));
      const table = create('table', 'leave-team-table');
      const thead = create('thead');
      const headings = create('tr');
      for (const label of personal ? ['Leave type & reason', 'Period', 'Duration', 'Status', 'Action'] : ['Employee', 'Leave type & reason', 'Period', 'Duration', 'Status', 'Action']) {
        const heading = create('th', '', label);
        heading.scope = 'col';
        headings.append(heading);
      }
      thead.append(headings);
      const tbody = create('tbody');
      table.append(thead, tbody);
      $('leave-all-rows').append(table);
      const footer = create('div', 'leave-team-footer');
      $('leave-all-rows').after(footer);
      teamView = {tabs, dateFilter, typeFilter, tbody, footer};
    }
    const render = () => {
      const search = $('leave-all-search').value.trim().toLowerCase();
      const status = activeTeamStatus;
      const visible = rows.filter(row =>
        (status === 'all' || row.status === status) &&
        (teamView.dateFilter.value === 'all' || row.iso.startsWith(teamView.dateFilter.value)) &&
        (teamView.typeFilter.value === 'all' || row.type === teamView.typeFilter.value) &&
        [row.employee, row.type, row.date, row.day, row.reason, row.status].join(' ').toLowerCase().includes(search)
      );
      const newCount = rows.filter(isNew).length;
      $('leave-all-new').hidden = newCount === 0;
      $('leave-all-new').textContent = `${newCount} new`;
      $('leave-all-new').setAttribute('aria-label', `${newCount} new ${newCount === 1 ? 'application' : 'applications'}`);
      $('leave-all-count').textContent = `${rows.length} ${rows.length === 1 ? 'application' : 'applications'}`;
      {
        for (const button of teamView.tabs.children) {
          const value = button.dataset.status;
          const count = rows.filter(row => value === 'all' || row.status === value).length;
          const labels = personal
            ? {all: 'All applications', Submitted: 'Submitted', Draft: 'Draft'}
            : {all: 'All requests', Submitted: 'Pending', Accepted: 'Approved', Rejected: 'Rejected'};
          button.textContent = `${labels[value]} (${count})`;
          button.setAttribute('aria-pressed', String(value === activeTeamStatus));
        }
        teamView.tbody.replaceChildren();
        for (const row of visible) {
          const tr = create('tr');
          if (!personal) {
            const employee = create('td');
            const person = create('div', 'leave-team-person');
            const initials = row.employee.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
            person.append(create('span', 'leave-team-avatar', initials), create('strong', '', row.employee));
            employee.append(person);
            tr.append(employee);
          }
          const type = create('td');
          const typeInfo = create('div', 'leave-team-type');
          const typeKey = (row.slug || row.type.toLowerCase().replaceAll(' ', '-'));
          const typeIcon = create('span', `leave-team-type-icon is-${typeKey}`, ({'medical-leave': 'MC', 'business-outing': 'BO', 'annual-leave': 'AL', 'marriage-leave': 'MR'})[typeKey] || 'LV');
          typeInfo.append(typeIcon, create('div'));
          typeInfo.lastChild.append(create('strong', '', row.type), create('small', '', row.reason || 'Reason not recorded'));
          type.append(typeInfo);
          const period = create('td');
          const weekday = /^\d{4}-\d{2}-\d{2}$/.test(row.iso) ? new Date(`${row.iso}T12:00:00`).toLocaleDateString('en-GB', {weekday: 'long'}) : '';
          period.append(create('strong', '', row.date), create('small', '', weekday));
          const duration = create('td');
          duration.append(create('strong', 'leave-team-duration', row.duration), create('small', '', row.day));
          const statusCell = create('td');
          statusCell.append(create('span', `leave-team-status is-${row.status.toLowerCase()}`, !personal && row.status === 'Submitted' ? 'Pending review' : row.status === 'Accepted' ? 'Approved' : row.status));
          const action = create('td');
          const link = create('a', 'leave-team-link', 'View details →');
          link.href = row.id !== undefined
            ? `organization--leave-applications--saved.html?id=${encodeURIComponent(row.id)}&return=all`
            : `organization--leave-applications--type--${row.slug}.html?return=all&view=list`;
          link.addEventListener('click', () => markSeen(row));
          action.append(link);
          tr.append(type, period, duration, statusCell, action);
          teamView.tbody.append(tr);
        }
        teamView.footer.textContent = visible.length
          ? `Showing 1–${visible.length} of ${rows.length} ${personal ? 'applications' : 'requests'}`
          : `Showing 0 ${personal ? 'applications' : 'requests'}`;
      }
      $('leave-all-empty').hidden = visible.length !== 0;
      if (!loadError) $('leave-all-empty').textContent = 'No applications match your search.';
    };
    $('leave-all-search').addEventListener('input', render);
    {
      for (const button of teamView.tabs.children) button.addEventListener('click', () => {
        activeTeamStatus = button.dataset.status;
        render();
      });
      teamView.dateFilter.addEventListener('change', render);
      teamView.typeFilter.addEventListener('change', render);
    }
    window.addEventListener('pageshow', () => {
      if (!personal) {
        rows = team.map(row => ({...row, status: window.teamLeaveReview.read(row.slug)?.status || 'Submitted'}));
      }
      render();
    });
    render();
  }
  load();
})();
