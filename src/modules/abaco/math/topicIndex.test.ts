import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from './curriculum';
import { TOPIC_INDEX } from './topicIndex';

test('TOPIC_INDEX matches TOPICS ids and tracks in order', () => {
  assert.deepEqual(
    TOPIC_INDEX.map((t) => ({ id: t.id, trackId: t.trackId })),
    TOPICS.map((t) => ({ id: t.id, trackId: t.trackId }))
  );
});
