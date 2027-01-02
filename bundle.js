const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8');
// Data-driven config: game.json is the single source for economy/shop/
// cosmetics/power-ups/calendar/chapters/gates/ads/share. Validate before
// bundling so a bad config edit fails the build, not the player.
const gameConfig=JSON.parse(read('game.json'));
const {validateConfig}=require('../engine/src/config.js');
const validation=validateConfig(gameConfig);
if(!validation.ok){console.error('game.json invalid:\n- '+validation.errors.join('\n- '));process.exit(1)}
for(const w of validation.warnings)console.warn('game.json warning:',w);
// Stripe links: STRIPE_LINKS.json (when present) overrides game.json links;
// otherwise game.json product stripeLink values are used. Only real
// https://buy.stripe.com/ URLs wire up; anything else stays "Coming soon".
let stripeLinks={};
for(const p of gameConfig.shop.products)stripeLinks[p.grant]=p.stripeLink||null;
if(fs.existsSync('STRIPE_LINKS.json')){
  const provided=JSON.parse(read('STRIPE_LINKS.json'));
  for(const grant of Object.keys(stripeLinks)){
    const url=provided[grant];
    if(typeof url==='string'&&/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(url))stripeLinks[grant]=url;
  }
}
for(const grant of Object.keys(stripeLinks)){
  if(!/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(stripeLinks[grant]||''))stripeLinks[grant]=null;
}
const html=read('ui.html')
  .replace('/*ENGINE*/',()=>read('engine.js'))
  .replace('/*DATA*/',()=>read('rooms.json'))
  .replace('/*GAME_CONFIG*/',()=>JSON.stringify(gameConfig))
  .replace('/*STRIPE_LINKS*/',()=>JSON.stringify(stripeLinks));
fs.writeFileSync('Purrfall.html',html);
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',html);
console.log('Bundled Purrfall.html + dist/index.html; config ok; stripe links:',stripeLinks);
