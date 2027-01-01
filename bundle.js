const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8');
// Stripe payment links are wired only when STRIPE_LINKS.json exists at build
// time with real https://buy.stripe.com/ URLs (lamp/lullaby/noads/coin packs).
// Otherwise the shop slots stay disabled "Coming soon" placeholders.
let stripeLinks={lamp:null,lullaby:null,noads:null,coins500:null,coins1500:null,coins5000:null,galaxy_pack:null,royal_pack:null};
if(fs.existsSync('STRIPE_LINKS.json')){
  const provided=JSON.parse(read('STRIPE_LINKS.json'));
  for(const grant of Object.keys(stripeLinks)){
    const url=provided[grant];
    if(typeof url==='string'&&/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(url))stripeLinks[grant]=url;
  }
}
const html=read('ui.html')
  .replace('/*ENGINE*/',()=>read('engine.js'))
  .replace('/*DATA*/',()=>read('rooms.json'))
  .replace('/*STRIPE_LINKS*/',()=>JSON.stringify(stripeLinks));
fs.writeFileSync('Purrfall.html',html);
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',html);
console.log('Bundled Purrfall.html + dist/index.html; stripe links:',stripeLinks);
