function renderAll() {
  document.getElementById('ui-day').textContent = save.day + '日目';
  document.getElementById('ui-location').textContent =
    state.mode === 'atelier' ? 'アトリエ' : '遺跡 ' + state.floor + 'F';

  const lan = getLanternInfo();
  document.getElementById('ui-relic-name').textContent = lan.name;
  document.getElementById('tab-exchange').textContent = '✦ 交換所（' + save.kuzuPoint + '枚）';

  document.getElementById('ui-light-text').textContent = state.light + ' / ' + state.maxLight;
  document.getElementById('ui-light-bar').style.width = ((state.light / state.maxLight) * 100) + '%';

  const pool = state.mode === 'explore' ? state.bag : save.warehouse;
  document.getElementById('btn-recover-light').disabled =
    (state.mode !== 'explore') || (pool.mat_dust || 0) <= 0 || state.light >= state.maxLight;

  document.getElementById('ui-bag-label').textContent =
    state.mode === 'explore' ? '✦ 携行バッグ' : '✦ 預かり（くずぼし）';

  const bagRow = document.getElementById('ui-mini-bag');
  const keys = Object.keys(ITEM_DB).filter(function(k) { return (pool[k] || 0) > 0; });
  bagRow.innerHTML = keys.length
    ? keys.map(function(k) { return '<span class="bag-chip">' + ITEM_DB[k].icon + ' ' + ITEM_DB[k].name + ' ×' + pool[k] + '</span>'; }).join('')
    : '<span class="item-sub">所持なし</span>';

  const topActions = document.getElementById('ui-top-actions');
  if (state.mode === 'atelier') {
    topActions.innerHTML = '';
  } else {
    const curTile = state.grid[state.pos.r][state.pos.c];
    if (curTile.type === 'stairs') {
      topActions.innerHTML = '<button class="btn btn-primary" onclick="descendFloor()">✦ ' + (state.floor + 1) + 'Fへ ✦</button><button class="btn btn-soft" onclick="returnToAtelier(false)">✦ 帰還 ✦</button>';
    } else {
      topActions.innerHTML = '<button class="btn btn-soft" onclick="returnToAtelier(false)" ' + (state.enemy ? 'disabled' : '') + '>✦ 帰還 ✦</button>';
    }
  }

  document.getElementById('ui-kuzuboshi').textContent = state.kuzuQuote;
  renderAtelierContent();
  renderMapArea();

  document.getElementById('ui-party-lv').textContent = '探索 Lv.' + state.level;

  const frontKey = state.frontChar;
  const backKey = frontKey === 'hotaru' ? 'nibe' : 'hotaru';
  const fObj = state[frontKey];
  const bObj = state[backKey];

  const fPct = ((fObj.hp / fObj.maxHp) * 100) + '%';
  const fNameEl = document.getElementById('ui-front-name');
  fNameEl.textContent = '✦ ' + fObj.name;
  fNameEl.className = 'char-label ' + (frontKey === 'hotaru' ? 'name-hotaru' : 'name-nibe');
  document.getElementById('ui-front-hp').textContent = fObj.hp + '/' + fObj.maxHp;
  document.getElementById('ui-front-bar').style.width = fPct;
  document.getElementById('ui-front-ghost').style.width = fPct;
  document.getElementById('ui-front-bar').className = frontKey === 'hotaru' ? 'bar-fill-pink' : 'bar-fill-blue';

  const bPct = ((bObj.hp / bObj.maxHp) * 100) + '%';
  const bNameEl = document.getElementById('ui-back-name');
  bNameEl.textContent = '✦ ' + bObj.name;
  bNameEl.className = 'char-label ' + (backKey === 'hotaru' ? 'name-hotaru' : 'name-nibe');
  document.getElementById('ui-back-hp').textContent = bObj.hp + '/' + bObj.maxHp;
  document.getElementById('ui-back-bar').style.width = bPct;
  document.getElementById('ui-back-ghost').style.width = bPct;
  document.getElementById('ui-back-bar').className = backKey === 'hotaru' ? 'bar-fill-pink' : 'bar-fill-blue';

  const enemyBox = document.getElementById('ui-enemy-box');
  if (state.enemy) {
    const ePct = ((state.enemy.hp / state.enemy.maxHp) * 100) + '%';
    enemyBox.classList.add('enemy-active');
    document.getElementById('ui-enemy-name').textContent = '⚔ ' + state.enemy.name + ' ATK ' + state.enemy.atk;
    document.getElementById('ui-enemy-hp').textContent = state.enemy.hp + '/' + state.enemy.maxHp;
    document.getElementById('ui-enemy-bar').style.width = ePct;
    document.getElementById('ui-enemy-ghost').style.width = ePct;
  } else {
    enemyBox.classList.remove('enemy-active');
    document.getElementById('ui-enemy-name').textContent = '✦ 静寂';
    document.getElementById('ui-enemy-hp').textContent = '-- / --';
    document.getElementById('ui-enemy-bar').style.width = '0%';
    document.getElementById('ui-enemy-ghost').style.width = '0%';
  }

  const logBox = document.getElementById('ui-log-box');
  logBox.innerHTML = state.logs.map(function(l) {
    const cls = l.speaker === 'hotaru' ? 'log-line hotaru' : (l.speaker === 'event' ? 'log-line event' : 'log-line');
    return '<div class="' + cls + '">' + l.text + '</div>';
  }).join('');
  logBox.scrollTop = logBox.scrollHeight;

  const inBattle = (state.mode === 'explore' && !!state.enemy);
  const isFullHp = (state.hotaru.hp >= state.hotaru.maxHp && state.nibe.hp >= state.nibe.maxHp);
  document.getElementById('btn-cmd-atk').disabled = !inBattle;
  document.getElementById('btn-cmd-heal').disabled = (state.mode !== 'explore') || (pool.heal_salve || 0) <= 0 || isFullHp;
  document.getElementById('btn-cmd-bomb').disabled = !inBattle || (pool.bomb_flam || 0) <= 0;

  const stars = '✦'.repeat(state.swapLeft) + '✧'.repeat(3 - state.swapLeft);
  const swapBtn = document.getElementById('btn-cmd-swap');
  swapBtn.textContent = '交代 ' + stars;
  swapBtn.disabled = !inBattle || state.swapLeft <= 0 || state.swapCooldown;
}
function renderAll() {
  document.getElementById('ui-day').textContent = save.day + '日目';
  document.getElementById('ui-location').textContent =
    state.mode === 'atelier' ? 'アトリエ' : '遺跡 ' + state.floor + 'F';

  const lan = getLanternInfo();
  document.getElementById('ui-relic-name').textContent = lan.name;
  document.getElementById('tab-exchange').textContent = '✦ 交換所（' + save.kuzuPoint + '枚）';

  document.getElementById('ui-light-text').textContent = state.light + ' / ' + state.maxLight;
  document.getElementById('ui-light-bar').style.width = ((state.light / state.maxLight) * 100) + '%';

  const pool = state.mode === 'explore' ? state.bag : save.warehouse;
  document.getElementById('btn-recover-light').disabled =
    (state.mode !== 'explore') || (pool.mat_dust || 0) <= 0 || state.light >= state.maxLight;

  document.getElementById('ui-bag-label').textContent =
    state.mode === 'explore' ? '✦ 携行バッグ' : '✦ 預かり（くずぼし）';

  const bagRow = document.getElementById('ui-mini-bag');
  const keys = Object.keys(ITEM_DB).filter(function(k) { return (pool[k] || 0) > 0; });
  bagRow.innerHTML = keys.length
    ? keys.map(function(k) { return '<span class="bag-chip">' + ITEM_DB[k].icon + ' ' + ITEM_DB[k].name + ' ×' + pool[k] + '</span>'; }).join('')
    : '<span class="item-sub">所持なし</span>';

  const topActions = document.getElementById('ui-top-actions');
  if (state.mode === 'atelier') {
    topActions.innerHTML = '';
  } else {
    const curTile = state.grid[state.pos.r][state.pos.c];
    if (curTile.type === 'stairs') {
      topActions.innerHTML = '<button class="btn btn-primary" onclick="descendFloor()">✦ ' + (state.floor + 1) + 'Fへ ✦</button><button class="btn btn-soft" onclick="returnToAtelier(false)">✦ 帰還 ✦</button>';
    } else {
      topActions.innerHTML = '<button class="btn btn-soft" onclick="returnToAtelier(false)" ' + (state.enemy ? 'disabled' : '') + '>✦ 帰還 ✦</button>';
    }
  }

  document.getElementById('ui-kuzuboshi').textContent = state.kuzuQuote;
  renderAtelierContent();
  renderMapArea();

  document.getElementById('ui-party-lv').textContent = '探索 Lv.' + state.level;

  const frontKey = state.frontChar;
  const backKey = frontKey === 'hotaru' ? 'nibe' : 'hotaru';
  const fObj = state[frontKey];
  const bObj = state[backKey];

  const fPct = ((fObj.hp / fObj.maxHp) * 100) + '%';
  const fNameEl = document.getElementById('ui-front-name');
  fNameEl.textContent = '✦ ' + fObj.name;
  fNameEl.className = 'char-label ' + (frontKey === 'hotaru' ? 'name-hotaru' : 'name-nibe');
  document.getElementById('ui-front-hp').textContent = fObj.hp + '/' + fObj.maxHp;
  document.getElementById('ui-front-bar').style.width = fPct;
  document.getElementById('ui-front-ghost').style.width = fPct;
  document.getElementById('ui-front-bar').className = frontKey === 'hotaru' ? 'bar-fill-pink' : 'bar-fill-blue';

  const bPct = ((bObj.hp / bObj.maxHp) * 100) + '%';
  const bNameEl = document.getElementById('ui-back-name');
  bNameEl.textContent = '✦ ' + bObj.name;
  bNameEl.className = 'char-label ' + (backKey === 'hotaru' ? 'name-hotaru' : 'name-nibe');
  document.getElementById('ui-back-hp').textContent = bObj.hp + '/' + bObj.maxHp;
  document.getElementById('ui-back-bar').style.width = bPct;
  document.getElementById('ui-back-ghost').style.width = bPct;
  document.getElementById('ui-back-bar').className = backKey === 'hotaru' ? 'bar-fill-pink' : 'bar-fill-blue';

  const enemyBox = document.getElementById('ui-enemy-box');
  if (state.enemy) {
    const ePct = ((state.enemy.hp / state.enemy.maxHp) * 100) + '%';
    enemyBox.classList.add('enemy-active');
    document.getElementById('ui-enemy-name').textContent = '⚔ ' + state.enemy.name + ' ATK ' + state.enemy.atk;
    document.getElementById('ui-enemy-hp').textContent = state.enemy.hp + '/' + state.enemy.maxHp;
    document.getElementById('ui-enemy-bar').style.width = ePct;
    document.getElementById('ui-enemy-ghost').style.width = ePct;
  } else {
    enemyBox.classList.remove('enemy-active');
    document.getElementById('ui-enemy-name').textContent = '✦ 静寂';
    document.getElementById('ui-enemy-hp').textContent = '-- / --';
    document.getElementById('ui-enemy-bar').style.width = '0%';
    document.getElementById('ui-enemy-ghost').style.width = '0%';
  }

  const logBox = document.getElementById('ui-log-box');
  logBox.innerHTML = state.logs.map(function(l) {
    const cls = l.speaker === 'hotaru' ? 'log-line hotaru' : (l.speaker === 'event' ? 'log-line event' : 'log-line');
    return '<div class="' + cls + '">' + l.text + '</div>';
  }).join('');
  logBox.scrollTop = logBox.scrollHeight;

  const inBattle = (state.mode === 'explore' && !!state.enemy);
  const isFullHp = (state.hotaru.hp >= state.hotaru.maxHp && state.nibe.hp >= state.nibe.maxHp);
  document.getElementById('btn-cmd-atk').disabled = !inBattle;
  document.getElementById('btn-cmd-heal').disabled = (state.mode !== 'explore') || (pool.heal_salve || 0) <= 0 || isFullHp;
  document.getElementById('btn-cmd-bomb').disabled = !inBattle || (pool.bomb_flam || 0) <= 0;

  const stars = '✦'.repeat(state.swapLeft) + '✧'.repeat(3 - state.swapLeft);
  const swapBtn = document.getElementById('btn-cmd-swap');
  swapBtn.textContent = '交代 ' + stars;
  swapBtn.disabled = !inBattle || state.swapLeft <= 0 || state.swapCooldown;
}


