#!/usr/bin/env node
// Deterministic compositor for a visually reviewed plan. No network or OCR.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const check = (ok, message) => { if (!ok) throw new Error(message); };
const [input, planFile, output] = process.argv.slice(2);
if (!output) {
  console.error('node scripts/render.cjs input.png plan.json new-output.png');
  process.exit(2);
}
const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
const {width:W, height:H, keep, labels, patches = []} = plan;
const integer = Number.isSafeInteger;
check(integer(W) && integer(H) && W>0 && H>0 && W*H<=50000000, 'Check pixel dimensions');
check(Array.isArray(keep) && Array.isArray(labels) && Array.isArray(patches) &&
     (labels.length || patches.length), 'Supply keep, labels and any skin patches');
check(integer(plan.expected) && plan.expected === labels.length, 'Name count does not match');
check(!fs.existsSync(output) && /\.png$/i.test(output), 'Choose a new PNG file');
const im = (args, bytes) => execFileSync('magick', args, {input:bytes, maxBuffer:Math.max(16e6,W*H*4+65536), timeout:90000});
const read = (p,w,h) => {
  const bytes = fs.readFileSync(p);
  const fmt = im(['identify','-ping','-format','%m %w %h;','-'],bytes).toString().trim();
  check(['PNG','JPEG','WEBP'].some(f=>fmt===f+' '+w+' '+h+';'), 'Expected a single PNG, JPEG or WebP at plan size');
  const buf=im(['-','-colorspace','sRGB','-background','white','-alpha','remove','-alpha','off','-depth','8','RGB:-'],bytes);
  check(buf.length===w*h*3, 'Unexpected pixel length');
  return buf;
};
const source = read(input,W,H);
const out = Buffer.from(source);
const validBox = b => {
  check(Array.isArray(b) && b.length===4 && b.every(integer), 'Use [left,top,width,height]');
  const [x,y,w,h]=b;
  check(x>=0 && y>=0 && w>=1 && h>=1 && x+w<=W && y+h<=H,'Box outside screenshot');
};
const overlaps = ([x,y,w,h],[u,v,a,b]) => x<u+a && u<x+w && y<v+b && v<y+h;
keep.forEach(validBox);
const avoid = [...keep];
function reserve(box) {
  validBox(box);
  check(!avoid.some(b=>overlaps(box,b)), 'An edit intersects a protected area or another edit');
  avoid.push(box);
}
const pos = (x,y)=>3*(y*W+x);
const round = a=>Math.round(Math.min(255,Math.max(0,a)));
const mix = (a,b,t)=>round(a+(b-a)*t);
for(const patch of patches) {
  reserve(patch.box);
  const [x,y,w,h]=patch.box;
  const layer=read(path.resolve(path.dirname(planFile),patch.file),w,h);
  check(Array.isArray(patch.zones) && patch.zones.length, 'Specify small skin areas');
  const mask = new Float32Array(w*h);
  for (const zone of patch.zones) {
    check(Array.isArray(zone) && zone.length===5 && zone.every(Number.isFinite),'Zone needs cx,cy,rx,ry,opacity');
    const [cx,cy,rx,ry,amount]=zone;
    check(rx>0 && ry>0 && cx>=0 && cx<w && cy>=0 && cy<h && amount>0 && amount<=1,'Invalid ellipse');
    for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(h-1,cy+ry);j++)
      for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(w-1,cx+rx);i++) {
        const d = ((i-cx)/rx)**2+((j-cy)/ry)**2;
        const t = Math.min(1,Math.max(0,1.5*(1-d)));
        mask[j*w+i]=Math.max(mask[j*w+i],amount*t*t*(3-2*t));
      }
  }
  for(let i=0;i<w*h;i++)if(mask[i]) {
    let p=pos(x+i%w,y+Math.floor(i/w));
    for(let c=0;c<3;c++,p++){
      const delta=Math.max(-34,Math.min(34,layer[i*3+c]-source[p]));
      out[p]=round(source[p]+mask[i]*delta);
    }
  }
}
const assets = path.join(__dirname,'..','assets');
const packed = path.join(assets,'animals.json');
const atlas = fs.existsSync(packed) ? JSON.parse(fs.readFileSync(packed,'utf8')) : null;
const prepared=labels.map(entry=>{
  const {box, sticker, animal, color=[35,36,39], tail='solid'}=entry;
  validBox(box); validBox(sticker);
  check(overlaps(box,sticker), 'Sticker must sit on name');
  check(integer(animal) && animal>=0 && animal<=15, 'Use animals 0–15');
  check(Array.isArray(color) && color.length===3 && color.every(t=>integer(t)&&t>=0&&t<=255), 'Use RGB triplet');
  check(['solid','blend'].includes(tail),'Unknown tail mode');
  const [x,y,w,h]=box,[sx,sy,sw,sh]=sticker;
  check(sw<=2048 && sh<=2048, 'Check sticker size');
  check(![box,sticker].some(q=>avoid.some(b=>overlaps(q,b))), 'Name or sticker crosses a protected area or another edit');
  avoid.push(box,sticker);
  const bytes=atlas ? Buffer.from(atlas[animal],'base64') : fs.readFileSync(path.join(assets,animal+'.png'));
  const pixels=im(['png:-','-filter','Lanczos','-resize',sw+'x'+sh,'-gravity','center','-background','none','-extent',sw+'x'+sh,'-depth','8','RGBA:-'],bytes);
  check(pixels.length===sw*sh*4,'Check sticker decoding');
  return {box,sticker,color,tail,pixels};
});
// Remove 100% of the nameplate text before compositing the transparent sticker.
// Neighbour samples are always taken outside all declared redactions.
for(const {box,sticker,color,tail} of prepared) {
  const [x,y,w,h]=box, [sx,,sw]=sticker;
  if(tail==='blend') {
    check(y>0 && y+h<H,'Use a solid backing against the image edge');
    for(const row of [y-1,y+h])check(!labels.some(l=>overlaps([x,row,w,1],l.box)), 'Unsafe tail sample');
  }
  for(let b=0;b<h;b++)for(let a=0;a<w;a++){
    const p=pos(x+a,y+b), blend=tail==='blend' && x+a>=sx+sw/2;
    for(let c=0;c<3;c++)out[p+c] = blend ?
      mix(source[pos(x+a,y-1)+c],source[pos(x+a,y+h)+c],(b+1)/(h+1)) : color[c];
  }
}
for(const {sticker,pixels} of prepared) {
  const [x,y,w,h]=sticker;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const a=(j*w+i)*4,p=pos(x+i,y+j);
    for(let c=0;c<3;c++)out[p+c]=mix(out[p+c],pixels[a+c],pixels[a+3]/255);
  }
}
const png=im(['-size',W+'x'+H,'-depth','8','RGB:-','-strip','-define','png:exclude-chunk=all','PNG24:-'],out);
const decoded=im(['png:-','-depth','8','RGB:-'],png);
check(decoded.equals(out),'PNG pixel validation failed');
for(const [x,y,w,h] of keep)for(let j=y;j<y+h;j++)
  check(source.subarray(pos(x,j),pos(x+w,j)).equals(decoded.subarray(pos(x,j),pos(x+w,j))), 'Check protected pixels');
fs.writeFileSync(output,png,{flag:'wx'});
console.log(JSON.stringify({width:W,height:H,names:labels.length,protected:keep.length,patches:patches.length}));
