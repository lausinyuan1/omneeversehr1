(() => {
  const input = document.getElementById('mc-search');
  if (!input) return;
  const host = document.getElementById('mc-reports');
  if (host && host.querySelector('.mc-report-row')) {
    const reports = [...host.querySelectorAll('.mc-report-row')].map(article => ({
      title: article.querySelector('.mc-report-info h3')?.textContent.trim() || 'Claim report',
      count: Number.parseInt(article.querySelector('.mc-report-info p')?.textContent || '0', 10),
      total: article.querySelector('.mc-report-total strong')?.textContent.trim() || '—',
      href: article.querySelector('.mc-report-link')?.getAttribute('href') || '#',
      groups: (article.dataset.claimGroups || '').split(' ').filter(Boolean)
    }));
    const create = (tag, className, content) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (content !== undefined) node.textContent = content;
      return node;
    };
    const panel = host.closest('.lb-panel');
    const previewLimit = panel.id === 'my-claim-reports' ? 3 : Infinity;
    const tabs = create('div', 'record-index-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Claim categories');
    const categories = [['all', 'All reports'], ['personal', 'Personal claims'], ['business', 'Business claims'], ['travel', 'Travel claims'], ['other', 'Other claims']];
    for (const [value, label] of categories) {
      const button = create('button', '', label);
      button.type = 'button';
      button.dataset.group = value;
      tabs.append(button);
    }
    panel.querySelector('.lb-panel-heading').after(tabs);
    const table = create('table', 'record-index-table');
    const head = create('thead');
    const headRow = create('tr');
    for (const label of ['Report', 'Claims', 'Report total', 'Action']) {
      const cell = create('th', '', label);
      cell.scope = 'col';
      headRow.append(cell);
    }
    head.append(headRow);
    const body = create('tbody');
    table.append(head, body);
    host.replaceChildren(table);
    const footer = create('div', 'record-index-footer');
    const count = create('span', 'record-index-count-text');
    footer.append(count);
    const more = panel.querySelector('.mc-view-more a');
    if (more) {
      const wrapper = more.parentElement;
      footer.append(more);
      wrapper.remove();
      footer.classList.add('record-index-footer-with-link');
    }
    host.after(footer);
    panel.classList.add('record-index-panel');
    input.placeholder = 'Search report name or claim count…';
    let group = 'all';
    const render = () => {
      const q = input.value.trim().toLowerCase();
      const matching = reports.filter(report =>
        (group === 'all' || report.groups.includes(group)) &&
        `${report.title} ${report.count} ${report.total}`.toLowerCase().includes(q)
      );
      window.staffExcel?.update(panel.querySelector('.lb-panel-heading'),'Claim reports',['Report','Claims','Report total'],matching.map(r=>[r.title,r.count,r.total]));
      const visible = matching.slice(0, previewLimit);
      for (const button of tabs.children) {
        const value = button.dataset.group;
        const count = reports.filter(report => value === 'all' || report.groups.includes(value)).length;
        button.textContent = `${categories.find(([key]) => key === value)[1]} (${count})`;
        button.setAttribute('aria-pressed', String(group === value));
      }
      body.replaceChildren();
      for (const report of visible) {
        const row = create('tr');
        const title = create('td');
        const name = create('div', 'record-index-name');
        const icon = create('span', 'record-index-icon');
        const artwork = window.claimIcons?.forReport(report.title);
        if (artwork) {
          icon.innerHTML = artwork.svg;
          icon.classList.add(`tone-${artwork.tone}`);
        }
        name.append(icon, create('strong', '', report.title));
        title.append(name);
        const count = create('td');
        count.append(create('span', 'record-index-count', `${report.count} ${report.count === 1 ? 'claim' : 'claims'}`));
        const total = create('td', 'record-index-amount', report.total);
        const action = create('td');
        const link = create('a', 'record-index-link', 'View details →');
        link.href = report.href;
        action.append(link);
        row.append(title, count, total, action);
        body.append(row);
      }
      document.getElementById('mc-empty').hidden = matching.length > 0;
      count.textContent = visible.length ? `Showing 1–${visible.length} of ${matching.length} matching reports` : 'Showing 0 reports';
    };
    input.addEventListener('input', render);
    for (const button of tabs.children) button.addEventListener('click', () => { group = button.dataset.group; render(); });
    render();
    return;
  }
  const reports = [...document.querySelectorAll('.mc-report')];
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let visible = 0;
    for (const report of reports) {
      report.hidden = !report.textContent.toLowerCase().includes(q);
      if (!report.hidden) visible++;
      if (q && !report.hidden) report.open = true;
    }
    document.getElementById('mc-empty').hidden = visible > 0;
  });
})();
