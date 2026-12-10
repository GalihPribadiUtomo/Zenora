import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

test('chapterVideos.ts has 128 unique videos across Bab 1-47 and uncategorized', () => {
  const src = fs.readFileSync(path.join(root, 'src/data/chapterVideos.ts'), 'utf8');
  const start = src.indexOf('= [') + 2;
  const end = src.indexOf('\n];', start) + 2;
  const videos = JSON.parse(src.slice(start, end));

  assert.equal(videos.length, 128);

  const ytIds = new Set(videos.map((v) => v.youtube_id));
  const vidIds = new Set(videos.map((v) => v.video_id));
  assert.equal(ytIds.size, 128, 'Duplicate youtube_id found');
  assert.equal(vidIds.size, 128, 'Duplicate video_id found');

  const bab1to25 = videos.filter((v) => v.chapter_id !== null && v.chapter_id <= 25);
  const bab26to50 = videos.filter((v) => v.chapter_id !== null && v.chapter_id >= 26);
  const uncat = videos.filter((v) => v.chapter_id === null);

  assert.equal(bab1to25.length, 74);
  assert.equal(bab26to50.length, 51);
  assert.equal(uncat.length, 3);

  for (const v of videos) {
    assert.ok(v.source_url.startsWith('https://www.youtube.com/watch?v='), `Invalid URL for ${v.video_id}`);
  }
});

test('adminAuth.ts enforces backend-only RBAC with no hardcoded secrets', () => {
  const src = fs.readFileSync(path.join(root, 'src/utils/adminAuth.ts'), 'utf8');
  assert.match(src, /export function isAdminAuthenticated\(\): boolean \{\s*return false;/);
  assert.match(src, /user\.app_metadata\?\.role === 'admin'/);
  assert.doesNotMatch(src, /ADMIN_PASSCODE|ADMIN_SECRET|zenora2025|admin123/i);
});

test('index.css defines Midnight Ocean Dark and Luxury Arctic Blue Light tokens', () => {
  const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
  for (const token of ['#07111F', '#0B1B30', '#10243D', '#F4F8FF', '#F3F7FC', '#E3ECF8', '#172A43', '#205FB8']) {
    assert.ok(css.includes(token), `Missing expected theme token ${token}`);
  }
});

test('vercel.json configures Vite SPA rewrite cleanly', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.equal(vercel.framework, 'vite');
  assert.equal(vercel.outputDirectory, 'dist');
  assert.equal(vercel.rewrites[0].destination, '/index.html');
});
