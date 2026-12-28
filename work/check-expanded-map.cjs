const path=require('node:path'),assert=require('node:assert/strict');const {pathToFileURL}=require('node:url');const {chromium}=require(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
(async()=>{const browser=await chromium.launch({executablePath:path.join(process.env.USERPROFILE,'AppData/Local/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-win64/chrome-headless-shell.exe')});try{
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:360,height:640}]){
 const p=await browser.newPage({viewport});p.setDefaultTimeout(5000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(path.resolve('outputs/prototipo/index.html')).href);await p.locator('#start-new-campaign').click();
 const fit=async()=>{const box=await p.locator('#map-grid').boundingBox();const screen=await p.evaluate(()=>({h:document.scrollingElement.scrollHeight,w:document.scrollingElement.scrollWidth}));assert.ok(box.height>30&&box.y+box.height<=viewport.height&&screen.h<=viewport.height&&screen.w<=viewport.width,JSON.stringify({viewport,box,screen}));};
 assert.equal(await p.locator('#minimap-grid > span').count(),240);assert.equal(await p.locator('#map-grid .tile').count(),viewport.width<600?40:96);await fit();await p.locator('#map-view-toggle').click();assert.equal(await p.locator('#map-grid .tile').count(),240);await fit();await p.locator('#map-view-toggle').click();await p.locator('[data-map-pan="right"]').click();assert.ok(await p.evaluate(()=>mapCamera.x>0));await p.locator('#map-center-hero').click();assert.equal(await p.locator('#map-grid .hero-tile').count(),1);
 await p.screenshot({path:`work/map-expanded-${viewport.width}.png`});assert.deepEqual(errors,[]);console.log(`OK map layout ${viewport.width}`);
 if(viewport.width===1366){
 // Traverse normally: every move must have an available route and enough movement.
 const sites=['0,3','1,6','4,6','6,6','5,3','9,1','10,8','13,3','14,1','15,8','18,3','18,10'];
 for(const target of sites){let attempts=0;while(await p.evaluate(k=>key(state.hero.x,state.hero.y)!==k,target)){
  if(++attempts>120)throw new Error('Unreachable '+target);
  const step=await p.evaluate(k=>{const goal=k.split(',').map(Number);const queue=[{x:state.hero.x,y:state.hero.y,path:[]}];const visited=new Set([key(state.hero.x,state.hero.y)]);while(queue.length){const c=queue.shift();if(c.x===goal[0]&&c.y===goal[1])return c.path[0];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=c.x+dx,y=c.y+dy,id=key(x,y);if(x<0||y<0||x>=W||y>=H||visited.has(id)||terrainAt(x,y)==='water'||['caravan','ruins','fortress','orcCamp'].includes(locations[id]?.type))continue;visited.add(id);queue.push({x,y,path:[...c.path,{x,y}]});}}return null;},target);
  assert.ok(step);const cost=await p.evaluate(({x,y})=>pathTo(x,y)?.cost,step);
  if(cost==null){await p.locator('#end-day').click();continue;}
  await p.evaluate(({x,y})=>selectTile(x,y),step);await p.locator('#location-action').click();
 }
 await p.locator('#location-action').click();assert.equal(await p.evaluate(k=>state.ownedSites.has(k),target),true);
 const resources=await p.evaluate(()=>({...state.resources}));assert.equal(await p.evaluate(k=>claimSite(k),target),false);assert.deepEqual(await p.evaluate(()=>({...state.resources})),resources);
 }
 assert.deepEqual(await p.evaluate(()=>siteProduction()),{gold:700,wood:9,stone:9,essence:3});
 const before=await p.evaluate(()=>({...state.resources}));await p.locator('#end-day').click();const after=await p.evaluate(()=>({...state.resources}));for(const [key,value]of Object.entries({gold:700,wood:9,stone:9,essence:3}))assert.equal(after[key]-before[key],value);
 // Preserve all claimed sites when loading an older supported save version.
 await p.evaluate(()=>{saveGame(true);const old=JSON.parse(localStorage.getItem(SAVE_KEY));old.version=3;localStorage.setItem(SAVE_KEY,JSON.stringify(old));loadGame();});assert.equal(await p.evaluate(()=>state.ownedSites.size),12);
 // Use natural accumulated resources and normal daily income to buy every human building.
 await p.getByRole('button',{name:'Cantoalba',exact:true}).click();const ids=await p.evaluate(()=>buildingData.filter(b=>!state.buildings.has(b.id)).map(b=>b.id));
 for(const id of ids){await p.locator('[data-castle-panel="castle-buildings"]').click();let tries=0;while(true){const ready=await p.evaluate(id=>{const item=buildingData.find(b=>b.id===id);return state.lastBuildDay.cantoalba!==state.day&&(item.needs||[]).every(n=>state.buildings.has(n))&&canAfford(item.cost);},id);if(ready)break;if(++tries>25)throw new Error('Cannot finance '+id);await p.locator('#castle-screen .back-to-map').click();await p.locator('#end-day').click();await p.getByRole('button',{name:'Cantoalba',exact:true}).click();await p.locator('[data-castle-panel="castle-buildings"]').click();}
 while(!(await p.locator(`[data-building="${id}"]`).isVisible()))await p.locator('#castle-next').click();await p.locator(`[data-building="${id}"]`).click();await p.locator('#castle-detail-action').click();}
 assert.equal(await p.locator('.city-building[data-state="upgraded"]').count(),7);console.log('OK economy: visited and claimed all 12 sites without teleportation/resource grants, income, old save, all human buildings/upgrades financed by play');
 await p.locator('#castle-screen .back-to-map').click();await p.locator('#map-view-toggle').click();await p.screenshot({path:'work/map-expanded-explored.png'});
 }
 await p.close();
}
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
