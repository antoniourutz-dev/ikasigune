import test from 'node:test';
import assert from 'node:assert/strict';
import { activityStyles, canUseActivityShortcut } from './ui/activityStyles';
import type { ActiveSubjectId } from './studentAggregator';

const subjects: ActiveSubjectId[]=['matematicas','musica','euskara'];
const luminance=(hex:string)=>{
  const rgb=hex.match(/../g)!.map(x=>parseInt(x,16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
  return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
};
test('activity actions retain distinct subject accents with at least 4.5:1 white text contrast',()=>{
  const colors=new Set<string>();
  for(const subject of subjects){
    const styles=activityStyles(subject);
    assert.match(styles.primary,/min-h-\[44px\]/);
    assert.match(styles.secondary,/min-h-\[44px\]/);
    assert.match(styles.primary,/focus-visible:outline/);
    const bg=styles.primary.match(/(?:^| )bg-\[#([0-9A-Fa-f]{6})\]/)?.[1];
    const hover=styles.primary.match(/hover:bg-\[#([0-9A-Fa-f]{6})\]/)?.[1];
    assert.ok(bg&&hover);colors.add(bg);
    assert.ok(1.05/(luminance(bg)+0.05)>=4.5,subject+' primary contrast');
    assert.ok(1.05/(luminance(hover)+0.05)>=4.5,subject+' hover contrast');
  }
  assert.equal(colors.size,subjects.length);
});
test('activity keyboard shortcuts cannot override native controls or modified and composing keys',()=>{
  const event=(props:Partial<KeyboardEvent>={})=>({...props} as KeyboardEvent);
  assert.equal(canUseActivityShortcut(event()),true);
  for(const key of ['defaultPrevented','ctrlKey','metaKey','altKey','shiftKey','repeat','isComposing'] as const){
    assert.equal(canUseActivityShortcut(event({[key]:true})),false,key);
  }
  const native={closest:(selector:string)=>{assert.match(selector,/a\[href\]/);assert.match(selector,/button/);assert.match(selector,/summary/);return {};}} as unknown as EventTarget;
  assert.equal(canUseActivityShortcut(event({target:native})),false);
  assert.equal(canUseActivityShortcut(event({target:{closest:()=>null} as unknown as EventTarget})),true);
});
