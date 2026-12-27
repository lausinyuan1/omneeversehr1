(() => {
  const panel = document.getElementById('personal-timesheets');
  const details = document.getElementById('personal-timesheet-details');
  if (!panel || !details) return;

  panel.addEventListener('click', event => {
    const view = event.target.closest('[data-view-timesheet]');
    if (view) {
      const row = view.closest('tr');
      const cells = row.querySelectorAll('td');
      document.getElementById('personal-timesheet-detail-title').textContent = `${row.dataset.period} timesheet`;
      document.getElementById('personal-detail-status').textContent = row.dataset.status;
      document.getElementById('personal-detail-hours').textContent = cells[1].textContent.trim();
      document.getElementById('personal-detail-progress').textContent = cells[2].textContent.trim();
      document.getElementById('personal-detail-projects').textContent = cells[3].textContent.trim();
      details.showModal();
      return;
    }

    const edit = event.target.closest('[data-edit-timesheet]');
    if (!edit) return;
    const month = edit.dataset.editTimesheet;
    document.querySelector('[data-new-timesheet]')?.click();
    const picker = document.getElementById('month-dialog');
    const input = document.getElementById('ts-month');
    const form = document.getElementById('month-form');
    if (!picker?.open || !input || !form) return;
    input.value = month;
    form.requestSubmit();

  });

  details.querySelectorAll('[data-close-personal-details]').forEach(button => {
    button.addEventListener('click', () => details.close());
  });
})();
