import test from 'node:test';
import assert from 'node:assert/strict';
import { abacoTrackToAgeBand, ageBandToAbacoTrack } from './sharedProfile';
import { createCampusBackupPayload, parseCampusBackupJson } from './backupManager';

test('campus age bands map to Ábaco Vivo tracks and back', () => {
  for (const band of ['8-10', '11-13', '14+'] as const) {
    assert.equal(abacoTrackToAgeBand(ageBandToAbacoTrack(band)), band);
  }
  assert.equal(ageBandToAbacoTrack('8-10'), 'exploradores');
  assert.equal(ageBandToAbacoTrack('14+'), 'estrategas');
});

test('backups keep the campus age band and drop invalid ones', () => {
  const payload = createCampusBackupPayload({
    language: 'eu',
    profile: { displayName: 'Ane', ageBand: '11-13' },
  });
  assert.deepEqual(payload.profile, { displayName: 'Ane', ageBand: '11-13' });

  const parsed = parseCampusBackupJson(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (parsed.ok) assert.deepEqual(parsed.backup.profile, { displayName: 'Ane', ageBand: '11-13' });

  const invalid = createCampusBackupPayload({ profile: { displayName: 'Jon', ageBand: '99' } });
  assert.deepEqual(invalid.profile, { displayName: 'Jon' });
});
