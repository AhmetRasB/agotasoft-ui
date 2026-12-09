import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatMoney, formatNumber, formatPercent, formatDate, formatDateTime, searchKey, collator } from '../dist/format.js';

const MINUS = '−';

test('money: ₺1.234,56, negative with U+2212 and no parentheses (D7)', () => {
  assert.equal(formatMoney(1234.56), '₺1.234,56');
  assert.equal(formatMoney(-1234.56), `${MINUS}₺1.234,56`);
  assert.equal(formatMoney(0), '₺0,00');
  assert.equal(formatMoney(-0), '₺0,00');
  assert.equal(formatMoney(1234567.891, { cents: false }), '₺1.234.568');
  assert.doesNotMatch(formatMoney(-5), /[()-]/);
});

test('number and percent use Turkish separators and a real minus', () => {
  assert.equal(formatNumber(1234.5), '1.234,5');
  assert.equal(formatNumber(-2, { digits: 2 }), `${MINUS}2,00`);
  assert.equal(formatPercent(0.124), '%12,4');
  assert.equal(formatPercent(0.124, { sign: true }), '+%12,4');
  assert.equal(formatPercent(-0.031, { sign: true }), `${MINUS}%3,1`);
  assert.equal(formatPercent(0, { sign: true }), '%0,0');
});

test('dates: 05.12.2026 and 05.12.2026 14:32 (D8)', () => {
  const d = new Date('2026-12-05T11:32:00Z');
  assert.equal(formatDate(d, { timeZone: 'Europe/Istanbul' }), '05.12.2026');
  assert.equal(formatDateTime(d, { timeZone: 'Europe/Istanbul' }), '05.12.2026 14:32');
  assert.equal(formatDateTime('2026-01-02T00:05:00Z', { timeZone: 'UTC' }), '02.01.2026 00:05');
});

test('search key is Turkish-aware and accent-insensitive', () => {
  assert.equal(searchKey('SATIŞ Faturası'), 'satis faturasi');
  assert.equal(searchKey('İzmir IĞDIR'), 'izmir igdir');
  assert.ok(searchKey('Çek/Senet').includes('cek'));
});

test('collation follows Turkish alphabet and numeric order', () => {
  const sorted = ['Zeytin', 'Çay', 'Cam', 'Şeker', 'Su', 'Ilık', 'İnce', 'Fatura 10', 'Fatura 2'].sort(collator.compare);
  assert.deepEqual(sorted, ['Cam', 'Çay', 'Fatura 2', 'Fatura 10', 'Ilık', 'İnce', 'Su', 'Şeker', 'Zeytin']);
});

test('decimal strings are formatted exactly, beyond float precision', () => {
  assert.equal(formatMoney('12345678901234567.89'), '₺12.345.678.901.234.567,89');
  assert.equal(formatMoney('-1234.565'), `${MINUS}₺1.234,57`);
  assert.equal(formatMoney('-0.001'), '₺0,00'); // rounds to zero: no minus
  assert.equal(formatMoney('-0.4', { cents: false }), '₺0');
  assert.equal(formatNumber('12345678901234567.125'), '12.345.678.901.234.567,125');
  assert.equal(formatNumber('-5'), `${MINUS}5`);
});
