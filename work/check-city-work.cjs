const path=require('node:path'), assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');const {chromium}=require(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
(async()=>{const browser=await chromium.launch({executablePath:path.join(process.env.USERPROFILE,'AppData/Local/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-win64/chrome-headless-shell.exe')});try{for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:360,height:640}]){
 const page=await browser.newPage({viewport});page.setDefaultTimeout(4000);const errors=[];page.on('pageerror',e=>errors.push(e.message));if(viewport.width===390)await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(pathToFileURL(path.resolve('outputs/prototipo/index.html')).href);await page.locator('#start-new-campaign').click();await page.getByRole('button',{name:'Cantoalba',exact:true}).click();
 await page.evaluate(()=>{state.resources={gold:5000,wood:50,stone:50,essence:10};renderResources();});
 async function build(id,keyboard=false){await page.locator('[data-castle-panel="castle-buildings"]').click();while(!(await page.locator(`[data-building="${id}"]`).isVisible()))await page.locator('#castle-next').click();await page.locator(`[data-building="${id}"]`).click();if(keyboard){await page.locator('#castle-detail-action').focus();await page.keyboard.press('Enter');}else await page.locator('#castle-detail-action').click();}
 await build('workshop');
 assert.equal(await page.locator('#castle-overview').isVisible(),true);assert.equal(await page.locator('#city-skyline [data-slot="workshop"]').isVisible(),true);assert.equal(await page.locator('#city-skyline [data-slot="workshop"]').evaluate(e=>document.activeElement===e),true);
 assert.match(await page.locator('#city-skyline [data-slot="workshop"]').innerText(),/Construido hoy/);
 assert.equal(await page.evaluate(()=>state.recruitStock.trebuchets),1);
 if(viewport.width===390){const k=await page.evaluate(()=>document.getAnimations().flatMap(a=>a.effect?.getKeyframes()||[]));assert.equal(k.some(f=>f.transform&&f.transform!=='none'),false);}
 await page.waitForTimeout(300);assert.equal(await page.locator('.city-art-before').count(),0);
 await page.evaluate(()=>{state.day++;renderCastle();});
 await build('civicHall',viewport.width===360);
 assert.equal(await page.locator('#city-skyline [data-slot="townHall"]').isVisible(),true);
 assert.equal(await page.locator('#city-skyline [data-slot="townHall"] .building-art-unique').count(),1);
 assert.match(await page.locator('#city-skyline [data-slot="townHall"]').innerText(),/Mejorado hoy/);
 if(viewport.width===360)assert.equal(await page.locator('.city-art-before').count(),0);
 const loaded=await page.evaluate(async()=>{const image=new Image();image.src=contentData.factions.human.buildings.find(b=>b.id==='civicHall').artFile;await image.decode();return image.naturalWidth;});assert.ok(loaded>=512);
 await page.waitForTimeout(300);await page.screenshot({path:`work/city-work-result-${viewport.width}.png`});
 const fits=await page.evaluate(()=>({h:document.scrollingElement.scrollHeight,w:document.scrollingElement.scrollWidth,art:document.querySelector('[data-slot="townHall"]').getBoundingClientRect().bottom,bottom:document.querySelector('.city-layout').getBoundingClientRect().bottom}));assert.ok(fits.h<=viewport.height&&fits.w<=viewport.width&&fits.art<=fits.bottom+2,JSON.stringify(fits));
 await page.reload();await page.locator('#continue-campaign').click();if(!(await page.locator('#castle-overview').isVisible()))await page.getByRole('button',{name:'Cantoalba',exact:true}).click();assert.equal(await page.locator('[data-slot="townHall"][data-state="upgraded"] .building-art-unique').count(),1);assert.equal(await page.locator('.city-work-complete').count(),0);assert.equal(await page.evaluate(()=>castleIncome('cantoalba')),150);await page.evaluate(()=>{state.flags.fortressCaptured=true;state.activeCastle='ceniza';selectPanel('castle','castle-overview');renderCastle();});await build('storehouse');assert.equal(await page.locator('#city-skyline [data-slot="storehouse"].city-work-complete').isVisible(),true);assert.equal(await page.evaluate(()=>state.cenizaBuildings.includes('storehouse')),true);assert.deepEqual(errors,[]);console.log(`OK ${viewport.width}: off-page construction, focus, upgrade artwork, reduced motion/keyboard, save and reload, viewport`);await page.close();
}}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
