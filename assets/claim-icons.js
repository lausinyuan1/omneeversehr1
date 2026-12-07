(() => {
  const shapes = {
    bed: '<path d="M3 18V8m18 10V8M3 15h18M5 10h6a2 2 0 0 1 2 2v3H3v-3a2 2 0 0 1 2-2Zm9-2h5a2 2 0 0 1 2 2v5h-8v-5a2 2 0 0 1 2-2Z"/>',
    plane: '<path d="m3 11 18-7-7 18-3-8-8-3Zm8 3 5-5"/>',
    sparkle: '<path d="m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2Zm7 15 .7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7L19 17Z"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4M9 5h6"/>',
    laptop: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M2 20h20l-2-4H4l-2 4Z"/>',
    code: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m10 9-3 3 3 3m4-6 3 3-3 3"/>',
    car: '<path d="m5 16-1 2v2m15-4 1 2v2M4 14l2-7a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l2 7v4H4v-4Zm0 0h16M7 18h.01M17 18h.01"/>',
    wallet: '<rect x="3" y="6" width="18" height="15" rx="2"/><path d="M3 9V5a2 2 0 0 1 2-2h13m3 8h-6a2 2 0 0 0 0 4h6m-6-2h.01"/>',
    briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18m-11 0v2h4v-2"/>',
    bus: '<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 11h16M8 19v2m8-2v2M8 15h.01M16 15h.01M8 7h8"/>',
    heart: '<path d="M20.8 8.5c0 4.1-5.2 8.3-8.8 11-3.6-2.7-8.8-6.9-8.8-11a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z"/>',
    book: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14"/>',
    folder: '<path d="M3 7V5a2 2 0 0 1 2-2h5l3 4h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
    route: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h6a4 4 0 0 0 0-8h-2a4 4 0 0 1 0-8h6"/>',
    home: '<path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9Zm6 10v-7h6v7"/>',
    medical: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M9 5V3h6v2m-3 4v8m-4-4h8"/>',
    shirt: '<path d="m8 3 4 2 4-2 5 5-3 3-2-2v12H8V9l-2 2-3-3 5-5Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 11h18m5 4h3m-3 3h5"/>',
    cup: '<path d="M4 7h13v7a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V7Zm13 1h2a3 3 0 0 1 0 6h-2M3 21h16"/>'
  };
  const svg = kind => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[kind] || shapes.folder}</svg>`;

  function forType(name) {
    const type = name.toLowerCase();
    if (type.includes('accommodation')) return { svg: svg('bed'), tone: 'blue' };
    if (type.includes('air ticket')) return { svg: svg('plane'), tone: 'blue' };
    if (type.includes('entertainment')) return { svg: svg('sparkle'), tone: 'purple' };
    if (type.includes('internet') || type.includes('phone line')) return { svg: svg('phone'), tone: 'blue' };
    if (type.includes('hardware')) return { svg: svg('laptop'), tone: 'indigo' };
    if (type.includes('software')) return { svg: svg('code'), tone: 'indigo' };
    if (type.includes('mileage') && type.includes('claim')) return { svg: svg('route'), tone: 'teal' };
    if (type.includes('mileage')) return { svg: svg('car'), tone: 'teal' };
    if (type.includes('per diem')) return { svg: svg('wallet'), tone: 'amber' };
    if (type.includes('project allowance')) return { svg: svg('briefcase'), tone: 'indigo' };
    if (type.includes('public transport')) return { svg: svg('bus'), tone: 'blue' };
    if (type.includes('staff welfare')) return { svg: svg('heart'), tone: 'pink' };
    if (type.includes('training')) return { svg: svg('book'), tone: 'purple' };
    if (type.includes('gadget')) return { svg: svg('phone'), tone: 'indigo' };
    if (type.includes('cost of living')) return { svg: svg('home'), tone: 'amber' };
    if (type.includes('healthcare')) return { svg: svg('medical'), tone: 'pink' };
    return { svg: svg('folder'), tone: 'teal' };
  }

  function forReport(title) {
    const report = title.toLowerCase();
    if (report.includes('business outing')) return { svg: svg('briefcase'), tone: 'blue' };
    if (report.includes('laundry')) return { svg: svg('shirt'), tone: 'purple' };
    if (report.includes('mileage')) return { svg: svg('car'), tone: 'teal' };
    if (report.includes('project')) return { svg: svg('briefcase'), tone: 'indigo' };
    if (report.includes('tea break')) return { svg: svg('cup'), tone: 'amber' };
    if (report.includes('ungrouped')) return { svg: svg('folder'), tone: 'slate' };
    return { svg: svg('calendar'), tone: 'blue' };
  }

  window.claimIcons = { forType, forReport };
  for (const icon of document.querySelectorAll('[data-claim-type-icon]')) {
    const result = forType(icon.dataset.claimTypeIcon || '');
    icon.innerHTML = result.svg;
    icon.classList.add(`tone-${result.tone}`);
  }
})();
