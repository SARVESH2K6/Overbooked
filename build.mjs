import fs from 'node:fs';
import {build} from 'esbuild';
const out=await build({entryPoints:['main.js'],bundle:true,write:false,legalComments:'inline',minify:true,format:'iife',target:'es2021'});
const js=out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const license=fs.readFileSync('node_modules/three/LICENSE','utf8');
const html=fs.readFileSync('shell.html','utf8').replace('/*STYLE*/',()=>fs.readFileSync('style.css','utf8')).replace('/*SCRIPT*/',()=> '/*! Three.js\n'+license+'*/\n'+js);
fs.mkdirSync('dist',{recursive:true});
for(const file of ['dist/index.html','index.html'])fs.writeFileSync(file,html);
console.log('Offline build',Buffer.byteLength(html));
