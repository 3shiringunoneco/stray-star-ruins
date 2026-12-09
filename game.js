let save = loadSave();

let state = {
  mode: 'atelier',
  atelierTab: 'relics',
  floor: 1,
  maxFloors: 3,
  level: 1,
  exp: 0,
  nextExp: 15,
  hotaru: { name: '蛍', hp: 14, maxHp: 14 },
  nibe:   { name: '仁部', hp: 11, maxHp: 11 },
  frontChar: 'hotaru',
  light: 14,
  maxLight: 14,
  darkSteps: 0,
  bag: { mat_dust: 0, mat_herb: 0, heal_salve: 0, bomb_flam: 0 },
  grid: [],
  pos: { r: 3, c: 0 },
  lastRevealed: null,
  enemy: null,
  swapLeft: 3,
  swapCooldown: false,
  kuzuQuote: 'くずぼし「暇ですねえ…」',
  logs: [
    { speaker: 'system', text: '✦ 星見のアトリエへようこそ。' },
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「<span class="name-nibe">仁部</span>さん、いつでも遺跡へ出発できます。」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「うん、羅針盤と道具の確認ができたら向かおうか。」' }
  ]
};

function loadSave() {
  try {
    const raw = localStorage.getItem('mayoiboshi_ruins_save_v3');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        day: parsed.day || 1,
        bestFloor: parsed.bestFloor || 1,
        compassLv: parsed.compassLv || 1,
        kuzuPoint: parsed.kuzuPoint || 0,
        warehouse: Object.assign({ mat_dust: 2, mat_herb: 1, heal_salve: 1, bomb_flam: 1 }, parsed.warehouse || {}),
        miyaseMetCount: parsed.miyaseMetCount || 0
      };
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_SAVE));
}

function persistSave() {
  try {
    localStorage.setItem('mayoiboshi_ruins_save_v3', JSON.stringify(save));
  } catch (e) {}
}

function persistSave() {
  try {
    localStorage.setItem('mayoiboshi_ruins_save_v2', JSON.stringify(save));
  } catch (e) {}
}

function addLog(text, speaker) {
  state.logs.push({ speaker: speaker || 'system', text: text });
  if (state.logs.length > 35) state.logs.shift();
}

function getCompassInfo() {
  return COMPASS_LEVELS.find(function(c) { return c.lv === save.compassLv; }) || COMPASS_LEVELS[0];
}

// 周囲4マスの壁を目視で自動的に晴らす
function revealAdjacentWalls() {
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  dirs.forEach(function(d) {
    const nr = state.pos.r + d[0];
    const nc = state.pos.c + d[1];
    if (nr >= 0 && nr < 7 && nc >= 0 && nc < 13) {
      if (state.grid[nr][nc].type === 'wall') {
        state.grid[nr][nc].revealed = true;
        state.grid[nr][nc].cleared = true;
      }
    }
  });
}

function generateFloor(floorNum) {
  const rows = 7, cols = 13;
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
  state.lastRevealed = null;
  grid[startR][startC].type = 'start';
  grid[startR][startC].revealed = true;
  grid[startR][startC].cleared = true;

  // 入口から階段までの正規ルートを確保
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

  // 拾えるのは「星屑の欠片」と「薬草」のみ＋壁迂回
  const pool = ['wall', 'wall', 'dust', 'herb', 'enemy', 'enemy', 'event', 'rest'];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].type !== 'empty') continue;
      const isOnMainPath = pathCells.some(function(p) { return p.r === r && p.c === c; });
      if (isOnMainPath) {
        const pathPool = ['empty', 'dust', 'herb', 'enemy', 'event', 'rest'];
        grid[r][c].type = pathPool[Math.floor(Math.random() * pathPool.length)];
      } else {
        grid[r][c].type = pool[Math.floor(Math.random() * pool.length)];
      }
    }
  }
  state.grid = grid;
  revealAdjacentWalls();
}

function startExpedition() {
  state.mode = 'explore';
  state.floor = 1;
  state.level = 1;
  state.exp = 0;
  state.nextExp = 15;
  state.hotaru = { name: '蛍', hp: 14, maxHp: 14 };
  state.nibe = { name: '仁部', hp: 11, maxHp: 11 };
  state.frontChar = 'hotaru';
  state.enemy = null;
  state.swapLeft = 3;
  state.swapCooldown = false;
  state.darkSteps = 0;

  const comp = getCompassInfo();
  state.maxLight = comp.maxLight;
  state.light = state.maxLight;

  // 倉庫にある星屑・サルヴ・フラムを携行バッグへ移す（薬草は交換用なので倉庫に残す）
  state.bag = {
    mat_dust: save.warehouse.mat_dust || 0,
    mat_herb: 0,
    heal_salve: save.warehouse.heal_salve || 0,
    bomb_flam: save.warehouse.bomb_flam || 0
  };
  save.warehouse.mat_dust = 0;
  save.warehouse.heal_salve = 0;
  save.warehouse.bomb_flam = 0;

  generateFloor(1);
  addLog('✦ ' + save.day + '日目：まよいぼしの遺跡 1Fへ出発！', 'event');
  persistSave();
  renderAll();
}

