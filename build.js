'use strict';
const fs=require('node:fs');
const path=require('node:path');
const file=(name)=>path.join(__dirname,name);
let html=fs.readFileSync(file('index.template.html'),'utf8');
for(const [token,source] of [['ENGINE','engine.js'],['UI','ui.js']]) {
 const marker='/*'+token+'*/';
 const code=fs.readFileSync(file(source),'utf8');
 if(!html.includes(marker) || /<\/script/i.test(code)) throw new Error('Invalid build input: '+source);
 html=html.replace(marker,()=>code);
}
fs.mkdirSync(file('dist'),{recursive:true});
fs.writeFileSync(file('dist/index.html'),html);
