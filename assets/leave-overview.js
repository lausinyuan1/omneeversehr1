(() => {
  const target = document.getElementById('leave-overview');
  if (!target) return;

  const balanceIcon = '<path d="M8 3h8v4H8zM6 5H4v16h16V5h-2M8 12h8m-8 4h5"/>';
  const calendarIcon = '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 11h18"/>';
  const typesIcon = '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>';
  const schedule = document.getElementById('personal-leave-schedule');
  const view = new URLSearchParams(location.search).get('view') === 'list' ? 'list' : 'calendar';
  const cards = [
    ['My leave balance', 'View balances', 'Maternity · Policy allowance', 'organization--leave-applications--schedule.html', balanceIcon],
    ['My team leave', 'View team leave', 'Check your team’s leave schedule', 'organization--leave-applications--team-schedule.html', calendarIcon],
    ['Types of leave', 'View leave types', 'Browse all available leave types', 'organization--leave-applications--types.html?return=' + (schedule ? 'personal' : 'team') + '&view=' + view, typesIcon]
  ];

  target.style.setProperty('--summary-columns', '3');
  target.replaceChildren();
  for (const [title, valueText, caption, href, icon] of cards) {
    const card = document.createElement('a');
    card.className = 'ws-summary-card';
    card.href = href;
    card.innerHTML = '<div class="ws-summary-top"><span>' + title + '</span><span class="ws-summary-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icon + '</svg></span></div><strong class="ws-summary-value">' + valueText + '</strong><div class="ws-summary-caption"><span>' + caption + '</span><span aria-hidden="true">→</span></div>';
    if (title === 'My leave balance') {
      if (schedule) card.addEventListener('click', event => { event.preventDefault(); schedule.hidden = false; });
      const value = card.querySelector('.ws-summary-value');
      value.classList.add('leave-banner-balances');
      value.innerHTML = '<span><small>Annual (AL)</small><b>0 <em>days left</em></b></span><span><small>Medical</small><b>12 <em>days left</em></b></span>';
    }
    target.append(card);
  }
})();
