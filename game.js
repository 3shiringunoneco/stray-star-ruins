let save = loadSave();

let state = {
  mode: 'atelier',
  atelierTab: 'relics',
  floor: 1,
  maxFloors: 3,
  hotaru: { name: '蛍', hp: 30, maxHp: 30 },
  nibe:   { name: '仁部', hp: 24, maxHp: 24 },
  frontChar: 'hotaru',
  light: 25,
  maxLight: 25,
  bag: { heal_herb: 0, bomb_flam: 0, mat_dust: 0, mat_moss: 0, mat_gear: 0 },
  grid: [],
  pos: { r: 4, c: 0 },
  enemy: null,
  defending: false,
  kuzuQuote: 'くずぼし「暇ですねえ…」',
  logs: [
    { speaker: 'system', text: '✦ レーヴデトワールの辺境、星見のアトリエへようこそ。' },
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「<span class="name-nibe">仁部</span>さん、準備ができたら新しい遺跡の調査へ向かいましょうか。」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「うん、そうだね。空間収納の整理も終わってるから、いつでも行けるよ。」' }
  ]
};

function loadSave() {
  try {
    const raw = localStorage.getItem('reve_detoile_ruins_save_v2');
    if (raw) return Object.assign({}, DEFAULT_SAVE, JSON.parse(raw));
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_SAVE));
}

function persistSave() {
  try {
    localStorage.setItem('reve_detoile_ruins_save_v2', JSON.stringify(save));
  } catch (e) {}
}

function manualSave() {
  persistSave();
  const btn = document.getElementById('btn-save');
  if (btn) {
    btn.textContent = '✦ 保存完了！';
    setTimeout(function() { btn.textContent = '✦ セーブ'; }, 1200);
  }
}

function addLog(text, speaker) {
  state.logs.push({ speaker: speaker || 'system', text: text });
  if (state.logs.length > 40) state.logs.shift();
}

function discoverItem(itemId) {
  if (save.discoveredZukan.indexOf(itemId) === -1) {
    save.discoveredZukan.push(itemId);
    addLog('✦ 新発見！図鑑に「' + ITEM_DB[itemId].name + '」が記録された。', 'event');
  }
}

function generateFloor(floorNum) {
  const rows = 9, cols = 17;
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push({ r: r, c: c, type: 'empty', revealed: false, cleared: false });
    }
    grid.push(row);
  }

  const startR = Math.floor(Math.random() * rows);
  const startC = 0;
  state.pos = { r: startR, c: startC };
  grid[startR][startC].type = 'start';
  grid[startR][startC].revealed = true;
  grid[startR][startC].cleared = true;

  let curR = startR, curC = startC;
  const pathCells = [{ r: curR, c: curC }];
  while (curC < cols - 1) {
    const moves = [];
    if (curC < cols - 1) moves.push({ r: curR, c: curC + 1 });
    if (curR > 0 && Math.random() < 0.45) moves.push({ r: curR - 1, c: curC });
    if (curR < rows - 1 && Math.random() < 0.45) moves.push({ r: curR + 1, c: curC });
    const next = moves[Math.floor(Math.random() * moves.length)];
    curR = next.r;
    curC = next.c;
    if (!pathCells.some(function(p) { return p.r === curR && p.c === curC; })) {
      pathCells.push({ r: curR, c: curC });
    }
  }

  const goal = pathCells[pathCells.length - 1];
  grid[goal.r][goal.c].type = (floorNum === state.maxFloors) ? 'altar' : 'stairs';

  const pool = ['gather', 'gather', 'enemy', 'enemy', 'event', 'rest', 'treasure'];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].type !== 'empty') continue;
      grid[r][c].type = pool[Math.floor(Math.random() * pool.length)];
    }
  }
  state.grid = grid;
}

