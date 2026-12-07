import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {normalizeAbacoProgress,normalizeMusikaProgress} from '../src/campus/studentAggregator.ts';
import {createCampusBackupPayload} from '../src/campus/backupManager.ts';
const require=createRequire(import.meta.url),{chromium}=require(join(process.env.RUNNER_TEMP,'bira-browser','node_modules','playwright'));
const url='http://127.0.0.1:4173/',artifacts='test-results/restore';
await mkdir(artifacts,{recursive:true});
for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===59)throw Error('Preview did not become ready');await new Promise(r=>setTimeout(r,500));}
const math={...normalizeAbacoProgress(null),xp:42},music={...normalizeMusikaProgress(null),xp:77},other='p_'+'a'.repeat(32);
const seed={'ikasigune_lang_v1':'es','ikasigune_profile_v1':JSON.stringify({displayName:'Original'}),'abaco_vivo_progress_v1':JSON.stringify(math),'musikalab_progress_v1':JSON.stringify(music),['ikasigune_pupil:'+other+':abaco_vivo_progress_v1']:JSON.stringify({...math,xp:99})};
const replacement=createCampusBackupPayload({language:'es',profile:{displayName:'Restaurado'},matematicas:{...math,xp:9}});
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'es-ES',timezoneId:'Europe/Madrid',reducedMotion:'reduce'});
 await page.addInitScript(seed=>{
   if(!sessionStorage.getItem('restore-seed')){for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);sessionStorage.setItem('restore-seed','1');}
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){if(window.__rejectRestore&&key==='ikasigune_profile_v1'){window.__rejectRestore=false;throw new DOMException('Synthetic quota failure','QuotaExceededError');}return set.call(this,key,value);};
 },seed);
 await page.goto(url+'#/panel?tab=alumno');
 await page.getByTestId('pedagogical-overview-student').waitFor();
 const input=page.locator('input[type=file][accept="application/json,.json"]');
 const keys=Object.keys(seed),read=()=>page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),keys);
 const before=await read();
 const upload=payload=>input.setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(payload))});
 await upload({...replacement,subjects:{matematicas:[]}});await page.getByRole('alert').last().waitFor();assert.deepEqual(await read(),before);
 await upload(replacement);const confirm=page.getByTestId('backup-confirmation');await confirm.waitFor();assert.deepEqual(await read(),before);
 await confirm.getByRole('button',{name:'Cancelar',exact:true}).click();assert.equal(await confirm.count(),0);assert.deepEqual(await read(),before);
 await upload(replacement);await confirm.waitFor();
 await page.evaluate(()=>window.__rejectRestore=true);
 await confirm.getByRole('button',{name:'Sustituir progreso local',exact:true}).click();
 await page.getByText('No se pudo restaurar la copia. Los datos anteriores se han conservado.',{exact:false}).waitFor();assert.deepEqual(await read(),before);
 await page.screenshot({path:artifacts+'/rollback.png',fullPage:true});
 await upload(replacement);await confirm.waitFor();await confirm.getByRole('button',{name:'Sustituir progreso local',exact:true}).click();
 await page.getByText('Progreso restaurado correctamente desde tu copia de seguridad.',{exact:true}).waitFor();
 const after=await read();assert.equal(JSON.parse(after.abaco_vivo_progress_v1).xp,9);assert.equal(after.musikalab_progress_v1,null);
 assert.equal(JSON.parse(after['ikasigune_profile_v1']).displayName,'Restaurado');
 assert.equal(JSON.parse(after['ikasigune_pupil:'+other+':abaco_vivo_progress_v1']).xp,99);
 await page.reload();await page.getByTestId('pedagogical-overview-student').waitFor();assert.equal(JSON.parse((await read()).abaco_vivo_progress_v1).xp,9);
 await page.screenshot({path:artifacts+'/restored.png',fullPage:true});
 console.log('PASS mobile · invalid backup, confirmation, cancel, quota rollback, restore and profile isolation');
}finally{await browser.close();}
