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

// Cheatsheet pages: one grid of cards, built from the page's own headings. A section (h2) that has topics (h3) becomes a full-width
// heading with a card per topic; a section with no topics is a card itself. Without JavaScript the same text reads in one column.
(() => {
  document.querySelectorAll('[data-sheet]').forEach(root => {
    const items = [...root.children], grid = document.createElement('div'); grid.className = 'sheet-grid';
    const hasTopics = i => { for (let j = i + 1; j < items.length && items[j].tagName !== 'H2'; j++) if (items[j].tagName === 'H3') return true; return false; };
    let card = null, intro = null;
    const newCard = heading => { card = document.createElement('article'); card.className = 'sheet-card'; card.append(heading); grid.append(card); intro = null; };
    items.forEach((el, i) => {
      if (el.tagName === 'H2') {
        if (hasTopics(i)) { el.classList.add('sheet-band'); grid.append(el); card = null; intro = null; }
        else { el.classList.add('sheet-card-title'); newCard(el); }
      } else if (el.tagName === 'H3') { el.classList.add('sheet-card-title'); newCard(el); }
      else if (card) card.append(el);
      else { if (!intro) { intro = document.createElement('div'); intro.className = 'sheet-intro'; grid.append(intro); } intro.append(el); }
    });
    root.replaceChildren(grid); root.setAttribute('data-enhanced', '');
  });
})();
