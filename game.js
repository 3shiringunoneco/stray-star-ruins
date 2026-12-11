let save = loadSave();

let state = {
  mode: 'atelier',
  atelierTab: 'relics',
  floor: 1,
  maxFloors: 5,
  level: 1,
  exp: 0,
  nextExp: 15,
  hotaru: { name: '蛍', hp: 20, maxHp: 20 },
  nibe:   { name: '仁部', hp: 13, maxHp: 13 },
  frontChar: 'hotaru',
  light: 15,
  maxLight: 15,
  lowLightWarned: false,
  darkSteps: 0,
  bag: { mat_dust: 0, mat_herb: 0, heal_salve: 0, bomb_flam: 0 },
  grid: [],
  pos: { r: 3, c: 0 },
  lastRevealed: null,
  enemy: null,
  swapLeft: 3,
  swapCooldown: false,
  kuzuQuote: '✦ くずぼし「暇ですねえ……」',
  logs: [
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「<span class="name-nibe">仁部</span>さん、いつでも遺跡へ出発できます」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「うん。装備の確認ができたら向かおうか」' }
  ]
};

function loadSave() {
  try {
    const raw = localStorage.getItem('mayoiboshi_ruins_save_v6');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        day: parsed.day || 1,
        bestFloor: parsed.bestFloor || 1,
        lanternLv: parsed.lanternLv || 1,
        kuzuPoint: parsed.kuzuPoint || 0,
        clearCount: parsed.clearCount || 0,
        warehouse: Object.assign({ mat_dust: 2, mat_herb: 1, heal_salve: 1, bomb_flam: 1 }, parsed.warehouse || {}),
        miyaseMetCount: parsed.miyaseMetCount || 0,
        seenOp: !!parsed.seenOp
      };
    }
  } catch (e) {}
  return Object.assign({ seenOp: false }, JSON.parse(JSON.stringify(DEFAULT_SAVE)));
}

function persistSave() {
  try {
    localStorage.setItem('mayoiboshi_ruins_save_v6', JSON.stringify(save));
  } catch (e) {}
}

function addLog(text, speaker) {
  state.logs.push({ speaker: speaker || 'system', text: text });
  if (state.logs.length > 80) state.logs.shift();
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getLanternInfo() {
  return LANTERN_LEVELS.find(function(c) { return c.lv === save.lanternLv; }) || LANTERN_LEVELS[0];
}

let opIndex = 0;

function renderOpStep() {
  const step = OP_STEPS[opIndex];
  const spEl = document.getElementById('ui-op-speaker');
  const txEl = document.getElementById('ui-op-text');
  const prEl = document.getElementById('ui-op-progress');
  if (spEl) {
    spEl.innerHTML = '<span class="star">✦</span><span class="' + step.cls + '">' + step.speaker + '</span>';
  }
  if (txEl) txEl.textContent = step.text;
  if (prEl) prEl.textContent = 'タップして次へ ・ (' + (opIndex + 1) + '/' + OP_STEPS.length + ')';
}

function startOpScreen() {
  opIndex = 0;
  renderOpStep();
  const scr = document.getElementById('ui-op-screen');
  if (scr) scr.style.display = 'flex';
}

function nextOpStep() {
  opIndex += 1;
  if (opIndex >= OP_STEPS.length) {
    skipOp();
  } else {
    renderOpStep();
  }
}

function refreshAppLayout() {
  window.scrollTo(0, 0);
  const grid = document.querySelector('.app-grid');
  if (grid) {
    void grid.offsetHeight;
  }
  if (typeof renderAll === 'function') {
    renderAll();
  }
}

function skipOp() {
  const scr = document.getElementById('ui-op-screen');
  if (scr) scr.style.display = 'none';
  requestAnimationFrame(function() {
    refreshAppLayout();
    setTimeout(refreshAppLayout, 80);
  });
}

window.addEventListener('orientationchange', function() {
  setTimeout(refreshAppLayout, 120);
});

if (!save.seenOp) {
  save.seenOp = true;
  persistSave();
  window.addEventListener('DOMContentLoaded', startOpScreen);
}

function isLitNow(r, c) {
  if (state.mode !== 'explore') return false;
  const lan = getLanternInfo();
  const dr = Math.abs(r - state.pos.r);
  const dc = Math.abs(c - state.pos.c);
  const isOrtho = (dr === 0 && dc <= lan.ortho) || (dc === 0 && dr <= lan.ortho);
  const isDiag = (dr > 0 && dc > 0 && Math.max(dr, dc) <= lan.diag);
  return isOrtho || isDiag;
}

function updateLanternSight() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (isLitNow(r, c)) {
        state.grid[r][c].sighted = true;
      }
    }
  }
}