function startExpedition() {
  state.mode = 'explore';
  state.floor = 1;
  state.hotaru.hp = state.hotaru.maxHp;
  state.nibe.hp = state.nibe.maxHp;
  state.frontChar = 'hotaru';
  state.enemy = null;
  state.defending = false;

  const relic = save.equippedRelic ? RELIC_DB[save.equippedRelic] : null;
  state.maxLight = 20 + (relic ? relic.bonusLight : 0);
  state.light = state.maxLight;

  state.bag = {
    heal_herb: save.warehouse.heal_herb || 0,
    bomb_flam: save.warehouse.bomb_flam || 0,
    mat_dust: save.warehouse.mat_dust || 0,
    mat_moss: 0,
    mat_gear: 0
  };
  save.warehouse.heal_herb = 0;
  save.warehouse.bomb_flam = 0;
  save.warehouse.mat_dust = 0;

  generateFloor(1);
  addLog('✦ ' + save.day + '日目：不思議な遺跡（第1階層）へ足を踏み入れた。', 'event');
  addLog('<span class="name-nibe">仁部</span>「光輝の残量に気をつけながら、点線の霧マスをタップして開拓しようか。」', 'nibe');
  persistSave();
  renderAll();
}

function returnToAtelier(isDefeated) {
  state.mode = 'atelier';
  state.enemy = null;
  save.day += 1;

  Object.keys(state.bag).forEach(function(k) {
    const count = isDefeated ? Math.floor(state.bag[k] / 2) : state.bag[k];
    save.warehouse[k] = (save.warehouse[k] || 0) + count;
    if (count > 0) discoverItem(k);
    state.bag[k] = 0;
  });

  if (isDefeated) {
    addLog('✦ 力尽きてしまい、アトリエへ緊急帰還した……（持ち帰り品の一部を失った）', 'event');
    addLog('<span class="name-hotaru">蛍</span>「すみません、私の判断が遅れたばかりに……次はもっと慎重に進みます。」', 'hotaru');
  } else {
    addLog('✦ 無事にアトリエへ帰還し、持ち帰り品を倉庫へ収納した！', 'event');
    addLog('<span class="name-nibe">仁部</span>「お疲れさま、<span class="name-hotaru">蛍</span>さん。くずぼしさんに採れたものを見てもらおうか。」', 'nibe');
  }

  state.kuzuQuote = 'くずぼし「おかえりなさい」';
  persistSave();
  renderAll();
}
function descendFloor() {
  if (state.floor < state.maxFloors) {
    state.floor += 1;
    if (state.floor > save.bestFloor) save.bestFloor = state.floor;
    generateFloor(state.floor);
    addLog('✦ 階段を降り、遺跡の第' + state.floor + '階層へ到達した！', 'event');
    persistSave();
    renderAll();
  }
}

function recoverLightWithDust() {
  const pool = state.mode === 'explore' ? state.bag : save.warehouse;
  if ((pool.mat_dust || 0) <= 0 || state.light >= state.maxLight) return;
  pool.mat_dust -= 1;
  state.light = Math.min(state.maxLight, state.light + 10);
  addLog('✦ 「星屑の欠片」をランタンに灯し、光輝が10回復した！', 'event');
  persistSave();
  renderAll();
}

function isAdjacent(r, c) {
  return Math.abs(r - state.pos.r) + Math.abs(c - state.pos.c) === 1;
}

function onTileClick(r, c) {
  if (state.mode !== 'explore' || state.enemy) return;
  const tile = state.grid[r][c];
  if (r === state.pos.r && c === state.pos.c) return;
  if (!tile.revealed && !isAdjacent(r, c)) return;

  const wasFog = !tile.revealed;
  state.pos = { r: r, c: c };
  tile.revealed = true;

  if (wasFog || Math.random() < 0.4) {
    state.light = Math.max(0, state.light - 1);
  }
  if (Math.random() < 0.35) {
    state.kuzuQuote = KUZU_IDLE_LINES[Math.floor(Math.random() * KUZU_IDLE_LINES.length)];
  }
  if (state.light === 0) {
    state.hotaru.hp = Math.max(1, state.hotaru.hp - 2);
    state.nibe.hp = Math.max(1, state.nibe.hp - 2);
    addLog('✦ 光輝が尽き、深い霧の冷気が二人の体力を奪う！（全員HP-2）', 'event');
  }
  if (wasFog && !tile.cleared) {
    triggerTileEvent(tile);
  }
  renderAll();
}

