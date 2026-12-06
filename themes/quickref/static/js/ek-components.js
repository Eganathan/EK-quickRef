/* Shared interactive components for the eknath sites. Generated copies: do not edit them, edit shared/site-theme/ek-components.js.
 *
 * A component is written in Markdown as a fenced code block whose language is the component name and whose content is data (YAML).
 * A Hugo render hook (shared/hugo/_markup/render-codeblock-<name>.html) turns the block into a custom element with a plain,
 * useful fallback inside it. This file upgrades the element. Without JavaScript, the fallback stays.
 *
 *   <ek-lookup>  type a number, get the answer for its range        (rows with max, answer, note)
 *   <ek-finder>  tick what you notice, get ranked suggestions       (signals with label and try)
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

  const define = (name, element) => { if (!customElements.get(name)) customElements.define(name, element); };
  define('ek-lookup', EkLookup);
  define('ek-finder', EkFinder);
})();