function generateFloor(floorNum) {
  const rows = 9, cols = 9;
  state.grid = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push({ type: 'empty', visited: false, sighted: false });
    }
    state.grid.push(row);
  }

  const startR = Math.floor(Math.random() * rows);
  const startC = Math.floor(Math.random() * cols);
  state.pos = { r: startR, c: startC };
  state.grid[startR][startC].type = 'start';
  state.grid[startR][startC].visited = true;

  const goalCandidates = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dist = Math.abs(r - startR) + Math.abs(c - startC);
      if (dist >= 8) goalCandidates.push({ r, c });
    }
  }
  const goal = goalCandidates[Math.floor(Math.random() * goalCandidates.length)];
  const goalType = (floorNum === state.maxFloors) ? 'altar' : 'stairs';
  state.grid[goal.r][goal.c].type = goalType;

  const pathSet = new Set([startR + ',' + startC, goal.r + ',' + goal.c]);
  let curR = startR, curC = startC;
  while (curR !== goal.r || curC !== goal.c) {
    const moves = [];
    if (curR < goal.r) moves.push({ dr: 1, dc: 0 });
    if (curR > goal.r) moves.push({ dr: -1, dc: 0 });
    if (curC < goal.c) moves.push({ dr: 0, dc: 1 });
    if (curC > goal.c) moves.push({ dr: 0, dc: -1 });
    if (Math.random() < 0.25) {
      const side = [
        { dr: -1, dc: 0 }, { dr: 1, dc: 0 },
        { dr: 0, dc: -1 }, { dr: 0, dc: 1 }
      ].filter(m => {
        const nr = curR + m.dr, nc = curC + m.dc;
        return nr >= 0 && nr < rows && nc >= 0 && nc < cols;
      });
      if (side.length > 0) {
        const pick = side[Math.floor(Math.random() * side.length)];
        curR += pick.dr;
        curC += pick.dc;
        pathSet.add(curR + ',' + curC);
        continue;
      }
    }
    const step = moves[Math.floor(Math.random() * moves.length)];
    curR += step.dr;
    curC += step.dc;
    pathSet.add(curR + ',' + curC);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (pathSet.has(r + ',' + c)) continue;
      const rnd = Math.random();
      if (rnd < 0.42) {
        state.grid[r][c].type = 'empty';
      } else {
        const sub = Math.random();
        if (sub < 0.16) state.grid[r][c].type = 'wall';
        else if (sub < 0.38) state.grid[r][c].type = 'dust';
        else if (sub < 0.52) state.grid[r][c].type = 'herb';
        else if (sub < 0.75) state.grid[r][c].type = 'enemy';
        else if (sub < 0.95) state.grid[r][c].type = 'event';
        else state.grid[r][c].type = 'rest';
      }
    }
  }

  state.lastRevealed = null;
  updateLanternSight();
}
function startExpedition() {
  state.mode = 'explore';
  state.floor = 1;
  state.level = 1;
  state.exp = 0;
  state.nextExp = 15;
  state.hotaru = { name: '蛍', hp: 20, maxHp: 20 };
  state.nibe = { name: '仁部', hp: 13, maxHp: 13 };
  state.frontChar = 'hotaru';
  state.enemy = null;
  state.swapLeft = 3;
  state.swapCooldown = false;
  state.darkSteps = 0;
  state.lowLightWarned = false;

  const lan = getLanternInfo();
  state.maxLight = lan.maxLight;
  state.light = state.maxLight;

  const leftHerbs = save.warehouse.mat_herb || 0;
  if (leftHerbs > 0) {
    save.warehouse.mat_herb = 0;
    save.kuzuPoint += leftHerbs;
    addLog('✦ 残っていた薬草 ×' + leftHerbs + ' を引換券 ' + leftHerbs + ' 枚に変換した！', 'event');
  }

  state.bag = {
    mat_dust: 0,
    mat_herb: 0,
    heal_salve: save.warehouse.heal_salve || 0,
    bomb_flam: save.warehouse.bomb_flam || 0
  };
  save.warehouse.heal_salve = 0;
  save.warehouse.bomb_flam = 0;

  generateFloor(1);
  addLog('✦ ' + save.day + '日目：まよいぼしの遺跡 1Fへ出発！', 'event');

  const dep = pickRandom(DEPART_LINES);
  dep.forEach(function(l) { addLog(l.text, l.speaker); });

  state.kuzuQuote = '✦ くずぼし「お気をつけて！」';
  persistSave();
  renderAll();
}

