import assert from 'node:assert/strict';
import test from 'node:test';
import { campusLoginEmail } from './campusLogin';

test('campus username maps to the fixed HitzBira Auth domain', () => {
  assert.equal(campusLoginEmail('izar'), 'izar@hitzbira.app');
  assert.equal(campusLoginEmail('  IZAR.01  '), 'izar.01@hitzbira.app');
  assert.equal(campusLoginEmail('ku_01-test'), 'ku_01-test@hitzbira.app');
  assert.equal(campusLoginEmail('a'.repeat(24)), 'a'.repeat(24)+'@hitzbira.app');
});
test('campus login rejects other domains and unsupported usernames', () => {
  for (const value of ['', 'ab', 'a'.repeat(25), 'izar@example.com', 'izar@hitzbira.app', 'a b c', '.izar', 'izár', 'iz/ar']) {
    assert.equal(campusLoginEmail(value), null, value);
  }
});
