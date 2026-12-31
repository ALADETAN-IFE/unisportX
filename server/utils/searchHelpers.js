/**
 * @module utils/searchHelpers
 * @description Regex escaping and pagination helpers for safe search queries.
 */

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSearchRegex(rawQuery) {
  if (typeof rawQuery !== 'string') return null;
  const trimmed = rawQuery.trim();
  if (!trimmed || trimmed.length > 100) return null;
  return new RegExp(escapeRegex(trimmed), 'i');
}

function parsePagination(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

module.exports = { escapeRegex, buildSearchRegex, parsePagination };
