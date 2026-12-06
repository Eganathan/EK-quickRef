(() => {
  document.querySelectorAll('[data-enhanced]').forEach(element => { element.hidden = false; });
  const panels = [...document.querySelectorAll('[data-area-panel]')];

  // Search works inside one scope: an area panel on the landing page, or the whole page on a collection page.
  const initSearch = root => {
    const input = root.querySelector('[data-search]');
    if (!input) return;
    const cards = [...root.querySelectorAll('[data-reference]')];
    const groups = [...root.querySelectorAll('.reference-group')];
    const bar = root.querySelector('.library-toolbar');
    const word = n => (n === 1 ? (bar?.dataset.nounOne || 'reference') : (bar?.dataset.noun || 'references'));
    const update = () => {
      const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let count = 0;
      cards.forEach(card => {
        card.hidden = !terms.every(term => card.dataset.searchText.toLowerCase().includes(term));
        if (!card.hidden) count++;
      });
      groups.forEach(group => {
        const visible = [...group.querySelectorAll('[data-reference]')].filter(card => !card.hidden).length;
        group.hidden = visible === 0;
        const label = group.querySelector('[data-group-count]');
        if (label) label.textContent = `${visible} ${word(visible)}`;
      });
      const result = root.querySelector('[data-results]');
      if (result) result.textContent = `${count} ${word(count)}${terms.length ? ' found' : ''}`;
      const empty = root.querySelector('[data-empty]');
      if (empty) empty.hidden = count > 0;
    };
    input.addEventListener('input', update);
    root.querySelector('[data-reset]')?.addEventListener('click', () => { input.value = ''; update(); input.focus(); });
    update();
  };
  (panels.length ? panels : [document]).forEach(initSearch);

  // One landing page, two areas: the switch flips panels in place and keeps the address bar in step.
  const links = [...document.querySelectorAll('.ek-area[data-area]')];
  if (panels.length && links.length) {
    const show = (key, animate) => {
      panels.forEach(panel => {
        const open = panel.dataset.areaPanel === key;
        panel.hidden = !open;
        if (open && animate) { panel.classList.remove('entered'); void panel.offsetWidth; panel.classList.add('entered'); }
      });
      links.forEach(link => (link.dataset.area === key ? link.setAttribute('aria-current', 'page') : link.removeAttribute('aria-current')));
      const title = panels.find(panel => !panel.hidden)?.dataset.title;
      if (title) document.title = title;
    };
    links.forEach(link => link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if (link.getAttribute('aria-current') === 'page') return;
      show(link.dataset.area, true);
      history.pushState({ area: link.dataset.area }, '', link.href);
    }));
    window.addEventListener('popstate', () => {
      const match = links.find(link => new URL(link.href).pathname === window.location.pathname);
      show(match ? match.dataset.area : panels[0].dataset.areaPanel, true);
    });
  }
})();

// "Copy link": put the absolute URL of this page's skill file on the clipboard.
(() => {
  const group = document.querySelector('[data-article-actions]');
  const button = group?.querySelector('[data-copy-link]');
  if (!button) return;
  const label = button.textContent;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(new URL(group.dataset.path, window.location.href).href);
      button.textContent = 'Copied ✓';
    } catch (error) {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => { button.textContent = label; }, 2200);
  });
})();


// "Copy command": the install one-liner of a skill.
document.querySelector('[data-copy-install]')?.addEventListener('click', async event => {
  const button = event.currentTarget;
  try { await navigator.clipboard.writeText(document.querySelector('[data-install-command]').textContent); button.textContent = 'Copied ✓'; }
  catch { button.textContent = 'Copy failed'; }
  setTimeout(() => { button.textContent = 'Copy command'; }, 2200);
});

// Trove embeds: the video is loaded from YouTube only when the reader presses play.
document.addEventListener('click', event => {
  const button = event.target.closest?.('[data-load-embed]'); if (!button) return;
  const box = button.closest('.embed'), frame = document.createElement('iframe');
  frame.src = box.dataset.embed; frame.title = box.dataset.title || 'Video'; frame.loading = 'lazy'; frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allow = 'encrypted-media; picture-in-picture; fullscreen'; frame.allowFullscreen = true;
  box.replaceChildren(frame); box.classList.add('is-playing');
});
