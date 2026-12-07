(() => {
  const grid = document.querySelector('.claim-types-grid');
  if (!grid) return;

  for (const card of grid.querySelectorAll('.claim-type-card')) {
    card.classList.add('leave-type-card');

    const category = document.createElement('small');
    category.className = 'leave-type-year';
    category.textContent = 'Claim category';

    const availability = document.createElement('strong');
    availability.className = 'claim-type-value';
    availability.textContent = 'Available';

    const description = document.createElement('p');
    description.className = 'claim-type-description';
    description.textContent = 'Select in the new claim form';

    const bar = document.createElement('div');
    bar.className = 'leave-type-meter claim-type-meter';
    bar.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('span');
    fill.style.width = '100%';
    bar.append(fill);

    const status = document.createElement('span');
    status.className = 'leave-type-status claim-type-status';
    status.textContent = 'Available to select';

    card.append(category, availability, description, bar, status);
  }
})();
