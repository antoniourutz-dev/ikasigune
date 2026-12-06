/** Stable identifiers for the approved 4x4 IkasiGune avatar sheet.
 * Never reorder existing slots: saved avatar IDs belong to user accounts.
 */
export const AVATAR_IDS=Array.from({length:16},(_,i)=>i+1);
export function validAvatarId(value:unknown):value is number{
 return typeof value==='number'&&Number.isInteger(value)&&value>=1&&value<=16;
}
export function avatarPosition(id:number):string{
 if(!validAvatarId(id))throw new RangeError('Invalid avatar ID');
 const index=id-1;
 return ((index%4)*100/3)+'% '+(Math.floor(index/4)*100/3)+'%';
}
