import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from './curriculum';
import { TOPIC_INDEX } from './topicIndex';

test('TOPIC_INDEX matches TOPICS ids, tracks, order and titles', () => {
  assert.deepEqual(
    TOPIC_INDEX.map((t) => ({ id: t.id, trackId: t.trackId, order: t.order, title: t.title, shortTitle: t.shortTitle })),
    TOPICS.map((t) => ({ id: t.id, trackId: t.trackId, order: t.order, title: t.title, shortTitle: t.shortTitle }))
  );
});