function returnToAtelier(isDefeated) {
  state.mode = 'atelier';
  state.enemy = null;
  save.day += 1;

  if (isDefeated) {
    // 全滅時は携行アイテム全ロスト
    state.bag = { mat_dust: 0, mat_herb: 0, heal_salve: 0, bomb_flam: 0 };
    addLog('✦ 力尽きてしまった……携行していたアイテムをすべて失った！', 'event');
    addLog('<span class="name-hotaru">蛍</span>「すみません……次はもっと慎重に進みます。」', 'hotaru');
  } else {
    Object.keys(state.bag).forEach(function(k) {
      save.warehouse[k] = (save.warehouse[k] || 0) + (state.bag[k] || 0);
      state.bag[k] = 0;
    });
    addLog('✦ 無事にアトリエへ帰還し、持ち帰り品を収納した！', 'event');
    addLog('<span class="name-nibe">仁部</span>「お疲れさま、<span class="name-hotaru">蛍</span>さん。」', 'nibe');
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
    addLog('✦ 階段を降り、遺跡 ' + state.floor + 'F へ到達！', 'event');
    persistSave();
    renderAll();
  }
}

function recoverLightWithDust() {
  if (state.mode !== 'explore') return;
  if ((state.bag.mat_dust || 0) <= 0 || state.light >= state.maxLight) return;
  state.bag.mat_dust -= 1;
  state.light = Math.min(state.maxLight, state.light + 5);
  state.darkSteps = 0;
  addLog('✦ 星屑の欠片を灯し、光輝が5回復した！', 'event');
  renderAll();
}

function isAdjacent(r, c) {
  return Math.abs(r - state.pos.r) + Math.abs(c - state.pos.c) === 1;
}

function onTileClick(r, c) {
  if (state.mode !== 'explore' || state.enemy) return;
  const tile = state.grid[r][c];
  if (r === state.pos.r && c === state.pos.c) return;
  if (!isAdjacent(r, c)) return;
  if (tile.type === 'wall') return;

  const wasFog = !tile.revealed;
  state.pos = { r: r, c: c };
  tile.revealed = true;
  state.lastRevealed = wasFog ? (r + ',' + c) : null;
  revealAdjacentWalls();

  state.light = Math.max(0, state.light - 1);

  if (Math.random() < 0.35) {
    state.kuzuQuote = KUZU_IDLE_LINES[Math.floor(Math.random() * KUZU_IDLE_LINES.length)];
  }

  if (state.light === 0) {
    state.darkSteps += 1;
    state.hotaru.hp = Math.max(0, state.hotaru.hp - 1);
    state.nibe.hp = Math.max(0, state.nibe.hp - 1);
    addLog('✦ 光輝が尽き、深い霧が体力を奪う！（全員HP-1）', 'event');

    if (state.hotaru.hp === 0 || state.nibe.hp === 0) {
      returnToAtelier(true);
      return;
    }
    if (state.darkSteps >= 3 && Math.random() < 0.55) {
      addLog('✦ 【警告】暗闇から鎖の音が響く……『深淵の刈り取り手』が現れた！', 'event');
      startReaperBattle();
      renderAll();
      return;
    }
  } else {
    state.darkSteps = 0;
  }

  if (wasFog && !tile.cleared) {
    triggerTileEvent(tile);
  }
  renderAll();
}

function triggerTileEvent(tile) {
  tile.cleared = true;
  if (tile.type === 'dust') {
    state.bag.mat_dust = (state.bag.mat_dust || 0) + 1;
    addLog('✦ 「星屑の欠片」を拾った！', 'event');
  } else if (tile.type === 'herb') {
    state.bag.mat_herb = (state.bag.mat_herb || 0) + 1;
    addLog('✦ 「薬草」を摘み取った！', 'event');
  } else if (tile.type === 'rest') {
    state.hotaru.hp = Math.min(state.hotaru.maxHp, state.hotaru.hp + 5);
    state.nibe.hp = Math.min(state.nibe.maxHp, state.nibe.hp + 5);
    state.light = Math.min(state.maxLight, state.light + 3);
    addLog('✦ 星灯りの泉でひと休み。（全員HP+5・光輝+3）', 'event');
  } else if (tile.type === 'enemy') {
    startBattle(false);
  } else if (tile.type === 'altar') {
    addLog('✦ 最深部の「星核の祭壇」にたどり着いた！', 'event');
    startBattle(true);
  } else if (tile.type === 'stairs') {
    addLog('✦ 下層へ続く階段を見つけた。', 'event');
  } else if (tile.type === 'event') {
    if (Math.random() < 0.3) {
      save.miyaseMetCount += 1;
      const ev = MIYASE_EVENTS[Math.floor(Math.random() * MIYASE_EVENTS.length)];
      state.bag[ev.gift] = (state.bag[ev.gift] || 0) + 1;
      addLog('✦ 【遭遇】通路の隅に瀕死の宮瀬がいた！', 'event');
      addLog(ev.line1);
      addLog(ev.line2, 'hotaru');
      persistSave();
    } else {
      state.bag.mat_dust = (state.bag.mat_dust || 0) + 1;
      addLog('✦ 崩れた石碑の影に「星屑の欠片」が落ちていた。', 'event');
    }
  }
}

