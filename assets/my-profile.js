const sections = document.querySelectorAll('.personal nav button');
for (const tab of sections) {
  tab.addEventListener('click', () => {
    for (const item of sections) {
      item.setAttribute('aria-pressed', String(item === tab));
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== tab;
    }
  });
}
document.getElementById('exit-demo').addEventListener('click', () => {
  if (!confirm('Sign out of this demo? Unsaved changes in this tab will be lost.')) return;
  for (const key of Object.keys(sessionStorage)) {
    if (/^omnee/i.test(key)) sessionStorage.removeItem(key);
  }
  sessionStorage.setItem('omnee.signedOut', '1');
  location.replace('signed-out.html');
});
