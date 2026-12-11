function startBattle(isBoss) {
  const base = isBoss ? ENEMIES[5] : ENEMIES[Math.min(state.floor - 1, 4)];
  const scale = (state.floor - 1);
  state.enemy = {
    name: base.name,
    hp: base.hp + scale * 8,
    maxHp: base.hp + scale * 8,
    atk: base.atk + Math.ceil(scale * 1.5) + (state.light === 0 ? 2 : 0),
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

function getCharAtk(charKey) {
  const lv = state.level - 1;
  if (charKey === 'hotaru') {
    return 7 + lv * 2;
  }
  return 4 + lv * 2;
}

function getFrontBaseDamage() {
  return getCharAtk(state.frontChar);
}

function getFlamDamage() {
  return 18 + (state.level - 1) * 3;
}

function battleAttack() {
  if (!state.enemy) return;
  const dmg = getFrontBaseDamage();

  if (state.frontChar === 'hotaru') {
    const line = pickRandom(BATTLE_LINES.hotaruAtk);
    addLog('<span class="name-hotaru">蛍</span>' + line + ' 大剣の斬撃！（' + dmg + 'ダメージ）', 'hotaru');
    state.enemy.hp = Math.max(0, state.enemy.hp - dmg);

    if (state.enemy.hp > 0 && Math.random() < 0.45) {
      const assist = 3 + Math.floor((state.level - 1) * 1.5);
      const aLine = pickRandom(BATTLE_LINES.nibeAssist);
      state.enemy.hp = Math.max(0, state.enemy.hp - assist);
      addLog('<span class="name-nibe">仁部</span>' + aLine + ' 後衛からの精密射撃！（＋' + assist + 'ダメージ）', 'nibe');
    }
  } else {
    const line = pickRandom(BATTLE_LINES.nibeAtk);
    addLog('<span class="name-nibe">仁部</span>' + line + ' 至近射撃！（' + dmg + 'ダメージ）', 'nibe');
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
  state.hotaru.hp = state.hotaru.maxHp;
  state.nibe.hp = state.nibe.maxHp;
  state.swapCooldown = false;
  addLog('✦ 「ヒーリングサルヴ」で二人のHPが全回復した！', 'event');
  renderAll();
}

function battleBomb() {
  if (state.mode !== 'explore' || !state.enemy || (state.bag.bomb_flam || 0) <= 0) return;
  const bombDmg = getFlamDamage();
  state.bag.bomb_flam -= 1;
  state.swapCooldown = false;
  state.enemy.hp = Math.max(0, state.enemy.hp - bombDmg);
  addLog('✦ 「フラム」を投擲！敵に' + bombDmg + 'の特大ダメージ！', 'event');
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
  const isHotaru = (state.frontChar === 'hotaru');
  const voice = isHotaru ? pickRandom(BATTLE_LINES.hotaruSwap) : pickRandom(BATTLE_LINES.nibeSwap);
  const nameHtml = isHotaru
    ? '<span class="name-hotaru">蛍</span>'
    : '<span class="name-nibe">仁部</span>';

  state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
  addLog(nameHtml + voice + ' 割り込み交代！（' + dmg + 'ダメージ・敵が怯んだ！）', 'event');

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
    return;
  }
}

function winBattle() {
  const dropId = state.enemy.drop;
  const wasBoss = state.enemy.isBoss;
  const gainedExp = state.enemy.exp;

  if (!wasBoss && state.floor >= 4) {
    state.bag.mat_dust = (state.bag.mat_dust || 0) + 1;
    if (Math.random() < 0.5) {
      state.bag.mat_herb = (state.bag.mat_herb || 0) + 1;
      addLog('✦ 「' + state.enemy.name + '」を撃破！「' + ITEM_DB.mat_dust.name + '」と「' + ITEM_DB.mat_herb.name + '」、経験値' + gainedExp + 'を獲得！', 'event');
    } else {
      addLog('✦ 「' + state.enemy.name + '」を撃破！「' + ITEM_DB.mat_dust.name + '」と経験値' + gainedExp + 'を獲得！', 'event');
    }
  } else {
    state.bag[dropId] = (state.bag[dropId] || 0) + 1;
    addLog('✦ 「' + state.enemy.name + '」を撃破！「' + ITEM_DB[dropId].name + '」と経験値' + gainedExp + 'を獲得！', 'event');
  }
  state.enemy = null;

  // 蛍が後衛のまま戦闘終了したときの割合回復（最大HPの15%）
  if (state.frontChar === 'nibe') {
    const healH = Math.max(1, Math.floor(state.hotaru.maxHp * 0.15));
    const healN = Math.max(1, Math.floor(state.nibe.maxHp * 0.15));
    const beforeH = state.hotaru.hp;
    const beforeN = state.nibe.hp;
    state.hotaru.hp = Math.min(state.hotaru.maxHp, state.hotaru.hp + healH);
    state.nibe.hp = Math.min(state.nibe.maxHp, state.nibe.hp + healN);
    const actualH = state.hotaru.hp - beforeH;
    const actualN = state.nibe.hp - beforeN;
    if (actualH > 0 || actualN > 0) {
      addLog('✦ 戦闘後、後衛の<span class="name-hotaru">蛍</span>が応急手当をした！（蛍HP+' + actualH + '／仁部HP+' + actualN + '）', 'hotaru');
    }
  }

  state.exp += gainedExp;
  while (state.exp >= state.nextExp) {
    state.exp -= state.nextExp;
    state.level += 1;
    state.nextExp = Math.floor(state.nextExp * 1.55);
    state.hotaru.maxHp += 5;
    state.nibe.maxHp += 3;
    state.hotaru.hp = Math.min(state.hotaru.maxHp, state.hotaru.hp + 7);
    state.nibe.hp = Math.min(state.nibe.maxHp, state.nibe.hp + 5);
    addLog('✦ 【LEVEL UP!】探索Lv.' + state.level + ' に上がった！', 'event');
  }

  if (wasBoss) {
    BOSS_CLEAR_ED.forEach(function(l) { addLog(l.text, l.speaker); });
    save.clearCount = (save.clearCount || 0) + 1;
    persistSave();
    renderAll();
    showResultModal();
    return;
  }
  renderAll();
}

function showResultModal() {
  const statsEl = document.getElementById('ui-result-stats');
  if (statsEl) {
    statsEl.innerHTML =
      '<div>✦ 踏破日数：<strong>' + save.day + '日目</strong>（累計踏破 ' + (save.clearCount || 1) + '回）</div>' +
      '<div>✦ 到達レベル：<strong>探索 Lv.' + state.level + '</strong></div>' +
      '<div>✦ 宮瀬遭遇回数：<strong>' + save.miyaseMetCount + '回</strong></div>' +
      '<div>✦ 携行獲得品：星屑 ×' + (state.bag.mat_dust || 0) + ' ／ 薬草 ×' + (state.bag.mat_herb || 0) + '</div>';
  }
  const modal = document.getElementById('ui-result-modal');
  if (modal) modal.style.display = 'flex';
}

function closeResultAndReturn() {
  const modal = document.getElementById('ui-result-modal');
  if (modal) modal.style.display = 'none';
  returnToAtelier(false);
}

function resetGameData() {
  if (!confirm('セーブデータを消去して、1日目（OP）から最初からやり直しますか？')) return;
  try {
    localStorage.removeItem('mayoiboshi_ruins_save_v6');
  } catch (e) {}
  location.reload();
}

function switchAtelierTab(tab) {
  state.atelierTab = tab;
  document.querySelectorAll('.tab-btn').forEach(function(b) { b.classList.remove('active'); });
  document.getElementById('tab-' + tab).classList.add('active');
  renderAtelierContent();
}

function upgradeLantern() {
  if (state.mode !== 'atelier') return;
  const next = LANTERN_LEVELS.find(function(c) { return c.lv === save.lanternLv + 1; });
  if (!next || (save.warehouse.mat_dust || 0) < next.costDust) return;
  save.warehouse.mat_dust -= next.costDust;
  save.lanternLv = next.lv;
  state.kuzuQuote = '✦ くずぼし「綺麗に直せましたよ！」';
  addLog('✦ 「' + next.name + '」へ強化した！（' + next.visionDesc + '）', 'event');

  if (save.lanternLv >= LANTERN_LEVELS.length && (save.warehouse.mat_dust || 0) > 0) {
    const extra = save.warehouse.mat_dust;
    save.warehouse.mat_dust = 0;
    save.kuzuPoint += extra;
    addLog('✦ 余った星屑の欠片 ×' + extra + ' を引換券 ' + extra + ' 枚に変換した！', 'event');
  }

  persistSave();
  renderAll();
}

function showTimeUpModal() {
  const modal = document.getElementById('ui-result-modal');
  if (!modal) return;
  const card = modal.querySelector('.modal-card');
  if (card) {
    card.innerHTML =
      '<div style="font-weight:bold; font-size:14px; color:var(--pink-beige-dark); margin-bottom:6px;">' +
      '✦ 1ヶ月経過・遺跡消滅 ✦' +
      '</div>' +
      '<div style="font-size:11px; color:var(--text-sub); margin-bottom:10px; line-height:1.5;">' +
      '30日が経過し、まよいぼしの遺跡は霧の彼方へ消えてしまいました。' +
      '</div>' +
      '<div class="result-stats">' +
      '<div>✦ 経過日数：<strong>30日目（期限満了）</strong></div>' +
      '<div>✦ 最深到達階層：<strong>' + save.bestFloor + 'F</strong></div>' +
      '<div>✦ 累計踏破回数：<strong>' + (save.clearCount || 0) + '回</strong></div>' +
      '<div>✦ 宮瀬遭遇回数：<strong>' + save.miyaseMetCount + '回</strong></div>' +
      '</div>' +
      '<div style="display:flex; flex-direction:column; gap:6px; margin-top:12px;">' +
      '<button class="btn btn-primary" onclick="forceResetFromTimeUp()">✧ 1日目からやり直す ✧</button>' +
      '</div>';
  }
  modal.style.display = 'flex';
}

function forceResetFromTimeUp() {
  try {
    localStorage.removeItem('mayoiboshi_ruins_save_v6');
  } catch (e) {}
  location.reload();
}

function redeemPointItem(itemId, cost) {
  if (state.mode !== 'atelier' || save.kuzuPoint < cost) return;
  save.kuzuPoint -= cost;
  save.warehouse[itemId] = (save.warehouse[itemId] || 0) + 1;
  state.kuzuQuote = '✦ くずぼし「いってらっしゃーい！」';
  addLog('✦ 「' + ITEM_DB[itemId].name + '」と交換した！', 'event');
  persistSave();
  renderAll();
}