function triggerTileEvent(tile) {
  tile.cleared = true;
  if (tile.type === 'gather') {
    const mats = ['mat_dust', 'mat_moss', 'mat_gear'];
    const found = mats[Math.floor(Math.random() * mats.length)];
    state.bag[found] = (state.bag[found] || 0) + 1;
    discoverItem(found);
    addLog('✦ 素材採取部屋だ！「' + ITEM_DB[found].name + '」を見つけた。', 'event');
  } else if (tile.type === 'treasure') {
    const items = ['heal_herb', 'bomb_flam', 'mat_dust'];
    const found = items[Math.floor(Math.random() * items.length)];
    state.bag[found] = (state.bag[found] || 0) + 1;
    discoverItem(found);
    addLog('✦ 古びた箱を開け、「' + ITEM_DB[found].name + '」を手に入れた！', 'event');
  } else if (tile.type === 'rest') {
    state.hotaru.hp = Math.min(state.hotaru.maxHp, state.hotaru.hp + 8);
    state.nibe.hp = Math.min(state.nibe.maxHp, state.nibe.hp + 8);
    state.light = Math.min(state.maxLight, state.light + 5);
    addLog('✦ 穏やかな星灯りの泉を見つけた。（全員HP+8・光輝+5回復）', 'event');
  } else if (tile.type === 'enemy') {
    startBattle(false);
  } else if (tile.type === 'altar') {
    addLog('✦ 最深部の「星核の祭壇」にたどり着いた！守護者が立ちはだかる！', 'event');
    startBattle(true);
  } else if (tile.type === 'stairs') {
    addLog('✦ 下層へ続く石造りの階段を発見した。', 'event');
  } else if (tile.type === 'event') {
    if (Math.random() < 0.28) {
      save.miyaseMetCount += 1;
      const ev = MIYASE_EVENTS[Math.floor(Math.random() * MIYASE_EVENTS.length)];
      state.bag[ev.gift] = (state.bag[ev.gift] || 0) + 1;
      discoverItem(ev.gift);
      addLog('✦ 【奇妙な遭遇】通路の隅で、瀕死の宮瀬が壁に寄りかかっていた！', 'event');
      addLog(ev.line1);
      addLog(ev.line2, 'hotaru');
      persistSave();
    } else {
      state.light = Math.min(state.maxLight, state.light + 6);
      addLog('✦ 壁一面に逆さまの星座が浮かび上がり、淡い光がランタンを満たした。（光輝+6）', 'event');
    }
  }
}

function startBattle(isBoss) {
  const base = isBoss ? ENEMIES[3] : ENEMIES[Math.min(state.floor - 1, 2)];
  state.enemy = {
    name: base.name,
    hp: base.hp + (state.floor - 1) * 4,
    maxHp: base.hp + (state.floor - 1) * 4,
    atk: base.atk + (state.floor - 1),
    drop: base.drop,
    isBoss: !!base.isBoss
  };
  state.defending = false;
  addLog('✦ 「' + state.enemy.name + '」が現れた！', 'event');
}

function battleAttack() {
  if (!state.enemy) return;
  const relic = save.equippedRelic ? RELIC_DB[save.equippedRelic] : null;
  const bonus = relic ? relic.bonusAtk : 0;
  let dmg = state.frontChar === 'hotaru' ? 8 + bonus : 7 + bonus;

  if (state.frontChar === 'hotaru') {
    addLog('<span class="name-hotaru">蛍</span>「はあっ──！」二刀の大剣が切り裂き、<span class="name-nibe">仁部</span>が後衛から精密射撃で追撃！（' + dmg + 'ダメージ）', 'hotaru');
  } else {
    addLog('<span class="name-nibe">仁部</span>「空間収納、切り替え──」前衛からの至近射撃に<span class="name-hotaru">蛍</span>が刃を合わせる！（' + dmg + 'ダメージ）', 'nibe');
  }

  state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
  if (state.enemy.hp === 0) { winBattle(); return; }
  enemyTurn();
  renderAll();
}

function battleHeal() {
  const pool = state.mode === 'explore' ? state.bag : save.warehouse;
  if ((pool.heal_herb || 0) <= 0) return;
  pool.heal_herb -= 1;
  state.hotaru.hp = Math.min(state.hotaru.maxHp, state.hotaru.hp + 10);
  state.nibe.hp = Math.min(state.nibe.maxHp, state.nibe.hp + 10);
  addLog('✦ 「星露の薬草」を使用し、二人のHPが10回復した！', 'event');
  if (state.enemy) enemyTurn();
  renderAll();
}

