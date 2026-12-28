const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const {chromium} = require(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
(async()=>{
 const browser=await chromium.launch({executablePath:path.join(process.env.USERPROFILE,'AppData/Local/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-win64/chrome-headless-shell.exe'),headless:true});
 try {
 for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:360,height:640}]) {
 const page=await browser.newPage({viewport});page.setDefaultTimeout(4000);
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve('outputs/prototipo/index.html')).href);
 await page.locator('#start-new-campaign').click();
 await page.getByRole('button',{name:'Cantoalba',exact:true}).click();
 const panel=async id=>{await page.locator(`[data-castle-panel="${id}"]`).click();await page.waitForTimeout(100);};
 const fits=async()=>{
  const measurements=await page.evaluate(()=>({height:document.scrollingElement.scrollHeight,width:document.scrollingElement.scrollWidth,panels:[...document.querySelectorAll('.castle-section:not([hidden])')].map(el=>({id:el.id,height:el.clientHeight,scroll:el.scrollHeight})),columns:document.querySelector('.castle-columns').getBoundingClientRect().toJSON()}));
  assert.ok(measurements.height<=viewport.height+1,JSON.stringify(measurements));
  assert.ok(measurements.width<=viewport.width+1,JSON.stringify(measurements));
  for(const section of measurements.panels) assert.ok(section.scroll<=section.height+2,JSON.stringify({viewport,section}));
 };
 await fits();
 await panel('castle-buildings'); await fits();
 // Inspect a prerequisite without permitting a blocked construction.
 await page.evaluate(()=>document.querySelector('[data-building="stables"]').click());
 assert.match(await page.locator('#castle-detail-facts').innerText(),/Galería de tiro.*pendiente/);
 assert.equal(await page.locator('#castle-detail-action').isDisabled(),true);
 await page.locator('#castle-detail .close-modal').click();
 await page.evaluate(()=>document.querySelector('[data-building="gallery"]').click());
 await page.locator('#castle-detail-action').click();
 assert.equal(await page.evaluate(()=>state.buildings.has('gallery')),true);
 await page.evaluate(()=>document.querySelector('[data-building="workshop"]').click());
 assert.equal(await page.locator('#castle-detail-action').isDisabled(),true);
 await page.locator('#castle-detail .close-modal').click();
 await panel('castle-recruit'); await fits();
 await page.locator('.recruit-card').filter({hasText:'Lanceros'}).click();
 await page.locator('#castle-detail-controls input').fill('3');
 await page.locator('#castle-detail-action').click();
 assert.equal(await page.evaluate(()=>state.garrisons.cantoalba.spearmen),3);
 assert.equal(await page.evaluate(()=>state.army.spearmen),8);
 await panel('castle-garrison'); await fits();
 await page.locator('.garrison-row').filter({hasText:'Lanceros'}).getByRole('button',{name:'Llevar →',exact:true}).click();
 await page.getByRole('button',{name:'Máximo (3)',exact:true}).click();
 await page.locator('#castle-detail-action').click();
 assert.equal(await page.evaluate(()=>state.army.spearmen),11);
 assert.equal(await page.evaluate(()=>state.garrisons.cantoalba.spearmen),0);
 await panel('castle-recruit');
 await page.locator('.recruit-card').filter({hasText:'Lanceros'}).click();
 await page.locator('#castle-detail-controls select').selectOption('hero');
 await page.locator('#castle-detail-controls input').fill('1.5');
 assert.equal(await page.locator('#castle-detail-action').isDisabled(),true);
 await page.locator('#castle-detail-controls input').fill('2');
 await page.locator('#castle-detail-action').click();
 assert.equal(await page.evaluate(()=>state.army.spearmen),13);
 // Remote recruitment stays in the castle and cannot transfer to absent hero.
 await page.evaluate(()=>{state.hero={x:3,y:4};renderCastle();});
 await page.locator('.recruit-card').filter({hasText:'Lanceros'}).click();
 assert.equal(await page.locator('#castle-detail-controls select option').count(),1);
 await page.locator('#castle-detail-action').click();
 assert.equal(await page.evaluate(()=>state.garrisons.cantoalba.spearmen),1);
 await panel('castle-garrison');
 assert.equal(await page.locator('.transfer-actions button:enabled').count(),0);
 await page.evaluate(()=>{state.hero={x:2,y:4};renderCastle();});
 await page.screenshot({path:`work/castle-army-${viewport.width}.png`});
 await panel('castle-buildings');await fits();
 while(await page.locator('#castle-next').isVisible() && await page.locator('#castle-next').isEnabled()){ await page.locator('#castle-next').click();await fits(); }
 await page.screenshot({path:`work/castle-build-${viewport.width}.png`});
 await panel('castle-recruit');await fits();
 while(await page.locator('#castle-next').isVisible() && await page.locator('#castle-next').isEnabled()){ await page.locator('#castle-next').click();await fits(); }
 await page.screenshot({path:`work/castle-recruit-${viewport.width}.png`});
 // Preserve the final troop, then verify saved destinations and the second city.
 await page.evaluate(()=>{state.army={spearmen:2};renderCastle();});
 await panel('castle-garrison');
 await page.locator('.garrison-row').filter({hasText:'Lanceros'}).getByRole('button',{name:'← Dejar',exact:true}).click();
 await page.getByRole('button',{name:'Máximo (1)',exact:true}).click();
 await page.locator('#castle-detail-action').click();
 assert.equal(await page.evaluate(()=>totalArmy()),1);
 assert.equal(await page.locator('.garrison-row').filter({hasText:'Lanceros'}).getByRole('button',{name:'← Dejar',exact:true}).isDisabled(),true);
 await page.evaluate(()=>{saveGame(true);state.army.spearmen=99;loadGame();});
 assert.equal(await page.evaluate(()=>state.army.spearmen),1);
 await page.evaluate(()=>{state.flags.fortressCaptured=true;state.activeCastle='ceniza';selectPanel('castle','castle-overview');renderCastle();});
 await fits();await panel('castle-buildings');await fits();
 assert.equal(await page.locator('[data-castle-panel="castle-recruit"]').isVisible(),false);
 assert.deepEqual(errors,[]); console.log(`OK ${viewport.width}x${viewport.height}: construction, requirements, recruitment, destination, transfer, remote access, layout`);
 await page.close();
 }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
