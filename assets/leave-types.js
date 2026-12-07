(() => {
  const back = document.getElementById('leave-types-back');
  if (back) {
    const params = new URLSearchParams(location.search);
    const team = params.get('return') === 'team';
    const view = params.get('view') === 'list' ? 'list' : 'calendar';
    const page = team ? 'organization--leave-applications--team-schedule.html' : 'organization--leave-applications--schedule.html';
    const section = team ? 'team-leave-schedule' : 'personal-leave-schedule';
    back.href = `${page}?view=${view}#${section}`;
    back.textContent = team ? '← Back to team leave schedule' : '← Back to my leave schedule';
  }

  const grid = document.getElementById('leave-types-grid');
  if (!grid) return;

  // Illustrative figures for the backend handoff. Supply window.leaveTypeBalances
  // with the same fields to replace them with employee-specific values.
  const exampleLeaveTypes = [
    { name: 'Annual Leave', days: 0, total: 14 },
    { name: 'Medical Leave', days: 12, total: 14 },
    { name: 'Hospitalization Leave', days: 60, total: 60 },
    { name: 'Compassionate Leave', days: 3, total: 5 },
    { name: 'Marriage Leave', days: 3, total: 3, period: 'event' },
    { name: 'Maternity Leave', days: 98, total: 98, period: 'occurrence', allowance: true },
    { name: 'Leave-in-Lieu', days: 2, total: 5 },
    { name: 'Business Outing', days: 7, total: 10 },
    { name: 'Unpaid Leave', days: null, total: null, noFixedEntitlement: true }
  ];
  const leaveTypes = Array.isArray(window.leaveTypeBalances) ? window.leaveTypeBalances : exampleLeaveTypes;

  for (const item of leaveTypes) {
    const card = document.createElement('article');
    card.className = 'leave-type-card';

    const heading = document.createElement('h3');
    heading.textContent = item.name;
    const year = document.createElement('small');
    year.className = 'leave-type-year';
    year.textContent = '2026 leave year';
    const value = document.createElement('strong');
    value.textContent = item.noFixedEntitlement ? 'No limit' : `${item.allowance ? 'Up to ' : ''}${item.days} days`;
    const description = document.createElement('p');
    description.textContent = item.noFixedEntitlement
      ? 'Unpaid days subject to approval'
      : item.allowance
        ? 'Allowance per occurrence'
        : `Remaining of ${item.total} days${item.period === 'event' ? ' per event' : ''}`;

    const bar = document.createElement('div');
    bar.className = 'leave-type-meter';
    const fill = document.createElement('span');
    if (item.noFixedEntitlement) {
      bar.classList.add('is-policy');
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', 'No fixed day entitlement');
      fill.style.width = '100%';
    } else {
      const total = Number(item.total);
      const days = Number(item.days);
      const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
      const safeDays = Number.isFinite(days) ? Math.max(0, days) : 0;
      fill.style.width = `${safeTotal ? Math.min(100, safeDays / safeTotal * 100) : 0}%`;
      bar.setAttribute('role', 'meter');
      bar.setAttribute('aria-label', `${item.name} ${item.allowance ? 'allowance' : 'remaining'}`);
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', String(safeTotal));
      bar.setAttribute('aria-valuenow', String(Math.min(safeDays, safeTotal)));
    }
    bar.append(fill);

    const status = document.createElement('span');
    status.className = 'leave-type-status';
    if (item.noFixedEntitlement) {
      status.classList.add('leave-type-status-policy');
      status.textContent = 'No fixed entitlement';
    } else if (item.allowance) {
      status.classList.add('leave-type-status-policy');
      status.textContent = 'Policy allowance';
    } else if (Number(item.days) === 0) {
      status.classList.add('leave-type-status-low');
      status.textContent = 'No remaining balance';
    } else {
      status.classList.add('leave-type-status-ok');
      status.textContent = 'Available';
    }

    card.append(heading, year, value, description, bar, status);
    grid.append(card);
  }
})();
