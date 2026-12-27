(() => {
  const snapshots = {
    '2026-09': { label: 'September 2026', hours: '80.00', projects: 1, progress: '1/1' },
    '2026-08': { label: 'August 2026', hours: '84.00', projects: 1, progress: '0/0' },
    '2026-07': { label: 'July 2026', hours: '0.00', projects: 0, progress: '0/0' }
  };
  const month = new URLSearchParams(location.search).get('month');
  const record = snapshots[month];
  if (!record) return; // The saved November record already has its full allocation details.

  const main = document.querySelector('main.timesheet-report-page');
  if (!main) return;
  main.classList.add('timesheet-withdrawn-record');
  document.title = `${record.label} timesheet · Omnee HR`;
  main.querySelector('h1').textContent = `${record.label} timesheet`;
  const breadcrumb = [...main.querySelectorAll('p')].find(p => p.textContent.trim() === 'November 2026');
  if (breadcrumb) breadcrumb.textContent = record.label;
  main.querySelector('._identity_ave2s_5 > p').textContent = `Wan Chyn Lee · ${record.hours} hours recorded`;
  main.querySelector('._actions_ave2s_16 .mantine-Badge-label').textContent = 'Withdrawn';

  const alert = main.querySelector('.mantine-Alert-root');
  alert.querySelector('.mantine-Alert-label').textContent = 'Timesheet withdrawn';
  alert.querySelector('.mantine-Alert-message').textContent = 'This timesheet is no longer in approval. The saved preview includes a monthly total, but no daily or project allocation details.';

  const sectionHeading = main.querySelector('.timesheet-report-section-heading');
  const note = document.createElement('p');
  note.className = 'timesheet-saved-data-note';
  note.textContent = 'Dates are shown for reference. Day-by-day allocations were not included in the saved record.';
  sectionHeading.after(note);

  const tbody = main.querySelector('table.mantine-Month-month tbody');
  const [year, monthNumber] = month.split('-').map(Number);
  const firstColumn = (new Date(year, monthNumber - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const cells = 42; // Six weeks keeps withdrawn records aligned with the submitted calendar.
  tbody.replaceChildren();
  for (let index = 0; index < cells; index += 7) {
    const row = document.createElement('tr');
    row.className = 'mantine-Month-monthRow';
    for (let column = 0; column < 7; column++) {
      const day = index + column - firstColumn + 1;
      const cell = document.createElement('td');
      cell.className = 'm_8f457cd5 mantine-Month-monthCell';
      cell.dataset.withSpacing = 'true';
      const button = document.createElement('button');
      button.className = 'mantine-focus-auto _day_1tfzk_19 m_396ce5cb mantine-Month-day m_87cf2631 mantine-UnstyledButton-root';
      button.type = 'button';
      button.disabled = true;
      button.dataset.fullWidth = 'true';
      if (day < 1 || day > daysInMonth) {
        button.dataset.hidden = 'true';
        button.style.display = 'none';
      } else {
        const content = document.createElement('span');
        content.className = '_dayContent_1tfzk_68';
        const number = document.createElement('span');
        number.className = '_dayNumber_1tfzk_76';
        number.textContent = day;
        content.append(number);
        if (column >= 5) {
          button.dataset.offSchedule = 'true';
          const weekend = document.createElement('span');
          weekend.className = '_notEligible_1tfzk_87';
          weekend.textContent = 'Weekend';
          content.append(weekend);
        }
        button.append(content);
        button.setAttribute('aria-label', `${day} ${record.label}; daily allocation not available`);
      }
      cell.append(button);
      row.append(cell);
    }
    tbody.append(row);
  }

  const rail = main.querySelector('._rail_1ys3r_12');
  rail.replaceChildren();
  const summary = document.createElement('div');
  summary.className = 'timesheet-withdrawn-summary';
  summary.innerHTML = `<h3>Month summary</h3><div class="timesheet-withdrawn-total"><strong>${record.hours} <span>h</span></strong><span>Recorded hours</span></div><dl><div><dt>Projects</dt><dd>${record.projects}</dd></div><div><dt>Saved progress</dt><dd>${record.progress}</dd></div></dl><p>Project allocation details are unavailable in this saved record.</p><span class="timesheet-withdrawn-chip">Withdrawn</span>`;
  rail.append(summary);

  const approval = main.querySelector('.timesheet-approval-status');
  const track = approval.querySelector('.timesheet-approval-track');
  track.classList.add('timesheet-withdrawn-track');
  track.innerHTML = `<li class="is-complete"><span class="timesheet-approval-marker" aria-hidden="true">✓</span><div class="timesheet-approval-copy"><strong>Recorded</strong><span>Saved timesheet</span><small>Completed</small></div></li><li class="is-inactive"><span class="timesheet-approval-marker" aria-hidden="true"></span><div class="timesheet-approval-copy"><strong>Approval review</strong><span>Saved progress ${record.progress}</span><small>No active review</small></div></li><li class="is-current" aria-current="step"><span class="timesheet-approval-marker" aria-hidden="true"></span><div class="timesheet-approval-copy"><strong>Withdrawn</strong><span>Approval is closed</span><small>Current status</small></div></li>`;
})();
