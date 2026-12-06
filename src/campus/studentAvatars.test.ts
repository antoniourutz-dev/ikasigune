import test from 'node:test';
import assert from 'node:assert/strict';
import { AVATAR_IDS, avatarPosition, validAvatarId } from './studentAvatars';
test('the 16 approved avatars use stable unique sprite coordinates',()=>{
 assert.deepEqual(AVATAR_IDS,Array.from({length:16},(_,i)=>i+1));
 assert.equal(new Set(AVATAR_IDS.map(avatarPosition)).size,16);
 assert.equal(avatarPosition(1),'0% 0%');
 assert.equal(avatarPosition(4),'100% 0%');
 assert.equal(avatarPosition(13),'0% 100%');
 assert.equal(avatarPosition(16),'100% 100%');
 for(const id of [null,undefined,0,17,2.5,'1',NaN])assert.equal(validAvatarId(id),false);
 assert.throws(()=>avatarPosition(17),RangeError);
});
