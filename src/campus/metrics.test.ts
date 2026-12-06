import assert from 'node:assert/strict';
import test from 'node:test';
import { browserFamily, cleanErrorText, metricsEnabled } from './metrics';

test('browserFamily keeps only a coarse family', () => {
  assert.equal(browserFamily('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0'), 'edge');
  assert.equal(browserFamily('Mozilla/5.0 (iPad; CPU OS 17_0) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1'), 'safari');
  assert.equal(browserFamily('Mozilla/5.0 (X11; CrOS x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'), 'chrome');
  assert.equal(browserFamily('Mozilla/5.0 Firefox/133.0'), 'firefox');
});

test('cleanErrorText drops query strings and hashes from URLs and caps the length', () => {
  assert.equal(
    cleanErrorText('Failed https://ikasigune.app/assets/a.js?v=1#/euskara?name=Ane at x'),
    'Failed https://ikasigune.app/assets/a.js at x'
  );
  assert.equal(cleanErrorText('x'.repeat(900)).length, 500);
});

test('nothing is sent outside a production browser build', () => {
  assert.equal(metricsEnabled(), false);
});
