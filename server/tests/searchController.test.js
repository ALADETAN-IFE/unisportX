const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

test('searchPosts validates query string and returns paginated matches', async () => {
  const ctrl = loadWithMocks('server/controllers/searchController.js', {
    '../models/Post': {
      find: () => ({
        populate: () => ({
          sort: () => ({
            skip: () => ({
              limit: () => ({
                lean: async () => [{ _id: 'p1', content: 'Track finals' }],
              }),
            }),
          }),
        }),
      }),
      countDocuments: async () => 1,
    },
    '../models/Video': {},
  });

  const badRes = createMockRes();
  await ctrl.searchPosts({ query: { q: '   ' } }, badRes);
  assert.equal(badRes.statusCode, 400);

  const okRes = createMockRes();
  await ctrl.searchPosts({ query: { q: 'Track', category: 'sports' } }, okRes);
  assert.equal(okRes.statusCode, 200);
  assert.equal(okRes.body.posts.length, 1);
  assert.equal(okRes.body.totalPosts, 1);
});

test('searchVideos validates query string and returns paginated video matches', async () => {
  const ctrl = loadWithMocks('server/controllers/searchController.js', {
    '../models/Post': {},
    '../models/Video': {
      find: () => ({
        populate: () => ({
          sort: () => ({
            skip: () => ({
              limit: () => ({
                lean: async () => [{ _id: 'v1', title: 'Derby highlights' }],
              }),
            }),
          }),
        }),
      }),
      countDocuments: async () => 1,
    },
  });

  const res = createMockRes();
  await ctrl.searchVideos({ query: { q: 'Derby', faculty: 'Science' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.videos.length, 1);
  assert.equal(res.body.totalVideos, 1);
});
