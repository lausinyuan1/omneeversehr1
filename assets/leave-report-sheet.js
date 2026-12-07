(() => {
  const layout = document.querySelector('.leave-detail-layout');
  const banner = document.querySelector('.leave-application-hero');
  if (!layout || !banner) return;
  const sheet = document.createElement('article');
  sheet.className = 'leave-report-sheet';
  layout.before(sheet);
  sheet.append(banner, layout);
  const progress = layout.querySelector('.leave-detail-progress');
  if (progress) {
    const levels = [...progress.querySelectorAll('li')].map(item => ({
      role: item.querySelector('[class*="_content_"] p')?.textContent.trim() || 'Assigned approver'
    }));
    const heading = document.createElement('h2');
    heading.textContent = 'Approval status';
    const tracker = document.createElement('div');
    tracker.className = 'cr-approval-tracker';
    progress.replaceChildren(heading, tracker);
    window.claimApprovalTimeline.render(tracker, {levels, currentStep: 1});
    const comments = document.createElement('section');
    comments.className = 'leave-sheet-comments';
    comments.innerHTML = '<h2>Comments</h2><div class="leave-comment-list" aria-live="polite"></div><form class="cr-comment-form"><label for="leave-report-comment">Add a comment</label><textarea id="leave-report-comment" rows="2" required placeholder="Write a comment about this leave application…"></textarea><button type="submit">Add comment</button><small>Comments are saved on this browser only.</small></form>';
    progress.before(comments);
    const key = 'leave-report-comments:' + location.pathname;
    let entries = [];
    try { const data = JSON.parse(localStorage.getItem(key) || '[]'); if (Array.isArray(data)) entries = data; } catch {}
    const list = comments.querySelector('.leave-comment-list');
    function renderComments() {
      list.replaceChildren();
      entries.forEach(text => { const p = document.createElement('p'); p.textContent = text; list.append(p); });
    }
    comments.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const input = comments.querySelector('textarea');
      const text = input.value.trim();
      if (!text) return;
      try {
        localStorage.setItem(key, JSON.stringify([...entries, text]));
        entries.push(text); input.value = ''; renderComments();
      } catch { comments.querySelector('small').textContent = 'Unable to save the comment. Please try again.'; }
    });
    renderComments();
  }
  const history = layout.querySelector('.leave-detail-history');
  if (history) {
    const disclosure = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'History';
    history.querySelector('h2')?.remove();
    disclosure.append(summary, ...history.childNodes);
    history.append(disclosure);
  }
  if (!document.body.dataset.teamLeaveKey) {
    const footer = document.createElement('section');
    footer.className = 'leave-sheet-cancel';
    const link = document.createElement('a');
    link.className = 'leave-sheet-cancel-link';
    const fromAll = new URLSearchParams(location.search).get('return') === 'all';
    link.href = fromAll
      ? 'organization--leave-applications--all.html?scope=personal#leave-all-panel'
      : 'organization--leave-applications--schedule.html?view=list#personal-leave-schedule';
    link.textContent = 'Cancel';
    link.addEventListener('click', () => {
      if (!fromAll) try { sessionStorage.setItem('leave-return-to-list', '1'); } catch {}
    });
    footer.append(link);
    layout.append(footer);
  }

})();
