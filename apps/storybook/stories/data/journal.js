// Fictional journal lines for desk-screen stories; deterministic, so visual baselines stay stable.
const accounts = [
  ['100.01', 'Merkez Kasa'],
  ['102.01', 'Ziraat Bankası TL'],
  ['120.01', 'Şimşek Gıda A.Ş.'],
  ['120.02', 'Çınar Yapı Ltd.'],
  ['120.03', 'Ilgaz Turizm'],
  ['320.01', 'İpek Tekstil'],
  ['391.01', 'Hesaplanan KDV'],
  ['600.01', 'Yurt İçi Satışlar'],
  ['770.01', 'Genel Yönetim Giderleri'],
];
const texts = ['Satış faturası', 'Tahsilat', 'Ödeme', 'Kira gideri', 'İade faturası', 'Masraf fişi'];

/** `count` journal lines; the same index always gives the same line. */
export const makeJournal = (count) => Array.from({ length: count }, (_, i) => {
  const [code, name] = accounts[(i * 7) % accounts.length];
  const cents = ((i * 7919) % 250000) + 1000;
  const debit = i % 3 !== 1;
  const amount = (cents / 100).toFixed(2);
  return {
    id: `Y-${String(1001 + i)}`,
    date: `2026-12-${String(1 + (i % 9)).padStart(2, '0')}`,
    code,
    name,
    text: `${texts[i % texts.length]} ${String(140 + i).padStart(4, '0')}`,
    debit: debit ? amount : null,
    credit: debit ? null : amount,
  };
});

export const journal = makeJournal(60);
