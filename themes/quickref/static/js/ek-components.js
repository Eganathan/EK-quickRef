/* Shared interactive components for the eknath sites. Generated copies: do not edit them, edit shared/site-theme/ek-components.js.
 *
 * A component is written in Markdown as a fenced code block whose language is the component name and whose content is data (YAML).
 * A Hugo render hook (shared/hugo/_markup/render-codeblock-<name>.html) turns the block into a custom element with a plain,
 * useful fallback inside it. This file upgrades the element. Without JavaScript, the fallback stays.
 *
 *   <ek-lookup>  type a number, get the answer for its range        (rows with max, answer, note)
 *   <ek-finder>  tick what you notice, get ranked suggestions       (signals with label and try)
 *   <ek-router> "where are you right now?": pick a situation, get the step to start at   (options with label, step, say, go)
 *   <ek-loop>    a loop diagram: start steps, a ring of steps that repeat, end steps   (start, ring, end with n, label, go)
 *   <ek-healthcheck>  a checklist grouped into pillars with a score per pillar and a fix-first list   (pillars with name, why, checks)
 *   <ek-draftcheck>   paste a Markdown draft; it flags missing lead-ins, forward references, long sentences and weak links
 *
 * The UI is rebuilt from data-config every time the element is connected, so a cloned or moved element works too.
 */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const config = el => { try { return JSON.parse(el.dataset.config || ''); } catch { return null; } };
  let counter = 0;

  // "10^5", "1e5", "100,000" and "100000" all mean the same number
  const toNumber = text => {
    const t = String(text).trim().toLowerCase().replace(/[,\s]/g, '');
    const power = t.match(/^(\d+(?:\.\d+)?)\^(\d+)$/);
    if (power) return Math.pow(Number(power[1]), Number(power[2]));
    const value = Number(t);
    return t !== '' && Number.isFinite(value) ? value : NaN;
  };

  class EkLookup extends HTMLElement {
    connectedCallback() {
      const cfg = config(this); if (!cfg || !Array.isArray(cfg.rows)) return;
      const id = `ek-lookup-${++counter}`;
      const rows = cfg.rows.map(r => ({ ...r, max: toNumber(r.max) }));
      const headers = cfg.headers || ['Limit', 'Answer'];
      const cell = r => `<strong>${esc(r.answer)}</strong>${r.note ? `, ${esc(r.note)}` : ''}`;
      this.innerHTML = `<div class="ek-tool">
        ${cfg.title ? `<p class="ek-tool-title">${esc(cfg.title)}</p>` : ''}
        <label class="ek-tool-field" for="${id}"><span>${esc(cfg.label || 'Enter a number')}</span>
          <input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${esc(cfg.placeholder || 'for example 100000 or 10^5')}"></label>
        <p class="ek-tool-result" aria-live="polite">${esc(cfg.hint || 'Type a number to see its row highlighted.')}</p>
        <div class="ek-tool-table"><table><thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>
          ${rows.map((r, i) => `<tr data-row="${i}"><td>${esc(r.limit)}</td><td>${cell(r)}</td></tr>`).join('')}
          ${cfg.above ? `<tr data-row="above"><td>${esc(cfg.aboveLabel || 'Above that')}</td><td>${cell(cfg.above)}</td></tr>` : ''}
        </tbody></table></div></div>`;
      const input = this.querySelector('input'); const result = this.querySelector('.ek-tool-result');
      input.addEventListener('input', () => {
        const value = toNumber(input.value);
        this.querySelectorAll('tr[data-row]').forEach(tr => tr.classList.remove('ek-hit'));
        if (Number.isNaN(value)) { result.textContent = input.value.trim() ? 'That is not a number I can read. Try 100000 or 10^5.' : (cfg.hint || 'Type a number to see its row highlighted.'); return; }
        let index = rows.findIndex(r => value <= r.max);
        const hit = index >= 0 ? rows[index] : cfg.above; if (index < 0) index = 'above';
        if (!hit) { result.textContent = 'No row for that number.'; return; }
        this.querySelector(`tr[data-row="${index}"]`)?.classList.add('ek-hit');
        result.innerHTML = `${esc(cfg.resultPrefix || 'For')} <strong>${esc(input.value.trim())}</strong>: ${cell(hit)}`;
      });
    }
  }

  class EkFinder extends HTMLElement {
    connectedCallback() {
      const cfg = config(this); if (!cfg || !Array.isArray(cfg.signals)) return;
      const id = `ek-finder-${++counter}`;
      this.innerHTML = `<div class="ek-tool">
        ${cfg.title ? `<p class="ek-tool-title">${esc(cfg.title)}</p>` : ''}
        <fieldset class="ek-tool-signals"><legend class="ek-tool-hint">${esc(cfg.legend || 'Tick everything you notice.')}</legend>
          ${cfg.signals.map((s, i) => `<label class="ek-tool-check" for="${id}-${i}"><input type="checkbox" id="${id}-${i}" data-i="${i}"><span>${esc(s.label)}</span></label>`).join('')}
        </fieldset>
        <div class="ek-tool-result" aria-live="polite"></div></div>`;
      const result = this.querySelector('.ek-tool-result');
      const update = () => {
        const counts = new Map();
        this.querySelectorAll('input:checked').forEach(box => (cfg.signals[Number(box.dataset.i)].try || []).forEach(t => counts.set(t, (counts.get(t) || 0) + 1)));
        if (!counts.size) { result.innerHTML = `<p class="ek-tool-hint">${esc(cfg.empty || 'Suggestions appear here.')}</p>`; return; }
        const ranked = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
        result.innerHTML = `<p class="ek-tool-hint">${esc(cfg.resultTitle || 'Try these, best match first:')}</p><ol class="ek-tool-list">${ranked.map(([name, n]) => `<li><strong>${esc(name)}</strong>${n > 1 ? ` <span class="ek-tool-count">matches ${n} things you noticed</span>` : ''}</li>`).join('')}</ol>`;
      };
      this.addEventListener('change', update);
      update();
    }
  }


  // "Where are you right now?": a non-linear way into a page. Pick a situation, get the step to start at.
  class EkRouter extends HTMLElement {
    connectedCallback() {
      const cfg = config(this); if (!cfg || !Array.isArray(cfg.options)) return;
      this.innerHTML = `<div class="ek-tool">
        ${cfg.title ? `<p class="ek-tool-title">${esc(cfg.title)}</p>` : ''}
        <p class="ek-tool-hint">${esc(cfg.legend || 'Pick what sounds like you.')}</p>
        <div class="ek-router-options" role="group" aria-label="${esc(cfg.title || 'Choose your situation')}">
          ${cfg.options.map((o, i) => `<button type="button" class="ek-router-option" data-i="${i}" aria-pressed="false">${esc(o.label)}</button>`).join('')}
        </div>
        <div class="ek-router-answer" aria-live="polite"></div></div>`;
      const answer = this.querySelector('.ek-router-answer');
      this.addEventListener('click', event => {
        const button = event.target.closest('.ek-router-option'); if (!button) return;
        this.querySelectorAll('.ek-router-option').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        const o = cfg.options[Number(button.dataset.i)];
        answer.innerHTML = `<div class="ek-router-card">${o.step ? `<p class="ek-router-step">Start at ${esc(o.step)}</p>` : ''}<p>${esc(o.say || '')}</p>${o.go ? `<a class="ek-button" href="${esc(o.go)}">Go to ${esc(o.step || 'it')}</a>` : ''}</div>`;
      });
    }
  }

  // A loop diagram: steps before the loop, a ring of steps you go round again, and steps after. Nodes link to their sections.
  class EkLoop extends HTMLElement {
    connectedCallback() {
      const cfg = config(this); if (!cfg || !Array.isArray(cfg.ring) || cfg.ring.length < 3) return;
      const id = `ek-loop-${++counter}`; const ring = cfg.ring; const n = ring.length;
      const cx = 220, cy = 150, R = 92, r = 19;
      const angle = i => -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const point = (a, radius) => [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
      const gap = (r + 7) / R;
      const arcs = ring.map((_, i) => { const [x1, y1] = point(angle(i) + gap, R); const [x2, y2] = point(angle(i + 1) - gap, R); return `<path class="ek-loop-arc" d="M${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}" marker-end="url(#${id}-arrow)"/>`; }).join('');
      const nodes = ring.map((node, i) => {
        const a = angle(i); const [x, y] = point(a, R); const [lx, ly] = point(a, R + r + 12); const side = Math.cos(a);
        const anchor = side > 0.3 ? 'start' : side < -0.3 ? 'end' : 'middle';
        const body = `<circle class="ek-loop-node" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/><text class="ek-loop-n" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${esc(node.n ?? i + 1)}</text><text class="ek-loop-label" x="${lx.toFixed(1)}" y="${(ly + (Math.sin(a) > 0.5 ? 12 : Math.sin(a) < -0.5 ? -2 : 4)).toFixed(1)}" text-anchor="${anchor}">${esc(node.label)}</text>`;
        return node.go ? `<a href="${esc(node.go)}"><title>${esc(node.label)}</title>${body}</a>` : `<g>${body}</g>`;
      }).join('');
      const center = String(cfg.center || '').split('|').map((line, i, all) => `<text class="ek-loop-center" x="${cx}" y="${cy + (i - (all.length - 1) / 2) * 15 + 4}" text-anchor="middle">${esc(line.trim())}</text>`).join('');
      const chip = (c, i, kind) => `<li class="ek-loop-chip">${c.go ? `<a href="${esc(c.go)}">` : '<span>'}<b>${esc(c.n ?? '')}</b> ${esc(c.label)}${c.go ? '</a>' : '</span>'}</li>`;
      const side = (list, title) => list && list.length ? `<div class="ek-loop-side"><p class="ek-tool-hint">${esc(title)}</p><ol>${list.map(chip).join('')}</ol></div>` : '<div class="ek-loop-side"></div>';
      this.innerHTML = `<div class="ek-tool ek-loop">
        ${cfg.title ? `<p class="ek-tool-title">${esc(cfg.title)}</p>` : ''}
        <div class="ek-loop-grid">${side(cfg.start, cfg.startTitle || 'Before the loop')}
          <svg viewBox="0 0 440 300" role="img" aria-label="${esc(cfg.title || 'Loop diagram')}"><defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ek-loop-head"/></marker></defs>${arcs}${nodes}${center}</svg>
          ${side(cfg.end, cfg.endTitle || 'When it holds')}</div></div>`;
    }
  }

  // A checklist grouped into pillars, scored per pillar, with a short fix-first list and a copyable report.
  class EkHealthcheck extends HTMLElement {
    connectedCallback() {
      const cfg = config(this); if (!cfg || !Array.isArray(cfg.pillars)) return;
      const key = `ek-health:${location.pathname}:${cfg.title || ''}`;
      let saved = []; try { saved = JSON.parse(localStorage.getItem(key)) || []; } catch {}
      const total = cfg.pillars.reduce((sum, p) => sum + p.checks.length, 0);
      const id = `ek-health-${++counter}`;
      this.innerHTML = `<div class="ek-tool ek-health">
        ${cfg.title ? `<p class="ek-tool-title">${esc(cfg.title)}</p>` : ''}
        <p class="ek-tool-hint">${esc(cfg.legend || 'Tick what is already true of your article.')}</p>
        <div class="ek-health-grid">${cfg.pillars.map((p, pi) => `<fieldset class="ek-health-pillar" data-p="${pi}"><legend>${esc(p.name)}</legend>
          ${p.why ? `<p class="ek-tool-hint">${esc(p.why)}</p>` : ''}
          <div class="ek-health-bar" aria-hidden="true"><span></span></div><p class="ek-health-score"></p>
          ${p.checks.map((c, ci) => `<label class="ek-tool-check" for="${id}-${pi}-${ci}"><input type="checkbox" id="${id}-${pi}-${ci}" data-key="${pi}.${ci}"${saved.includes(`${pi}.${ci}`) ? ' checked' : ''}><span>${esc(c)}</span></label>`).join('')}</fieldset>`).join('')}</div>
        <div class="ek-health-summary" aria-live="polite"></div>
        <p class="ek-health-actions"><button type="button" class="ek-button" data-copy>Copy report</button> <button type="button" class="ek-button ek-button-quiet" data-reset>Reset</button></p></div>`;
      const boxes = [...this.querySelectorAll('input[type=checkbox]')];
      const summary = this.querySelector('.ek-health-summary');
      const update = () => {
        const on = boxes.filter(b => b.checked).map(b => b.dataset.key);
        try { localStorage.setItem(key, JSON.stringify(on)); } catch {}
        const ratios = cfg.pillars.map((p, pi) => {
          const done = p.checks.filter((_, ci) => on.includes(`${pi}.${ci}`)).length;
          const el = this.querySelector(`.ek-health-pillar[data-p="${pi}"]`);
          el.querySelector('.ek-health-bar span').style.width = `${Math.round((done / p.checks.length) * 100)}%`;
          el.querySelector('.ek-health-score').textContent = `${done} of ${p.checks.length}`;
          return done / p.checks.length;
        });
        const weakest = ratios.indexOf(Math.min(...ratios));
        const todo = cfg.pillars[weakest].checks.filter((_, ci) => !on.includes(`${weakest}.${ci}`)).slice(0, 3);
        summary.innerHTML = on.length === total ? `<p><strong>All ${total} checks are ticked.</strong> Now read it as a stranger.</p>` : `<p><strong>${on.length} of ${total} checks.</strong> Weakest pillar: <strong>${esc(cfg.pillars[weakest].name)}</strong>. Fix first:</p><ul>${todo.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
      };
      this.addEventListener('change', update);
      this.querySelector('[data-reset]').addEventListener('click', () => { boxes.forEach(b => { b.checked = false; }); update(); });
      this.querySelector('[data-copy]').addEventListener('click', async event => {
        const on = boxes.filter(b => b.checked).map(b => b.dataset.key);
        const report = `# ${cfg.title || 'Health check'}\n\n` + cfg.pillars.map((p, pi) => `## ${p.name}\n` + p.checks.map((c, ci) => `- [${on.includes(`${pi}.${ci}`) ? 'x' : ' '}] ${c}`).join('\n')).join('\n\n') + '\n';
        try { await navigator.clipboard.writeText(report); event.target.textContent = 'Copied ✓'; } catch { event.target.textContent = 'Copy failed'; }
        setTimeout(() => { event.target.textContent = 'Copy report'; }, 2000);
      });
      update();
    }
  }

  // Paste a Markdown draft; find the junctions that most often lose a reader. It finds some problems, not all.
  class EkDraftcheck extends HTMLElement {
    connectedCallback() {
      const cfg = config(this) || {};
      const id = `ek-draft-${++counter}`;
      this.innerHTML = `<div class="ek-tool ek-draft">
        ${cfg.title ? `<p class="ek-tool-title">${esc(cfg.title)}</p>` : ''}
        <label class="ek-tool-field ek-draft-field" for="${id}"><span>${esc(cfg.label || 'Paste your Markdown draft')}</span>
          <textarea id="${id}" rows="8" placeholder="${esc(cfg.placeholder || '# Title\\n\\nParagraphs, lists and headings...')}"></textarea></label>
        <p><button type="button" class="ek-button" data-check>Check my draft</button> <span class="ek-tool-hint">Runs in your browser. Nothing is sent anywhere.</span></p>
        <div class="ek-draft-result" aria-live="polite"></div></div>`;
      const area = this.querySelector('textarea'); const out = this.querySelector('.ek-draft-result');
      this.querySelector('[data-check]').addEventListener('click', () => { out.innerHTML = this.constructor.report(area.value); });
    }
    static report(text) {
      if (!text.trim()) return '<p class="ek-tool-hint">Paste a draft first.</p>';
      const lines = text.split('\n'); const found = []; const add = (rule, line, msg) => found.push({ rule, line, msg });
      const isBlock = l => /^\s*([-*+]\s|\d+[.)]\s)/.test(l) || /^\s*\|.*\|/.test(l) || /^\s*(```|~~~)/.test(l);
      const headings = []; let fenced = false;
      lines.forEach((l, i) => { if (/^\s*(```|~~~)/.test(l)) fenced = !fenced; if (!fenced) { const m = l.match(/^(#{1,6})\s+(.*\S)\s*$/); if (m) headings.push({ line: i, title: m[2].replace(/[*_`]/g, ''), level: m[1].length }); } });
      const next = i => { for (let j = i + 1; j < lines.length; j++) if (lines[j].trim()) return j; return -1; };
      headings.forEach(h => { const j = next(h.line); if (j > -1 && isBlock(lines[j])) add('A section opens with no sentence', h.line + 1, `"${h.title}" goes straight into a list, table or code block. Add a sentence that says what it is and why it is there.`); });
      const numbered = new Map(); headings.forEach(h => { const m = h.title.match(/^(?:step\s+)?(\d+)[.):]\s/i); if (m) numbered.set(m[1], h.line); });
      lines.forEach((l, i) => { if (/^#{1,6}\s/.test(l)) return; for (const m of l.matchAll(/\bstep\s+(\d+)\b/gi)) { const at = numbered.get(m[1]); if (at !== undefined && at > i) add('Used before it is introduced', i + 1, `Mentions step ${m[1]} before step ${m[1]} is introduced (line ${at + 1}).`); } });
      headings.forEach(h => { if (h.title.split(/\s+/).length < 2 || h.title.length < 8) return; const re = new RegExp(h.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); for (let i = 0; i < h.line; i++) { if (/^#{1,6}\s/.test(lines[i])) continue; if (re.test(lines[i])) { add('Used before it is introduced', i + 1, `Mentions "${h.title}" before that section starts (line ${h.line + 1}). If a reader has not met it yet, introduce it here or move it.`); break; } } });
      let long = 0; lines.forEach((l, i) => { if (/^\s*(#|```|~~~|\|)/.test(l) || isBlock(l) && /^\s*\|/.test(l)) return; l.split(/(?<=[.!?])\s+/).forEach(sentence => { const words = sentence.trim().split(/\s+/).filter(Boolean).length; if (words > 30 && long < 5) { long++; add('A long sentence', i + 1, `${words} words: "${sentence.trim().slice(0, 70)}…" Split it.`); } }); });
      lines.forEach((l, i) => { if (/\[(here|click here|this link|link|read more)\]\(/i.test(l)) add('A link that says nothing', i + 1, 'The link text should say where it leads or why to follow it, not "here".'); });
      const words = text.trim().split(/\s+/).length; if (!headings.length && words > 200) add('No headings', 1, `${words} words and no headings. Headings help a reader see where they are.`);
      if (!found.length) return `<p><strong>No problems found by these checks.</strong> They catch some junctions, not all: still read it as a stranger.</p>`;
      const groups = new Map(); found.forEach(f => { if (!groups.has(f.rule)) groups.set(f.rule, []); groups.get(f.rule).push(f); });
      return `<p><strong>${found.length} thing${found.length === 1 ? '' : 's'} to look at.</strong> These checks find some junctions, not all.</p>` + [...groups].map(([rule, items]) => `<h4 class="ek-draft-rule">${esc(rule)} <span class="ek-tool-count">${items.length}</span></h4><ul class="ek-draft-list">${items.map(f => `<li><span class="ek-tool-count">line ${f.line}</span> ${esc(f.msg)}</li>`).join('')}</ul>`).join('');
    }
  }

  const define = (name, element) => { if (!customElements.get(name)) customElements.define(name, element); };
  define('ek-lookup', EkLookup);
  define('ek-finder', EkFinder);
  define('ek-router', EkRouter);
  define('ek-loop', EkLoop);
  define('ek-healthcheck', EkHealthcheck);
  define('ek-draftcheck', EkDraftcheck);
})();
