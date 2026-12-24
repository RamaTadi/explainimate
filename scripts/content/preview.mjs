// usage: node preview.mjs <outdir> <theme> <chapter.tsx...>
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs';
const repo=process.cwd(); const req=createRequire(repo+'/package.json');
const esbuild=req('esbuild'); const {chromium}=createRequire(import.meta.url)('playwright');
const [out,theme,...files]=process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch(); 
for(const f of files){
 const r=await esbuild.build({stdin:{contents:`import React from 'react';import {createRoot} from 'react-dom/client';import {motionValue} from 'motion/react';import ch from ${JSON.stringify(f)};import {ClockProvider} from '@/lesson/clock';import {Stage} from '@/lesson/primitives/base';
 createRoot(document.getElementById('r')).render(ch.steps.map((s,i)=><div key={i} style={{width:640,display:'inline-block',margin:6,fontSize:13}}><b>{i}</b><ClockProvider value={{step:i,progress:motionValue(1),speed:1,reduced:true}}><Stage><ch.Scene step={i}/></Stage></ClockProvider></div>));`,resolveDir:repo,loader:'tsx'},bundle:true,write:false,format:'iife',jsx:'automatic',tsconfig:repo+'/tsconfig.json',define:{'process.env.NODE_ENV':'"production"'},logLevel:'error'});
 const css=['tokens.css','app.css'].map(x=>fs.readFileSync(repo+'/src/styles/'+x,'utf8')).join('\n');
 const p=await b.newPage({viewport:{width:1330,height:900}}); p.on('pageerror',e=>console.log(f,e.message));
 await p.setContent(`<html data-theme="${theme}"><style>${css}</style><body style="margin:0"><div id=r></div></body></html>`); await p.addScriptTag({content:r.outputFiles[0].text}); await p.waitForTimeout(700);
 const n=path.basename(f,'.tsx'); await p.screenshot({path:`${out}/${n}.png`,fullPage:true}); await p.close(); console.log(`${out}/${n}.png`);
}
await b.close();
