import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from './curriculum';
import { TOPIC_INDEX } from './topicIndex';

test('TOPIC_INDEX matches TOPICS ids, tracks and titles in order', () => {
  assert.deepEqual(
    TOPIC_INDEX.map((t) => ({ id: t.id, trackId: t.trackId, title: t.title })),
    TOPICS.map((t) => ({ id: t.id, trackId: t.trackId, title: t.title }))
  );
});