function returnToAtelier(isDefeated) {
  if (typeof closeStairsModal === 'function') closeStairsModal();
  state.mode = 'atelier';
  state.enemy = null;
  save.day += 1;

  if (isDefeated) {
    state.bag = { mat_dust: 0, mat_herb: 0, heal_salve: 0, bomb_flam: 0 };
    addLog('✦ 力尽きてしまった……携行していたアイテムをすべて失った！', 'event');
    addLog('<span class="name-hotaru">蛍</span>「すみません……次はもっと慎重に進みます」', 'hotaru');
    addLog('<span class="name-nibe">仁部</span>「大丈夫大丈夫、とにかく帰れてよかった」', 'nibe');
    state.kuzuQuote = '✦ くずぼし「とにかく無事でよかったです」';
  } else {
    const herbs = state.bag.mat_herb || 0;
    const dusts = state.bag.mat_dust || 0;
    const isMaxLantern = (save.lanternLv >= LANTERN_LEVELS.length);
    let earnedTickets = herbs;

    if (isMaxLantern && dusts > 0) {
      earnedTickets += dusts;
      addLog('✦ ランタン最大強化済のため、星屑の欠片も引換券に変換した！', 'event');
    } else if (dusts > 0) {
      save.warehouse.mat_dust = (save.warehouse.mat_dust || 0) + dusts;
    }

    if (earnedTickets > 0) {
      save.kuzuPoint += earnedTickets;
    }

    save.warehouse.heal_salve = (save.warehouse.heal_salve || 0) + (state.bag.heal_salve || 0);
    save.warehouse.bomb_flam = (save.warehouse.bomb_flam || 0) + (state.bag.bomb_flam || 0);
    state.bag = { mat_dust: 0, mat_herb: 0, heal_salve: 0, bomb_flam: 0 };
    addLog('✦ アトリエへ帰還！' + (earnedTickets > 0 ? '（引換券 +' + earnedTickets + '枚 獲得）' : ''), 'event');
    addLog('<span class="name-nibe">仁部</span>「お疲れさま、<span class="name-hotaru">蛍</span>さん」', 'nibe');
    addLog('<span class="name-hotaru">蛍</span>「<span class="name-nibe">仁部</span>さんも、お疲れさまでした」', 'hotaru');

    if (save.kuzuPoint >= 10) {
      state.kuzuQuote = '✦ くずぼし「大盤振る舞いですね」';
    } else {
      state.kuzuQuote = '✦ くずぼし「おかえりなさい！」';
    }
  }

  // 30日経過（31日目に突入）でタイムアップED
  if (save.day > 30) {
    save.day = 30;
    TIMEUP_GAMEOVER_ED.forEach(function(l) { addLog(l.text, l.speaker); });
    state.kuzuQuote = '✦ くずぼし「お疲れさまでした！」';
    persistSave();
    renderAll();
    if (typeof showTimeUpModal === 'function') showTimeUpModal();
    return;
  }

  persistSave();
  renderAll();
}

function descendFloor() {
  if (state.floor < state.maxFloors) {
    state.floor += 1;
    if (state.floor > save.bestFloor) save.bestFloor = state.floor;
    generateFloor(state.floor);
    addLog('✦ 階段を降り、遺跡 ' + state.floor + 'F へ到達！', 'event');

    const pair = (Math.random() < 0.35)
      ? DESCEND_LINES.alt
      : (state.floor === 2 ? DESCEND_LINES.f2 : DESCEND_LINES.f3);
    pair.forEach(function(l) { addLog(l.text, l.speaker); });

    persistSave();
    renderAll();
  }
}

function checkLanternStatus() {
  const lan = getLanternInfo();
  const dustCount = state.mode === 'explore' ? (state.bag.mat_dust || 0) : (save.warehouse.mat_dust || 0);
  addLog(
    '✦ 【' + lan.name + '】光輝：' + state.light + ' / ' + state.maxLight +
    '（視界：' + lan.visionDesc + ' ／ 星屑の欠片：' + dustCount + '個）',
    'event'
  );
  renderAll();
}

