// Design audit (ADR-0001 D9, D10, D12): measurable rules that keep screens from drifting into a generic template
// look. Runs in the browser on any page, so the same check works on Storybook stories and on product screens:
//
//   import { auditPage } from '@agotasoft-storybook/e2e/design-audit.mjs'   // or copy this file
//   const findings = await auditPage(page, { root: 'main' });
//
// Each finding names the rule, the element (a short CSS path) and the value it found.

/** Allowed values. Font sizes are px at the default 16 px root. */
export const RULES = {
  fontSizes: [12, 13, 14, 15, 20, 28],
  fontWeights: [400, 500, 600],
  radii: [0, 4, 6, 8],
  fonts: ['Inter Variable', 'Inter', 'Geist Mono Variable', 'Geist Mono', 'JetBrains Mono Variable'],
  /** Shadows only on overlays (D12). */
  shadowRoles: ['dialog', 'alertdialog', 'menu', 'listbox', 'tooltip', 'status', 'alert'],
};

/** Runs the audit inside the page. `root` limits it to a subtree (default: the whole body). */
export async function auditPage(page, { root = 'body', rules = RULES } = {}) {
  return page.evaluate(
    ({ root, rules }) => {
      const out = [];
      const seen = new Set();
      const path = (el) => {
        const parts = [];
        for (let e = el; e && e.nodeType === 1 && parts.length < 4; e = e.parentElement) {
          let p = e.localName;
          if (e.id) p += `#${e.id}`;
          else if (e.getAttribute('role')) p += `[role=${e.getAttribute('role')}]`;
          else if (e.dataset.testid) p += `[data-testid=${e.dataset.testid}]`;
          parts.unshift(p);
          if (e.id) break;
        }
        return parts.join(' > ');
      };
      const add = (rule, el, value) => {
        const key = `${rule}|${value}|${path(el)}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push({ rule, value, element: path(el) });
      };
      const overlay = (el) => {
        for (let e = el; e; e = e.parentElement) {
          if (rules.shadowRoles.includes(e.getAttribute?.('role'))) return true;
          if (e.localName === 'dialog' || e.matches?.('[popover], [data-overlay]')) return true;
          // Fixed layers float above the page (toasts, menus portaled to the body).
          if (getComputedStyle(e).position === 'fixed') return true;
        }
        return false;
      };
      const hasText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const base = document.querySelector(root) ?? document.body;
      for (const el of [base, ...base.querySelectorAll('*')]) {
        if (el.closest('svg') && el.localName !== 'svg') continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        if (hasText(el)) {
          const size = Math.round(parseFloat(cs.fontSize) * 10) / 10;
          if (!rules.fontSizes.includes(size)) add('font-size', el, `${size}px`);
          const weight = Number(cs.fontWeight);
          if (!rules.fontWeights.includes(weight)) add('font-weight', el, String(weight));
          const family = cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
          if (!rules.fonts.includes(family)) add('font-family', el, family);
        }
        for (const corner of ['borderTopLeftRadius', 'borderBottomRightRadius']) {
          const v = cs[corner];
          if (v.endsWith('%')) continue;
          const px = parseFloat(v);
          // Pills and circles (radius >= half the height) are allowed: dots, avatars, toggles.
          if (!rules.radii.includes(Math.round(px)) && px < Math.min(r.width, r.height) / 2) add('border-radius', el, v);
        }
        if (cs.backgroundImage.includes('gradient')) add('gradient', el, cs.backgroundImage.slice(0, 60));
        if (cs.boxShadow !== 'none' && !overlay(el)) {
          // Focus rings and 1 px hairlines drawn with box-shadow are fine; elevation is not.
          // Tailwind leaves transparent placeholder shadows; only visible layers count.
          const visible = cs.boxShadow
            .split(/,(?![^(]*\))/)
            .filter((l) => !/rgba\([^)]*,\s*0\)|transparent/.test(l))
            .map((l) => [...l.matchAll(/(-?\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1])))
            .filter((n) => (n[2] ?? 0) > 1);
          if (visible.length) add('shadow', el, cs.boxShadow.slice(0, 80));
        }
      }
      return out;
    },
    { root, rules },
  );
}
