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
  button?.addEventListener('click', () => window.ekCopy(new URL(group.dataset.path, window.location.href).href, { button, done: 'Link to the skill file copied' }));
})();

// "Copy command": the install one-liner of a skill.
document.querySelector('[data-copy-install]')?.addEventListener('click', event => window.ekCopy(document.querySelector('[data-install-command]').textContent, { button: event.currentTarget, done: 'Install command copied' }));

// Trove embeds: the video is loaded from YouTube only when the reader presses play.
document.addEventListener('click', event => {
  const button = event.target.closest?.('[data-load-embed]'); if (!button) return;
  const box = button.closest('.embed'), frame = document.createElement('iframe');
  frame.src = box.dataset.embed; frame.title = box.dataset.title || 'Video'; frame.loading = 'lazy'; frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allow = 'encrypted-media; picture-in-picture; fullscreen'; frame.allowFullscreen = true;
  box.replaceChildren(frame); box.classList.add('is-playing');
});

// A spec page: numbered rules you can link to, the standards keywords picked out, "new" marked, and a checklist you can tick (kept on this device).
(() => {
  const spec = document.querySelector('.spec');
  const sheet = document.querySelector('.spec-sheet');
  if (!spec || !sheet) return;
  const key = `qref:spec:${sheet.dataset.spec}:checked`;

  // Rules: "R-12." at the start of a list item becomes its address, so a rule can be cited and linked.
  let rules = 0;
  spec.querySelectorAll('li > strong:first-child').forEach(strong => {
    const match = /^([RTPSFKQWBHEAMIODN])-(\d+)\.$/.exec(strong.textContent.trim());
    if (!match) return;
    const item = strong.parentElement, link = document.createElement('a');
    const id = `${match[1]}-${match[2]}`;
    item.id = id.toLowerCase(); item.classList.add('rule');
    link.className = 'rule-id'; link.href = `#${id.toLowerCase()}`; link.textContent = id;
    link.setAttribute('aria-label', `Link to rule ${id}`);
    link.addEventListener('click', () => window.ekCopy?.(new URL(link.href).href, { done: `Link to ${id} copied` }));
    strong.replaceWith(link);
    rules++;
  });
  const count = document.querySelector('[data-spec-rules]');
  if (count) count.textContent = rules ? String(rules) : '–';

  // Keywords and the "new" marker, only inside rules.
  const words = /\b(MUST NOT|MUST|SHOULD NOT|SHOULD|MAY)\b/g;
  spec.querySelectorAll('li.rule').forEach(item => {
    item.querySelectorAll('strong').forEach(strong => { if (strong.textContent.trim() === '(new)') { strong.className = 'badge-new'; strong.textContent = 'new'; } });
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT, { acceptNode: node => (node.parentElement.closest('code, a, .badge-new') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      if (!words.test(node.textContent)) return;
      words.lastIndex = 0;
      const fragment = document.createDocumentFragment();
      node.textContent.split(words).forEach(part => {
        if (/^(MUST NOT|MUST|SHOULD NOT|SHOULD|MAY)$/.test(part)) { const kw = document.createElement('span'); kw.className = 'kw'; kw.textContent = part; fragment.append(kw); }
        else fragment.append(part);
      });
      node.replaceWith(fragment);
    });
  });

  // The checklist: tick as you test; the ticks stay in this browser.
  const boxes = [...spec.querySelectorAll('li > input[type=checkbox]')];
  if (boxes.length) {
    let saved = []; try { saved = JSON.parse(localStorage.getItem(key)) || []; } catch { /* no storage */ }
    const progress = document.createElement('div'), label = document.createElement('span'), bar = document.createElement('span'), fill = document.createElement('i'), reset = document.createElement('button');
    progress.className = 'spec-progress'; bar.className = 'bar'; bar.append(fill);
    reset.type = 'button'; reset.className = 'ek-btn ek-btn-sm'; reset.textContent = 'Clear ticks';
    label.setAttribute('role', 'status');
    progress.append(label, bar, reset);
    boxes[0].closest('ul').before(progress);
    const update = () => {
      const done = boxes.filter(box => box.checked).length;
      label.textContent = `${done} of ${boxes.length} checked`;
      fill.style.width = `${(done / boxes.length) * 100}%`;
      try { localStorage.setItem(key, JSON.stringify(boxes.flatMap((box, i) => (box.checked ? [i] : [])))); } catch { /* no storage */ }
    };
    boxes.forEach((box, i) => {
      box.disabled = false;
      box.setAttribute('aria-label', box.parentElement.textContent.trim());
      box.checked = saved.includes(i);
      box.addEventListener('change', () => { box.toggleAttribute('checked', box.checked); update(); });
      box.toggleAttribute('checked', box.checked);
    });
    reset.addEventListener('click', () => { boxes.forEach(box => { box.checked = false; box.removeAttribute('checked'); }); update(); });
    update();
  }

  document.querySelector('[data-copy-spec-link]')?.addEventListener('click', event => window.ekCopy(window.location.href.split('#')[0], { button: event.currentTarget, done: 'Link to this spec copied' }));
  document.querySelector('[data-print-spec]')?.addEventListener('click', () => window.print());
})();
