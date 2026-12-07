/* Each report supplies its own attachment records: {name, url}. */
(() => {
  document.querySelectorAll('.cr-attachment-data').forEach(source => {
    const list = source.parentElement.querySelector('.cr-attachment-list');
    let files;
    try { files = JSON.parse(source.textContent); } catch { return; }
    if (!Array.isArray(files)) return;
    const rows = [];
    files.forEach(file => {
      if (!file || typeof file.url !== 'string' || !file.name) return;
      let url;
      try { url = new URL(file.url, location.href); } catch { return; }
      if (!['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) return;
      const row = document.createElement('div');
      row.className = 'cr-attachment-row';
      const name = document.createElement('span');
      name.textContent = file.name;
      const link = document.createElement('a');
      link.href = url.href;
      link.download = file.name;
      link.textContent = 'Download';
      link.setAttribute('aria-label', `Download ${file.name}`);
      row.append(name, link);
      rows.push(row);
    });
    if (rows.length) list.replaceChildren(...rows);
  });
})();