function startBattle(isBoss) {
  const base = isBoss ? ENEMIES[3] : ENEMIES[Math.min(state.floor - 1, 2)];
  const scale = (state.floor - 1);
  state.enemy = {
    name: base.name,
    hp: base.hp + scale * 6,
    maxHp: base.hp + scale * 6,
    atk: base.atk + scale * 2 + (state.light === 0 ? 2 : 0),
    exp: base.exp + scale * 6,
    drop: base.drop,
    isBoss: !!base.isBoss
  };
  state.swapLeft = 3;
  state.swapCooldown = false;
  addLog('✦ 「' + state.enemy.name + '」が現れた！', 'event');
}

function startReaperBattle() {
  state.enemy = {
    name: '深淵の刈り取り手',
    hp: 99,
    maxHp: 99,
    atk: 14,
    exp: 80,
    drop: 'mat_dust',
    isBoss: false
  };
  state.swapLeft = 3;
  state.swapCooldown = false;
}

function getFrontBaseDamage() {
  const lvBonus = (state.level - 1) * 2;
  return (state.frontChar === 'hotaru' ? 6 : 4) + lvBonus;
}

function battleAttack() {
  if (!state.enemy) return;
  const dmg = getFrontBaseDamage();

  if (state.frontChar === 'hotaru') {
    addLog('<span class="name-hotaru">蛍</span>「はあっ──！」大剣の斬撃！（' + dmg + 'ダメージ）', 'hotaru');
    state.enemy.hp = Math.max(0, state.enemy.hp - dmg);

    if (state.enemy.hp > 0 && Math.random() < 0.4) {
      const assist = 3 + (state.level - 1);
      state.enemy.hp = Math.max(0, state.enemy.hp - assist);
      addLog('<span class="name-nibe">仁部</span>「援護するよ」後衛からの精密射撃！（+' + assist + 'ダメージ）', 'nibe');
    }
  } else {
    addLog('<span class="name-nibe">仁部</span>「狙いは外さない」至近射撃！（' + dmg + 'ダメージ）', 'nibe');
    state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
  }

  state.swapCooldown = false;
  if (state.enemy.hp === 0) { winBattle(); return; }
  enemyTurn();
  renderAll();
}

function battleHeal() {
  if (state.mode !== 'explore') return;
  const isFull = (state.hotaru.hp >= state.hotaru.maxHp && state.nibe.hp >= state.nibe.maxHp);
  if ((state.bag.heal_salve || 0) <= 0 || isFull) return;

  state.bag.heal_salve -= 1;
  state.hotaru.hp = Math.min(state.hotaru.maxHp, state.hotaru.hp + 14);
  state.nibe.hp = Math.min(state.nibe.maxHp, state.nibe.hp + 14);
  state.swapCooldown = false;
  addLog('✦ 「ヒーリングサルヴ」で二人のHPが14回復した！', 'event');
  if (state.enemy) enemyTurn();
  renderAll();
}

function battleBomb() {
  if (state.mode !== 'explore' || !state.enemy || (state.bag.bomb_flam || 0) <= 0) return;
  state.bag.bomb_flam -= 1;
  state.swapCooldown = false;
  state.enemy.hp = Math.max(0, state.enemy.hp - 16);
  addLog('✦ 「フラム」を投擲！敵に16ダメージ！', 'event');
  if (state.enemy.hp === 0) { winBattle(); return; }
  enemyTurn();
  renderAll();
}

