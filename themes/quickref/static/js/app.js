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


// Journey: on a skill, turn "The Flow" (a heading per step, then Do, Output, Guard) into a step-by-step journey.
// The Markdown stays the single source; without JavaScript the article is unchanged.
(() => {
  const article = document.querySelector('article[data-journey]');
  const flow = article && [...article.querySelectorAll('h2')].find(h => h.nextElementSibling && [...(function* () { for (let n = h.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) yield n; })()].some(n => n.tagName === 'H3' && /^\d+\.\s/.test(n.textContent.trim())));
  if (!flow) return;
  const store = { get: key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }, set: (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} } };
  const stateKey = `qref-journey:${location.pathname}`;
  const viewKey = 'qref-journey-view';

  // 1. read the steps: h3 ... until the next h2
  const nodes = []; for (let n = flow.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) nodes.push(n);
  const steps = []; let current = null;
  nodes.forEach(node => {
    if (node.tagName === 'H3') { const m = node.textContent.trim().match(/^(\d+)\.\s*(.*)$/); current = { id: node.id, num: m ? m[1] : String(steps.length), title: m ? m[2] : node.textContent.trim(), doHtml: '', fields: {} }; steps.push(current); return; }
    if (!current) return;
    const first = node.querySelector?.(':scope > strong');
    if (node.tagName === 'P' && first && /^(Output|Guard|If it fails|New words|Why it matters):$/.test(first.textContent.trim())) {
      let key = null;
      node.childNodes.forEach(child => {
        if (child.nodeType === 1 && child.tagName === 'STRONG' && /^(Output|Guard|If it fails|New words|Why it matters):$/.test(child.textContent.trim())) { key = child.textContent.trim().replace(':', ''); current.fields[key] = ''; }
        else if (key) current.fields[key] += child.nodeType === 1 ? child.outerHTML : child.textContent;
      });
      Object.keys(current.fields).forEach(k => { current.fields[k] = current.fields[k].trim(); });
      return;
    }
    if (!current.doHtml && !current.question && node.tagName === 'P' && node.children.length === 1 && node.firstElementChild.tagName === 'EM' && node.textContent.trim() === node.firstElementChild.textContent.trim()) { current.question = node.firstElementChild.innerHTML; return; }
    current.doHtml += node.outerHTML;
  });
  if (steps.length < 2) return;

  // 1b. help that belongs to a step (front matter step_helpers) is also offered inside that step; the worked example is split per step
  const h2Of = title => [...article.querySelectorAll('h2')].find(h => h.textContent.trim() === title);
  const sectionNodes = h2 => { const out = []; for (let n = h2.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) out.push(n); return out; };
  const movedSections = [];
  const movedIds = [];
  const helperEls = {};
  let helpers = {}; try { helpers = JSON.parse(article.dataset.stepHelpers || '{}'); } catch {}
  Object.entries(helpers).forEach(([num, titles]) => {
    const index = steps.findIndex(s => s.num === num); if (index < 0) return;
    [].concat(titles).forEach(title => {
      const h2 = h2Of(title); if (!h2) return;
      const body = sectionNodes(h2);
      const details = document.createElement('details'); details.className = 'journey-helper';
      details.innerHTML = `<summary>Need help? ${title}</summary><div class="journey-helper-body"></div>`;
      body.forEach(node => { const copy = node.cloneNode(true); copy.querySelectorAll('.copy-code').forEach(b => b.remove()); details.lastElementChild.appendChild(copy); });
      (helperEls[index] = helperEls[index] || []).push(details);
      const wrap = document.createElement('div'); wrap.className = 'moved-section'; h2.before(wrap); wrap.append(h2, ...body); movedSections.push(wrap); movedIds.push(h2.id);
    });
  });
  const exampleH2 = [...article.querySelectorAll('h2')].find(x => /^Worked Example/.test(x.textContent.trim()));
  const exampleTitle = exampleH2 ? exampleH2.textContent.trim().replace(/^Worked Example:?\s*/, '') : '';
  const examples = {};
  const exampleBlock = exampleH2 && sectionNodes(exampleH2).find(n => n.tagName === 'PRE' || n.querySelector?.('pre'));
  const examplePre = exampleBlock && (exampleBlock.tagName === 'PRE' ? exampleBlock : exampleBlock.querySelector('pre'));
  if (examplePre) {
    let key = null;
    examplePre.textContent.split('\n').forEach(line => {
      const m = line.match(/^(\d+)\s+(.+?)\s{2,}(.*)$/);
      if (m) { key = m[1]; examples[key] = m[3].trim(); } else if (key && /^\s+\S/.test(line)) examples[key] += ' ' + line.trim();
    });
  }

  // 2. wrap the original article flow so it can be shown or hidden
  const articleBox = document.createElement('div'); articleBox.className = 'flow-article';
  nodes.forEach(node => articleBox.appendChild(node));
  flow.after(articleBox);

  // 3. state
  const saved = store.get(stateKey) || {};
  const state = { i: Math.min(saved.i || 0, steps.length), outputs: saved.outputs || [], guards: saved.guards || [] };
  const save = () => store.set(stateKey, state);
  const plain = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.trim(); };

  // 4. build the journey
  const box = document.createElement('section'); box.className = 'journey'; box.setAttribute('aria-label', 'Journey');
  flow.after(box);
  const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'text-button journey-toggle';
  const setView = (mode, remember) => { box.hidden = mode !== 'journey'; articleBox.hidden = mode === 'journey'; movedSections.forEach(w => { w.hidden = mode === 'journey'; }); document.querySelectorAll('.toc a').forEach(a => { if (movedIds.includes(a.getAttribute('href').slice(1))) a.closest('li').hidden = mode === 'journey'; }); toggle.textContent = mode === 'journey' ? 'Read as an article' : 'Walk through it as a journey'; if (remember) store.set(viewKey, mode); };
  toggle.addEventListener('click', () => setView(box.hidden ? 'journey' : 'article', true));
  flow.after(toggle);

  const render = () => {
    const done = steps.filter((_, i) => state.guards[i]).length;
    const finished = state.i >= steps.length;
    const step = steps[state.i];
    const rail = steps.map((s, i) => `<li><button type="button" class="journey-node" data-go="${i}"${i === state.i ? ' aria-current="step"' : ''} data-done="${state.guards[i] ? 'true' : 'false'}"><span class="journey-dot">${state.guards[i] ? '✓' : s.num}</span><span class="journey-name">${s.title}</span></button></li>`).join('');
    let card;
    if (finished) {
      const note = steps.map((s, i) => `## ${s.num}. ${s.title}\n${(state.outputs[i] || '').trim() || '(nothing written)'}`).join('\n\n');
      card = `<div class="journey-card"><p class="journey-kicker">Done</p><h3>You walked every step</h3><p>Here is what you wrote. It stays in this browser; copy it to keep it.</p><pre class="journey-note">${note.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre><div class="journey-nav"><button type="button" class="article-action" data-go="${steps.length - 1}">Back</button><button type="button" class="article-action" data-copy-note>Copy note</button><button type="button" class="article-action" data-reset>Start over</button></div></div>`;
    } else {
      const back = [...new Set([...(step.fields.Guard || '').matchAll(/step (\d+)/gi), ...(step.fields['If it fails'] || '').matchAll(/step (\d+)/gi)].map(m => Number(m[1])))].filter(n => n < state.i && steps[n]);
      card = `<div class="journey-card"><p class="journey-kicker">Step ${step.num}</p><h3>${step.title}</h3>
        ${step.question ? `<p class="journey-question">${step.question}</p>` : ''}
        ${step.fields['Why it matters'] ? `<div class="journey-why"><span class="journey-label">Why it matters</span> ${step.fields['Why it matters']}</div>` : ''}
        <div class="journey-do">${step.doHtml}</div>
        ${step.fields['New words'] ? `<p class="journey-words"><span class="journey-label">New words</span> ${step.fields['New words']}</p>` : ''}
        ${examples[step.num] ? `<div class="journey-example"><span class="journey-label">Example${exampleTitle ? ': ' + exampleTitle : ''}</span><p>${examples[step.num].replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p></div>` : ''}
        <div class="journey-helpers"></div>
        ${step.fields.Output ? `<label class="journey-field"><span class="journey-label">Output</span><span class="journey-hint">${step.fields.Output}</span><textarea data-output rows="3" placeholder="Write it here. Stays in this browser only.">${(state.outputs[state.i] || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea></label>` : ''}
        ${step.fields.Guard ? `<div class="journey-guard"><p><span class="journey-label">Guard</span> ${step.fields.Guard}</p><label class="journey-pass"><input type="checkbox" data-guard${state.guards[state.i] ? ' checked' : ''}><span>Passed: I am clear to continue</span></label></div>` : ''}
        ${step.fields['If it fails'] ? `<p class="journey-fail"><strong>If it fails:</strong> ${step.fields['If it fails']}</p>` : ''}
        ${back.length ? `<p class="journey-loop">${back.map(n => `<button type="button" class="text-button" data-go="${n}">↩ Back to step ${steps[n].num}: ${steps[n].title}</button>`).join(' ')}</p>` : ''}
        <div class="journey-nav"><button type="button" class="article-action" data-go="${Math.max(0, state.i - 1)}"${state.i === 0 ? ' disabled' : ''}>Back</button><button type="button" class="article-action journey-next" data-next${step.fields.Guard && !state.guards[state.i] ? ' disabled' : ''}>${state.i === steps.length - 1 ? 'Finish' : 'Continue'}</button><span class="journey-gate">${step.fields.Guard && !state.guards[state.i] ? 'Tick "Passed" to continue' : ''}</span></div></div>`;
    }
    box.innerHTML = `<p class="journey-help">Work through the steps in order. Write each Output, tick <em>Passed</em> when its Guard holds, then continue. Click any step on the left to jump. Your notes stay in this browser.</p><div class="journey-top"><strong>Your journey</strong><div class="journey-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${done}"><span style="width:${Math.round((done / steps.length) * 100)}%"></span></div><span class="journey-count">${done} of ${steps.length} guards passed</span></div><div class="journey-body"><ol class="journey-rail">${rail}</ol>${card}</div>`;
    const slot = box.querySelector('.journey-helpers'); if (slot) (helperEls[state.i] || []).forEach(el => slot.appendChild(el));
  };

  box.addEventListener('click', event => {
    const go = event.target.closest('[data-go]'); const next = event.target.closest('[data-next]');
    if (go) { state.i = Number(go.dataset.go); save(); render(); box.querySelector('.journey-card')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (next && !next.disabled) { state.i += 1; save(); render(); box.querySelector('.journey-top')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (event.target.closest('[data-reset]')) { state.i = 0; state.outputs = []; state.guards = []; save(); render(); }
    else if (event.target.closest('[data-copy-note]')) {
      const note = steps.map((s, i) => `## ${s.num}. ${s.title}\n${(state.outputs[i] || '').trim() || '(nothing written)'}`).join('\n\n');
      navigator.clipboard.writeText(`# ${document.querySelector('.article-header h1')?.textContent || 'Journey'}\n\n${note}\n`).then(() => { event.target.textContent = 'Copied ✓'; }).catch(() => { event.target.textContent = 'Copy failed'; });
    }
  });
  box.addEventListener('input', event => { if (event.target.matches('[data-output]')) { state.outputs[state.i] = event.target.value; save(); } });
  box.addEventListener('change', event => {
    if (!event.target.matches('[data-guard]')) return;
    state.guards[state.i] = event.target.checked; save();
    const next = box.querySelector('[data-next]'); if (next) next.disabled = !event.target.checked;
    const gate = box.querySelector('.journey-gate'); if (gate) gate.textContent = event.target.checked ? '' : 'Tick "Passed" to continue';
    const done = steps.filter((_, i) => state.guards[i]).length;
    box.querySelector('.journey-progress span').style.width = `${Math.round((done / steps.length) * 100)}%`;
    box.querySelector('.journey-count').textContent = `${done} of ${steps.length} guards passed`;
    box.querySelector(`.journey-node[data-go="${state.i}"]`)?.setAttribute('data-done', event.target.checked ? 'true' : 'false');
    const dot = box.querySelector(`.journey-node[data-go="${state.i}"] .journey-dot`); if (dot) dot.textContent = event.target.checked ? '✓' : steps[state.i].num;
  });
  // The text diagram in the overview becomes a route map: every step with its plain question, key steps flagged.
  const keySteps = (article.dataset.keySteps || '').split(',').map(v => v.trim()).filter(Boolean);
  const diagram = [...article.querySelectorAll('pre')].find(pre => /->/.test(pre.textContent) && (pre.compareDocumentPosition(flow) & Node.DOCUMENT_POSITION_FOLLOWING));
  if (diagram) {
    const route = document.createElement('div'); route.className = 'route-wrap';
    route.innerHTML = `<ol class="route" aria-label="The steps at a glance">${steps.map((s, i) => `<li class="route-stop${keySteps.includes(s.num) ? ' route-key' : ''}"><button type="button" data-route-go="${i}"><span class="route-num">${s.num}</span><span class="route-title">${s.title}</span>${s.question ? `<span class="route-q">${s.question}</span>` : ''}${keySteps.includes(s.num) ? '<span class="route-flag">Most mistakes happen here</span>' : ''}</button></li>`).join('')}</ol><p class="route-note">If a guard fails, or you learn something new, go back to the step it names.</p>`;
    diagram.replaceWith(route);
    route.addEventListener('click', event => {
      const stop = event.target.closest('[data-route-go]'); if (!stop) return;
      state.i = Number(stop.dataset.routeGo); save(); setView('journey', true); render();
      box.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }
  document.querySelector('.toc')?.addEventListener('click', event => {
    const link = event.target.closest('a'); if (!link || box.hidden) return;
    const index = steps.findIndex(s => s.id && s.id === link.getAttribute('href').slice(1)); if (index < 0) return;
    event.preventDefault(); state.i = index; save(); render(); box.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  render();
  setView(store.get(viewKey) === 'article' ? 'article' : 'journey', false);
})();

// "Copy command": the install one-liner of a skill.
document.querySelector('[data-copy-install]')?.addEventListener('click', async event => {
  const button = event.currentTarget;
  try { await navigator.clipboard.writeText(document.querySelector('[data-install-command]').textContent); button.textContent = 'Copied ✓'; }
  catch { button.textContent = 'Copy failed'; }
  setTimeout(() => { button.textContent = 'Copy command'; }, 2200);
});
