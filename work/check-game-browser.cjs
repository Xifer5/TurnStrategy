const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium } = require(path.join(process.env.USERPROFILE,
  '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));

(async () => {
  const browser = await chromium.launch({
    executablePath: path.join(process.env.USERPROFILE, 'AppData/Local/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-win64/chrome-headless-shell.exe'),
    headless: true,
  });
  try {
    const viewports = [{width: 1366, height: 768}, {width: 390, height: 844}, {width: 360, height: 640}];
    for (const viewport of viewports.filter(size => !process.argv[2] || size.width === Number(process.argv[2]))) {
    const page = await browser.newPage({ viewport });
    if (viewport.width === 360) await page.emulateMedia({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(request.url() + ' ' + request.failure().errorText));
    await page.goto(pathToFileURL(path.resolve('outputs/prototipo/index.html')).href);
    await page.locator('#start-new-campaign').click();
    assert.equal(await page.locator('#map-grid .tile').count(), 96);
    const fits = async (selector) => {
      const box = await page.locator(selector).boundingBox();
      assert.ok(box && box.height > 0 && box.y + box.height <= viewport.height + 1, selector);
      assert.equal(await page.evaluate(() => document.scrollingElement.scrollHeight), viewport.height);
    };
    await fits('#map-grid');
    await fits('#location-action');
    assert.equal(await page.locator('.map-grid .place-tile.owned').count(), 0);
    assert.equal(await page.locator('.map-grid .hero-tile .map-place-art').count(), 1);
    assert.equal(await page.locator('.map-grid .hero-tile .map-place-badge.owned').count(), 1);
    assert.equal(await page.locator('#location-art .map-place-art').count(), 1);
    assert.equal(await page.locator('.map-grid .fog .map-place-art').count(), 0);
    await fits('#minimap');
    await fits('.resource-bar');
    assert.equal(await page.locator('#minimap-grid > span').count(), 96);
    assert.equal(await page.locator('#minimap-grid > [data-marker="hero"]').count(), 1);
    await page.locator('#map-grid .tile').nth(4 * 12 + 4).hover();
    assert.equal(await page.locator('#minimap-grid .mini-route').count(), 2);
    await page.locator('#minimap').click();
    assert.equal(await page.locator('#map-grid .hero-tile:focus').count(), 1);
    await page.getByRole('button', { name: 'Mara', exact: true }).click();
    await page.locator('#equipment-info').click();
    assert.equal(await page.locator('.equipment-slot').count(), 10);
    await page.locator('#close-equipment').click();
    await page.locator('#magic-info').click();
    assert.equal(await page.locator('.magic-school').count(), 4);
    await page.locator('#close-magic').click();
    assert.equal(await page.locator('#hero-army-stacks li').count(), 2);
    await page.getByRole('button', { name: 'Cantoalba', exact: true }).click();
    await fits('#castle-bottom, .castle-bottom');
    assert.equal(await page.locator('.city-building').count(), 2);
    await page.locator('#city-open-works').click();
    await page.locator('.building-card').filter({ hasText: 'Galería de tiro' }).click();
    assert.match(await page.locator('#castle-detail-facts').innerText(), /Cuartel/);
    await page.locator('#castle-detail-action').click();
    if (await page.locator('#castle-next').isVisible()) await page.locator('#castle-next').click();
    await page.locator('.building-card').filter({ hasText: 'Taller de asedio' }).click();
    assert.equal(await page.locator('#castle-detail-action').isDisabled(), true);
    await page.locator('#castle-detail .close-modal').click();
    await page.getByRole('button', { name: 'Tropas', exact: true }).click();
    assert.equal(await page.locator('.recruit-row').count(), 6);
    await page.locator('.recruit-row').filter({ hasText: 'Arqueros' }).getByRole('button').click();
    assert.match(await page.locator('#castle-detail-facts').innerText(), /Alcance/);
    await page.locator('#castle-detail-action').click();
    assert.equal(await page.locator('#castle-army-count').innerText(), '15 unidades');
    await page.getByRole('button', { name: 'Guardia', exact: true }).click();
    await page.getByRole('button', { name: 'Dejar 1: Lanceros' }).click();
    assert.match(await page.locator('#garrison-list').innerText(), /Guardia 1/);
    await page.getByRole('button', { name: 'Retirar 1: Lanceros' }).click();
    await page.getByRole('button', { name: 'Ciudad', exact: true }).click();
    assert.equal(await page.locator('.city-building').count(), 3);
    await page.locator('#castle-screen .back-to-map').click();
    const move = async (x, y) => {
      await page.locator('#map-grid .tile').nth(y * 12 + x).click();
      console.log(x, y, await page.locator('.hero-tile').getAttribute('aria-label'),
        await page.locator('#location-action').innerText(), await page.locator('#toast').innerText());
    };
    await move(4, 4);
    await move(6, 4);
    const encounter = page.locator('.map-grid [aria-label*="Rastro de la caravana"]');
    assert.equal(await encounter.locator('.map-place-badge.hostile').count(), 1);
    assert.equal(await encounter.locator('.enemy-map-avatar').count(), 1);
    await encounter.hover();
    const preview = page.locator('#enemy-preview');
    assert.match(await preview.innerText(), /10 enemigos/);
    assert.match(await preview.locator('li').nth(0).innerText(), /Arqueros saqueadores\s+4/);
    assert.match(await preview.locator('li').nth(1).innerText(), /Saqueadores\s+6/);
    assert.equal(await page.locator('#map-screen').isVisible(), true);
    await encounter.focus();
    await encounter.press('Escape');
    assert.equal(await preview.isVisible(), false);
    await page.locator('#end-day').click();
    await move(7, 5);
    assert.equal(await page.locator('#battle-board .hex').count(), 48);
    assert.equal(await page.locator('#enemy-count').innerText(), '10');
    assert.equal(await preview.isVisible(), false);
    await fits('#battle-board');
    const board = await page.locator('#battle-board').boundingBox();
    const last = await page.locator('#battle-board .hex').last().boundingBox();
    assert.ok(last.x + last.width <= board.x + board.width + 1 &&
      last.y + last.height <= board.y + board.height + 1, JSON.stringify({ board, last }));
    assert.equal(await page.locator('#player-count').innerText(), '15');
    await page.locator('#end-activation').click();
    const turn = await page.locator('#active-name').innerText();
    await page.locator('#save-game').click();
    await page.reload();
    await page.locator('#continue-campaign').click();
    assert.equal(await page.locator('#active-name').innerText(), turn);
    await page.evaluate(() => {
      startBattle('caravan');
      const active = battleUnit(state.battle.activeId);
      const enemy = battleUnit('e-bow');
      enemy.x = active.x;
      enemy.y = active.y - 2;
      renderBattle();
    });
    assert.equal(await page.locator('#battle-board .active-unit').count(), 1);
    assert.ok(await page.locator('#battle-board .reachable').count() > 0);
    await page.locator('#battle-board .attack-target').first().click();
    assert.match(await page.locator('#toast').innerText(), /daño/);
    const rangedEffect = page.locator('#battle-effects .combat-effect--ranged').first();
    assert.match(await rangedEffect.locator('.combat-impact-value').textContent(), /^−\d+$/);
    assert.equal(await rangedEffect.locator('.combat-trail').isVisible(), viewport.width !== 360);
    for (const [scenario, width, height] of [['ruins', 10, 8], ['fortress', 12, 10]]) {
      await page.evaluate(name => startBattle(name), scenario);
      await fits('#battle-board');
      const field = await page.locator('#battle-board').boundingBox();
      const first = await page.locator('#battle-board .hex').first().boundingBox();
      const final = await page.locator('#battle-board .hex').last().boundingBox();
      assert.equal(await page.locator('#battle-board .hex').count(), width * height);
      assert.ok(first.y >= field.y && final.x + final.width <= field.x + field.width + 1 &&
        final.y + final.height <= field.y + field.height + 1, JSON.stringify({ scenario, field, first, final }));
    }
    await page.evaluate(() => {
      const b = state.battle, hero = battleUnit('p-hero');
      b.activeId = b.selectedId = hero.id;
      b.index = b.order.indexOf(hero.id);
      const enemy = aliveUnits('enemy')[0];
      enemy.x = hero.x;
      enemy.y = hero.y - 1;
      renderBattle();
    });
    await fits('#spell-controls');
    await page.locator('#cast-spark').click();
    assert.equal(await page.locator('#battle-board .reachable').count(), 0);
    assert.ok(await page.locator('#battle-board .spell-target').count() > 0);
    await page.locator('#cancel-spell').click();
    assert.equal(await page.locator('#battle-board .spell-target').count(), 0);
    await page.locator('#cast-spark').click();
    const field = await page.locator('#battle-board').boundingBox();
    const final = await page.locator('#battle-board .hex').last().boundingBox();
    assert.ok(final.y + final.height <= field.y + field.height + 1, 'Asedio visible al elegir hechizo');
    await page.locator('#battle-board .spell-target').first().click();
    assert.equal(await page.evaluate(() => state.heroMagic), 3);
    assert.equal(await page.locator('#battle-effects .combat-effect--spark').count(), 1);
    await page.evaluate(() => endBattle('victory'));
    await page.locator('#return-campaign').click();
    await page.locator('[data-upgrade="attack"]').click();
    await page.getByRole('button', { name: 'Ceniza', exact: true }).click();
    await page.locator('#city-open-works').click();
    await page.locator('.building-card').filter({ hasText: 'Almacén de la frontera' }).click();
    await page.locator('#castle-detail-action').click();
    assert.match(await page.locator('#castle-income').innerText(), /75/);
    assert.match(await page.locator('.building-card').filter({ hasText: 'Puesto de peaje' }).innerText(), /próximo día/);
    await page.reload();
    await page.locator('#continue-campaign').click();
    assert.match(await page.locator('#castle-income').innerText(), /75/);
    if (await page.locator('#city-open-works').isVisible()) await page.locator('#city-open-works').click();
    assert.match(await page.locator('.building-card').filter({ hasText: 'Puesto de peaje' }).innerText(), /próximo día/);
    await page.locator('#castle-screen .back-to-map').click();
    await page.locator('#end-day').click();
    await page.getByRole('button', { name: 'Ceniza', exact: true }).click();
    await page.locator('#city-open-works').click();
    await page.locator('.building-card').filter({ hasText: 'Puesto de peaje' }).click();
    await page.locator('#castle-detail-action').click();
    assert.match(await page.locator('#castle-income').innerText(), /100/);
    assert.deepEqual(errors, []);
    console.log(viewport, 'mapa, castillo, emboscada y guardado confirmados');
    await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