function battleBomb() {
  if (!state.enemy || (state.bag.bomb_flam || 0) <= 0) return;
  state.bag.bomb_flam -= 1;
  state.enemy.hp = Math.max(0, state.enemy.hp - 16);
  addLog('✦ くずぼし製の「フラム」を投擲！敵に16の固定ダメージ！', 'event');
  if (state.enemy.hp === 0) { winBattle(); return; }
  enemyTurn();
  renderAll();
}

function battleSwap() {
  state.frontChar = (state.frontChar === 'hotaru') ? 'nibe' : 'hotaru';
  const nameHtml = state.frontChar === 'hotaru'
    ? '<span class="name-hotaru">蛍</span>'
    : '<span class="name-nibe">仁部</span>';

  if (state.enemy) {
    state.defending = true;
    addLog('✦ 陣形交代！' + nameHtml + 'が前衛に出て身構えた（このターンの被ダメージ半減）', 'event');
    enemyTurn();
  } else {
    addLog('✦ 隊列を整え、' + nameHtml + 'が前衛に立った。');
  }
  renderAll();
}

function enemyTurn() {
  if (!state.enemy) return;
  let rawDmg = state.enemy.atk;
  if (state.defending) {
    rawDmg = Math.max(1, Math.floor(rawDmg / 2));
    state.defending = false;
  }
  const target = (Math.random() < 0.8) ? state.frontChar : (state.frontChar === 'hotaru' ? 'nibe' : 'hotaru');
  state[target].hp = Math.max(0, state[target].hp - rawDmg);
  const targetName = target === 'hotaru' ? '<span class="name-hotaru">蛍</span>' : '<span class="name-nibe">仁部</span>';
  addLog('✦ ' + state.enemy.name + 'の攻撃！' + targetName + 'に ' + rawDmg + ' のダメージ。');

  if (state.hotaru.hp === 0 || state.nibe.hp === 0) {
    returnToAtelier(true);
  }
}

function winBattle() {
  const dropId = state.enemy.drop;
  const wasBoss = state.enemy.isBoss;
  state.bag[dropId] = (state.bag[dropId] || 0) + 1;
  discoverItem(dropId);
  addLog('✦ 「' + state.enemy.name + '」を撃破！「' + ITEM_DB[dropId].name + '」を獲得した！', 'event');
  state.enemy = null;
  if (wasBoss) {
    addLog('✦ 最深部の守護者を退け、遺跡の踏破に成功した！', 'event');
  }
  renderAll();
}

function switchAtelierTab(tab) {
  state.atelierTab = tab;
  document.querySelectorAll('.tab-btn').forEach(function(b) { b.classList.remove('active'); });
  document.getElementById('tab-' + tab).classList.add('active');
  renderAtelierContent();
}

function equipRelic(rid) {
  save.equippedRelic = rid;
  persistSave();
  renderAll();
}

function craftItem(type) {
  if (type === 'compass_2' && (save.warehouse.mat_dust || 0) >= 2) {
    save.warehouse.mat_dust -= 2;
    save.unlockedRelics.push('compass_2');
    save.equippedRelic = 'compass_2';
    state.kuzuQuote = 'くずぼし「綺麗にできましたね」';
  } else if (type === 'sword_1' && (save.warehouse.mat_moss || 0) >= 1 && (save.warehouse.mat_dust || 0) >= 1) {
    save.warehouse.mat_moss -= 1;
    save.warehouse.mat_dust -= 1;
    save.unlockedRelics.push('sword_1');
    save.equippedRelic = 'sword_1';
    state.kuzuQuote = 'くずぼし「いい仕上がりです」';
  } else if (type === 'sword_2' && (save.warehouse.mat_gear || 0) >= 1) {
    save.warehouse.mat_gear -= 1;
    save.unlockedRelics.push('sword_2');
    save.equippedRelic = 'sword_2';
    state.kuzuQuote = 'くずぼし「完璧ですよー」';
  } else if (type === 'heal_herb' && (save.warehouse.mat_moss || 0) >= 1) {
    save.warehouse.mat_moss -= 1;
    save.warehouse.heal_herb = (save.warehouse.heal_herb || 0) + 1;
    discoverItem('heal_herb');
  } else if (type === 'bomb_flam' && (save.warehouse.mat_dust || 0) >= 1) {
    save.warehouse.mat_dust -= 1;
    save.warehouse.bomb_flam = (save.warehouse.bomb_flam || 0) + 1;
    discoverItem('bomb_flam');
  }
  persistSave();
  renderAll();
}
