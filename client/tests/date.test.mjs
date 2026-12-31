import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dateMod = await import(pathToFileURL(path.resolve(import.meta.dirname, '..', 'src', 'utils', 'date.ts')).href);

test('formatRelativeTime returns "Just now" for timestamps under 1 minute ago', () => {
  const recent = new Date(Date.now() - 20_000).toISOString();
  assert.equal(dateMod.formatRelativeTime(recent), 'Just now');
});

test('formatRelativeTime returns minutes ago under 1 hour', () => {
  const fifteenMinsAgo = new Date(Date.now() - 15 * 60_000).toISOString();
  assert.equal(dateMod.formatRelativeTime(fifteenMinsAgo), '15m ago');
});

test('formatRelativeTime returns hours ago under 24 hours', () => {
  const fiveHoursAgo = new Date(Date.now() - 5 * 3_600_000).toISOString();
  assert.equal(dateMod.formatRelativeTime(fiveHoursAgo), '5h ago');
});

test('formatRelativeTime returns days ago under 30 days', () => {
  const sixDaysAgo = new Date(Date.now() - 6 * 86_400_000).toISOString();
  assert.equal(dateMod.formatRelativeTime(sixDaysAgo), '6d ago');
});

test('formatRelativeTime returns months and years ago for older dates', () => {
  const twoMonthsAgo = new Date();
  twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
  twoMonthsAgo.setDate(twoMonthsAgo.getDate() - 1);
  assert.match(dateMod.formatRelativeTime(twoMonthsAgo.toISOString()), /^\d+mo ago$/);

  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
  twoYearsAgo.setDate(twoYearsAgo.getDate() - 1);
  assert.equal(dateMod.formatRelativeTime(twoYearsAgo.toISOString()), '2y ago');
});
