(() => {
  const form = document.querySelector('.timesheet-comment-form');
  if (!form) return;

  const list = document.querySelector('.timesheet-comment-list');
  const input = form.querySelector('textarea');
  const note = form.querySelector('small');
  const month = new URLSearchParams(location.search).get('month');
  const key = `timesheet-comments:${location.pathname}${month ? ':' + month : ''}`;
  let comments = [];

  try {
    const saved = JSON.parse(omneeWorkspace.local.getItem(key) || '[]');
    if (Array.isArray(saved)) comments = saved.filter(entry => entry && typeof entry.text === 'string');
  } catch { /* Ignore invalid saved data. */ }

  function render() {
    list.replaceChildren();
    for (const entry of comments) {
      const row = document.createElement('article');
      const name = document.createElement('strong');
      const text = document.createElement('p');
      name.textContent = entry.name || 'You';
      text.textContent = entry.text;
      row.append(name, text);
      list.append(row);
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    const entry = {
      name: document.querySelector('.sidebar-profile strong')?.textContent.trim() || 'You',
      text
    };
    try {
      omneeWorkspace.local.setItem(key, JSON.stringify([...comments, entry]));
      comments.push(entry);
      input.value = '';
      render();
    } catch {
      note.textContent = 'Unable to save this comment in your browser. Please try again.';
    }
  });

  render();
})();
