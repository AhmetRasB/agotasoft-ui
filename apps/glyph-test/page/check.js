// Checks that the fonts really loaded and cover the Turkish glyphs. No innerHTML.
const SAMPLE = 'ğĞşŞİıçÇöÖüÜ₺−';
const FAMILIES = ['Inter Variable', 'Geist Mono Variable', 'JetBrains Mono Variable'];

async function check() {
  const list = document.getElementById('status');
  for (const family of FAMILIES) {
    const font = `16px "${family}"`;
    let ok = false;
    try {
      const faces = await document.fonts.load(font, SAMPLE);
      ok = faces.length > 0 && document.fonts.check(font, SAMPLE);
    } catch { ok = false; }
    const li = document.createElement('li');
    li.className = ok ? 'ok' : 'missing';
    li.textContent = `${ok ? '✓' : '✗'} ${family}: ${ok ? 'loaded, Turkish glyphs covered' : 'not loaded'}`;
    list.append(li);
  }
  document.documentElement.dataset.fonts = 'ready';
}
check();