function recoverLightWithDust() {
  if (state.mode !== 'explore') return;
  if ((state.bag.mat_dust || 0) <= 0 || state.light >= state.maxLight) return;
  state.bag.mat_dust -= 1;
  state.light = Math.min(state.maxLight, state.light + 5);
  state.darkSteps = 0;
  if (state.light > 3) state.lowLightWarned = false;
  addLog('✦ 星屑の欠片をくべ、ランタンの光輝が5回復した！（残り ' + state.light + '/' + state.maxLight + '）', 'event');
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

  const isFirstVisit = !tile.visited;
  state.pos = { r: r, c: c };
  tile.sighted = true;
  tile.visited = true;
  state.lastRevealed = isFirstVisit ? (r + ',' + c) : null;
  updateLanternSight();

  state.light = Math.max(0, state.light - 1);

  if (Math.random() < 0.35) {
    state.kuzuQuote = pickRandom(KUZU_IDLE_LINES);
  }

  if (state.light > 0 && state.light <= 3 && !state.lowLightWarned) {
    state.lowLightWarned = true;
    const warn = pickRandom(LOW_LIGHT_LINES);
    warn.forEach(function(l) { addLog(l.text, l.speaker); });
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

  if (isFirstVisit && !tile.cleared) {
    triggerTileEvent(tile);
  } else if (tile.type === 'stairs' && !state.enemy) {
    if (typeof openStairsModal === 'function') openStairsModal();
  }
  renderAll();
}

function triggerTileEvent(tile) {
  tile.cleared = true;
  if (tile.type === 'dust') {
    state.bag.mat_dust = (state.bag.mat_dust || 0) + 1;
    addLog('<span class="name-hotaru">蛍</span>「きれいな欠片が落ちています」', 'hotaru');
    addLog('<span class="name-nibe">仁部</span>「くずぼしさんが欲しがっていたやつだね」', 'nibe');
    addLog('✦ 【星屑の欠片】を入手！', 'event');
  } else if (tile.type === 'herb') {
    state.bag.mat_herb = (state.bag.mat_herb || 0) + 1;
    addLog('<span class="name-hotaru">蛍</span>「薬草を見つけました。持ち帰りましょう」', 'hotaru');
    addLog('<span class="name-nibe">仁部</span>「くずぼしちゃんも喜びそうだね」', 'nibe');
    addLog('✦ 【薬草】を入手！', 'event');
  } else if (tile.type === 'rest') {
    state.hotaru.hp = Math.min(state.hotaru.maxHp, state.hotaru.hp + 5);
    state.nibe.hp = Math.min(state.nibe.maxHp, state.nibe.hp + 5);
    state.light = Math.min(state.maxLight, state.light + 3);
    if (state.light > 3) state.lowLightWarned = false;
    addLog('<span class="name-hotaru">蛍</span>「綺麗な泉ですね。少し休んでいきましょうか」', 'hotaru');
    addLog('<span class="name-nibe">仁部</span>「そうだね、今のうちに体勢を整えておこう」', 'nibe');
    addLog('✦ 星灯りの泉で休んだ。（全員HP+5・光輝+3回復）', 'event');
  } else if (tile.type === 'enemy') {
    startBattle(false);
  } else if (tile.type === 'altar') {
    addLog('✦ 最深部の「星核の祭壇」にたどり着いた！', 'event');
    startBattle(true);
  } else if (tile.type === 'stairs') {
    addLog('✦ 下層へ続く階段を見つけた。', 'event');
    if (typeof openStairsModal === 'function') openStairsModal();
  } else if (tile.type === 'event') {
    if (Math.random() < 0.25) {
      save.miyaseMetCount += 1;
      const ev = pickRandom(MIYASE_EVENTS);
      state.bag[ev.gift] = (state.bag[ev.gift] || 0) + 1;
      addLog(ev.intro, 'event');
      ev.lines.forEach(function(l) { addLog(l.text, l.speaker); });
      addLog('✦ 【' + ITEM_DB[ev.gift].name + '入手】', 'event');
      persistSave();
    } else {
      state.bag.mat_dust = (state.bag.mat_dust || 0) + 1;
      addLog('✦ 崩れた石碑の影から星屑の欠片を1個発見！', 'event');
    }
  }
}