function battleSwap() {
  if (state.mode !== 'explore' || !state.enemy) return;
  if (state.swapLeft <= 0 || state.swapCooldown) return;

  state.frontChar = (state.frontChar === 'hotaru') ? 'nibe' : 'hotaru';
  state.swapLeft -= 1;
  state.swapCooldown = true;

  const dmg = Math.max(1, Math.floor(getFrontBaseDamage() / 2));
  const nameHtml = state.frontChar === 'hotaru'
    ? '<span class="name-hotaru">蛍</span>'
    : '<span class="name-nibe">仁部</span>';

  state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
  addLog('✦ ' + nameHtml + 'が割り込み交代！（' + dmg + 'ダメージ・敵が怯んだ！）', 'event');

  if (state.enemy.hp === 0) { winBattle(); return; }
  renderAll();
}

function enemyTurn() {
  if (!state.enemy) return;
  const rawDmg = state.enemy.atk;

  if (Math.random() < 0.15) {
    const backKey = state.frontChar === 'hotaru' ? 'nibe' : 'hotaru';
    const strayDmg = Math.max(1, Math.floor(rawDmg / 2));
    state[backKey].hp = Math.max(0, state[backKey].hp - strayDmg);
    const backName = backKey === 'hotaru' ? '<span class="name-hotaru">蛍</span>' : '<span class="name-nibe">仁部</span>';
    addLog('✦ 流れ弾が後衛の' + backName + 'に掠めた！（' + strayDmg + 'ダメージ）');
  } else {
    state[state.frontChar].hp = Math.max(0, state[state.frontChar].hp - rawDmg);
    const frontName = state.frontChar === 'hotaru' ? '<span class="name-hotaru">蛍</span>' : '<span class="name-nibe">仁部</span>';
    addLog('✦ ' + state.enemy.name + 'の攻撃！前衛の' + frontName + 'に' + rawDmg + 'ダメージ。');
  }

  if (state.hotaru.hp === 0 || state.nibe.hp === 0) {
    returnToAtelier(true);
  }
}

function winBattle() {
  const dropId = state.enemy.drop;
  const wasBoss = state.enemy.isBoss;
  const gainedExp = state.enemy.exp;

  state.bag[dropId] = (state.bag[dropId] || 0) + 1;
  addLog('✦ 「' + state.enemy.name + '」を撃破！「' + ITEM_DB[dropId].name + '」と経験値' + gainedExp + 'を獲得！', 'event');
  state.enemy = null;

  state.exp += gainedExp;
  while (state.exp >= state.nextExp) {
    state.exp -= state.nextExp;
    state.level += 1;
    state.nextExp = Math.floor(state.nextExp * 1.4);
    state.hotaru.maxHp += 4;
    state.nibe.maxHp += 3;
    state.hotaru.hp = Math.min(state.hotaru.maxHp, state.hotaru.hp + 6);
    state.nibe.hp = Math.min(state.nibe.maxHp, state.nibe.hp + 5);
    addLog('✦ 【LEVEL UP!】探索Lv.' + state.level + ' に上がった！', 'event');
  }

  if (wasBoss) {
    addLog('✦ 最深部の守護者を退け、『まよいぼしの遺跡』を踏破した！', 'event');
  }
  renderAll();
}

function switchAtelierTab(tab) {
  state.atelierTab = tab;
  document.querySelectorAll('.tab-btn').forEach(function(b) { b.classList.remove('active'); });
  document.getElementById('tab-' + tab).classList.add('active');
  renderAtelierContent();
}

function upgradeCompass() {
  if (state.mode !== 'atelier') return;
  const next = COMPASS_LEVELS.find(function(c) { return c.lv === save.compassLv + 1; });
  if (!next || (save.warehouse.mat_dust || 0) < next.costDust) return;
  save.warehouse.mat_dust -= next.costDust;
  save.compassLv = next.lv;
  state.kuzuQuote = 'くずぼし「綺麗に直せましたよ」';
  addLog('✦ 「' + next.name + '」へ強化した！（最大光輝 ' + next.maxLight + '）', 'event');
  persistSave();
  renderAll();
}

function exchangeHerbToPoint() {
  if (state.mode !== 'atelier') return;
  const count = save.warehouse.mat_herb || 0;
  if (count <= 0) return;
  save.warehouse.mat_herb = 0;
  save.kuzuPoint += count * 10;
  state.kuzuQuote = 'くずぼし「いい薬草ですねえ」';
  addLog('✦ 薬草 ×' + count + ' を渡して ' + (count * 10) + ' ポイント獲得した！', 'event');
  persistSave();
  renderAll();
}

function redeemPointItem(itemId, cost) {
  if (state.mode !== 'atelier' || save.kuzuPoint < cost) return;
  save.kuzuPoint -= cost;
  save.warehouse[itemId] = (save.warehouse[itemId] || 0) + 1;
  state.kuzuQuote = 'くずぼし「どうぞ、気をつけて」';
  addLog('✦ 「' + ITEM_DB[itemId].name + '」と交換した！', 'event');
  persistSave();
  renderAll();
}
