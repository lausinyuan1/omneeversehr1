(() => {
  const main = document.querySelector('main.ws-page');
  const calendar = main?.querySelector('table.mantine-Month-month');
  const rail = main?.querySelector('._rail_1ys3r_12');
  if (!calendar || !rail) return;

  const days = [...calendar.querySelectorAll('button.mantine-Month-day:not([data-hidden])')];
  const summaryHeading = [...rail.querySelectorAll('h3')].find(el => el.textContent.trim() === 'Month summary');
  const summary = summaryHeading?.parentElement;
  const figures = summary?.querySelector('.mantine-Group-root');
  const totalText = figures?.querySelector('p');
  const remainingText = figures?.querySelectorAll('p')[1];
  const capacity = Number(totalText?.querySelector('span')?.textContent.match(/\d+/)?.[0]) || 160;
  const progress = summary?.querySelector('[role="progressbar"]');
  const allocationTitle = [...rail.querySelectorAll('p')].find(el => el.textContent.trim() === 'Project allocations');
  const allocations = allocationTitle?.nextElementSibling;
  const submitButton = [...rail.querySelectorAll('button')].find(el => el.textContent.trim() === 'Submit timesheet');
  const submitLabel = submitButton?.querySelector('.mantine-Button-label') || submitButton;
  const submitHelp = submitButton?.nextElementSibling;
  const badge = main.querySelector('._root_ave2s_1 .mantine-Badge-label');
  if (!days.length || !summary || !totalText?.firstChild || !remainingText || !progress || !allocations || !submitButton || !submitHelp) return;

  const storageKey = 'omnee-timesheet-record:' + location.pathname;
  let state = {status: 'Draft', days: {}};
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (stored && typeof stored === 'object' && stored.days && typeof stored.days === 'object') {
      state = {status: stored.status === 'Submitted' ? 'Submitted' : 'Draft', days: stored.days};
    }
  } catch {}
  const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(state)); return true; } catch { return false; } };
  const dateOf = button => {
    const match = button.getAttribute('aria-label')?.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    return match ? `${match[3]}-${match[2]}-${match[1]}` : null;
  };
  const buttons = new Map(days.map(button => [dateOf(button), button]).filter(([date]) => date));
  const entriesFor = date => Array.isArray(state.days[date]) ? state.days[date] : [];
  const hoursFor = date => entriesFor(date).reduce((sum, item) => sum + (Number(item.hours) || 0), 0);
  const formatHours = hours => Number.isInteger(hours) ? String(hours) : hours.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');

  const dialog = document.createElement('dialog');
  dialog.className = 'ts-day-dialog';
  dialog.setAttribute('aria-labelledby', 'ts-record-day-title');
  dialog.innerHTML = `<div class="ts-dialog-header"><h2 id="ts-record-day-title"></h2><p class="ts-dialog-subtitle"></p></div><div class="ts-dialog-body"><div class="ts-dialog-list" aria-live="polite"></div><form id="ts-record-form"><div class="ts-project-field"><label for="ts-record-project">Project *</label><div class="ts-project-control"><input id="ts-record-project" name="project" required autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="ts-record-project-options" aria-expanded="false" placeholder="Choose or enter a project"><button type="button" class="ts-project-toggle" aria-label="Show projects" aria-expanded="false"></button><div id="ts-record-project-options" class="ts-project-options" role="listbox" hidden><button type="button" role="option">LMS</button><button type="button" role="option">Nomad</button><button type="button" role="option">Cipher</button></div></div></div><label>Working hours *<input name="hours" type="number" min="0.25" max="24" step="0.25" required placeholder="Hours"></label><p class="ts-dialog-error" role="alert" hidden></p></form></div><div class="ts-dialog-actions"><button type="button" data-close>Cancel</button><button type="submit" data-save-hours form="ts-record-form">Save hours</button></div>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const projectInput = form.elements.project;
  const projectControl = form.querySelector('.ts-project-control');
  const projectToggle = form.querySelector('.ts-project-toggle');
  const projectMenu = form.querySelector('.ts-project-options');
  const projectOptions = [...projectMenu.querySelectorAll('button')];
  const hoursInput = form.elements.hours;
  const error = dialog.querySelector('.ts-dialog-error');
  const closeButton = dialog.querySelector('[data-close]');
  const saveButton = dialog.querySelector('[data-save-hours]');
  let activeDate = null;
  const setProjectMenu = open => {
    projectMenu.hidden = !open;
    projectInput.setAttribute('aria-expanded', String(open));
    projectToggle.setAttribute('aria-expanded', String(open));
  };
  const filterProjects = () => {
    const query = projectInput.value.trim().toLowerCase();
    let visible = 0;
    for (const option of projectOptions) {
      option.hidden = !option.textContent.toLowerCase().includes(query);
      if (!option.hidden) visible++;
    }
    setProjectMenu(visible > 0);
  };
  const showAllProjects = () => {
    projectOptions.forEach(option => { option.hidden = false; });
    setProjectMenu(true);
  };
  projectToggle.addEventListener('click', () => {
    if (!projectMenu.hidden) { setProjectMenu(false); return; }
    showAllProjects();
    projectInput.focus();
  });
  projectInput.addEventListener('input', filterProjects);
  projectInput.addEventListener('keydown', event => {
    if (event.key === 'Escape') setProjectMenu(false);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (projectMenu.hidden) {
        filterProjects();
        if (projectMenu.hidden) showAllProjects();
      }
      projectOptions.find(option => !option.hidden)?.focus();
    }
  });
  projectOptions.forEach(option => {
    option.addEventListener('click', () => {
      projectInput.value = option.textContent.trim();
      setProjectMenu(false);
      hoursInput.focus();
    });
    option.addEventListener('keydown', event => {
      if (event.key === 'Escape') { setProjectMenu(false); projectInput.focus(); }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const visible = projectOptions.filter(item => !item.hidden);
        visible[(visible.indexOf(option) + (event.key === 'ArrowDown' ? 1 : visible.length - 1)) % visible.length]?.focus();
      }
    });
  });
  document.addEventListener('pointerdown', event => {
    if (dialog.open && !projectControl.contains(event.target)) setProjectMenu(false);
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  function renderSummary() {
    let total = 0;
    const projects = new Map();
    for (const date of buttons.keys()) {
      for (const item of entriesFor(date)) {
        const hours = Number(item.hours) || 0;
        total += hours;
        projects.set(item.project, (projects.get(item.project) || 0) + hours);
      }
    }
    totalText.firstChild.textContent = `${formatHours(total)} `;
    remainingText.textContent = total > capacity ? `${formatHours(total - capacity)}h over scheduled hours` : `${formatHours(capacity - total)}h remaining`;
    const percent = Math.min(100, Math.round(total / capacity * 100));
    progress.setAttribute('aria-valuenow', String(percent));
    progress.setAttribute('aria-valuetext', `${formatHours(total)} of ${capacity} hours`);
    progress.style.setProperty('--progress-section-size', `${percent}%`);
    allocations.replaceChildren();
    for (const [project, hours] of [...projects].sort((a, b) => a[0].localeCompare(b[0]))) {
      const row = document.createElement('div');
      row.className = 'ts-record-allocation';
      const name = document.createElement('span'); name.textContent = project;
      const value = document.createElement('strong'); value.textContent = `${formatHours(hours)}h`;
      row.append(name, value); allocations.append(row);
    }
    if (!projects.size) allocations.textContent = 'No project hours added yet.';
    if (badge) badge.textContent = state.status;
    submitLabel.textContent = state.status === 'Submitted' ? 'Reopen draft' : 'Submit timesheet';
    submitButton.disabled = state.status === 'Draft' && (total === 0 || total > capacity);
    submitButton.toggleAttribute('data-disabled', submitButton.disabled);
    submitHelp.textContent = state.status === 'Submitted'
      ? 'Submitted in this browser preview. Reopen to edit hours.'
      : total === 0 ? 'Add project hours to a day before submitting.'
      : total > capacity ? 'Reduce hours above the scheduled monthly total before submitting.'
      : 'Ready to submit in this browser preview.';
  }

  function renderDays() {
    for (const [date, button] of buttons) {
      const items = entriesFor(date);
      const hours = hoursFor(date);
      const content = button.querySelector('._dayContent_1tfzk_68') || button;
      const total = content.querySelector('._dayTotal_1tfzk_81');
      if (total) total.textContent = `${formatHours(hours)}h / 8h`;
      content.querySelectorAll('.ts-day-entry,.ts-day-hint,.ts-day-hours').forEach(el => el.remove());
      if (!total && hours) {
        const amount = document.createElement('span');
        amount.className = 'ts-day-hours';
        amount.textContent = `${formatHours(hours)}h logged`;
        content.append(amount);
      }
      for (const item of items) {
        const chip = document.createElement('span');
        chip.className = 'ts-day-entry';
        chip.textContent = `${item.project} · ${formatHours(Number(item.hours))}h`;
        content.append(chip);
      }
      button.classList.toggle('ts-day-over', hours > 8);
      button.toggleAttribute('data-ts-submitted', state.status === 'Submitted');
      button.setAttribute('aria-label', `${date}, ${formatHours(hours)} hours logged. ${state.status === 'Submitted' ? 'View' : 'Edit'} project hours.`);
      button.tabIndex = 0;
    }
    renderSummary();
  }

  function renderDialog() {
    const list = dialog.querySelector('.ts-dialog-list');
    list.replaceChildren();
    const items = entriesFor(activeDate);
    if (!items.length) list.textContent = 'No project hours for this day yet.';
    items.forEach((item, index) => {
      const row = document.createElement('div'); row.className = 'ts-dialog-entry';
      const name = document.createElement('strong'); name.textContent = item.project;
      const hours = document.createElement('span'); hours.textContent = `${formatHours(Number(item.hours))}h`;
      row.append(name, hours);
      if (state.status === 'Draft') {
        const remove = document.createElement('button');
        remove.type = 'button'; remove.textContent = 'Remove';
        remove.setAttribute('aria-label', `Remove ${item.project} from ${activeDate}`);
        remove.addEventListener('click', () => {
          state.days[activeDate].splice(index, 1);
          if (!state.days[activeDate].length) delete state.days[activeDate];
          if (!save()) { showError('Unable to save in this browser.'); return; }
          renderDays(); renderDialog();
        });
        row.append(remove);
      }
      list.append(row);
    });
    form.hidden = state.status !== 'Draft';
    saveButton.hidden = state.status !== 'Draft';
    closeButton.textContent = state.status === 'Draft' ? 'Cancel' : 'Close';
  }
  function showError(text) { error.hidden = false; error.textContent = text; }
  function openDay(date) {
    activeDate = date;
    const button = buttons.get(date);
    const formatted = new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
    dialog.querySelector('h2').textContent = formatted;
    dialog.querySelector('.ts-dialog-subtitle').textContent = button.dataset.offSchedule === 'true'
      ? 'This is outside the regular schedule. You can still record project work.'
      : 'Add a project and the hours worked on this day.';
    form.reset(); error.hidden = true; setProjectMenu(false);
    renderDialog(); dialog.showModal();
    if (state.status === 'Draft') projectInput.focus();
  }
  for (const [date, button] of buttons) button.addEventListener('click', () => openDay(date));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (state.status !== 'Draft') return;
    const project = projectInput.value.trim();
    const hours = Number(hoursInput.value);
    if (!project || !Number.isFinite(hours) || hours < 0.25 || hours > 24) { showError('Enter a project and between 0.25 and 24 hours.'); return; }
    const items = entriesFor(activeDate).map(item => ({...item}));
    const existing = items.findIndex(item => item.project.toLowerCase() === project.toLowerCase());
    const otherHours = items.reduce((sum, item, index) => sum + (index === existing ? 0 : Number(item.hours) || 0), 0);
    if (otherHours + hours > 24) { showError('A day cannot contain more than 24 working hours.'); return; }
    if (existing >= 0) items[existing] = {project, hours}; else items.push({project, hours});
    state.days[activeDate] = items;
    if (!save()) { showError('Unable to save in this browser.'); return; }
    renderDays(); dialog.close();
  });
  submitButton.addEventListener('click', () => {
    state.status = state.status === 'Draft' ? 'Submitted' : 'Draft';
    if (!save()) { state.status = state.status === 'Draft' ? 'Submitted' : 'Draft'; return; }
    renderDays();
  });
  renderDays();
})();
