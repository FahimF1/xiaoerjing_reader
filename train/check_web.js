// Checks the web reader itself on whole screenshots.  node train/check_web.js model.json pictures.json   (pictures: [{id,f,w,h}], f is a raw grey file)
const fs=require('fs'),E=require('../web/engine.js'),M=E.build(JSON.parse(fs.readFileSync(process.argv[2])));
const out={};for(const p of JSON.parse(fs.readFileSync(process.argv[3]))){const t=Date.now(),g=Float32Array.from(fs.readFileSync(p.f));out[p.id]=[];for(const[i,n,y]of E.readPicture(M,g,p.w,p.h,p.one))out[p.id].push(y.join(' '));console.error(p.id,out[p.id].length,'lines',Date.now()-t,'ms')}
console.log(JSON.stringify(out));
