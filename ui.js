function renderAll() {
  document.getElementById('ui-day').textContent = save.day + '日目';
  document.getElementById('ui-location').textContent =
    state.mode === 'atelier' ? 'アトリエ' : '遺跡 ' + state.floor + 'F';

  const lan = getLanternInfo();
  document.getElementById('ui-relic-name').textContent = lan.name;
  document.getElementById('tab-exchange').textContent = '✦ 交換所（' + save.kuzuPoint + '枚）';

  const pool = state.mode === 'explore' ? state.bag : save.warehouse;
  const topRecoverBtn = document.getElementById('btn-recover-light');
  if (topRecoverBtn) {
    topRecoverBtn.disabled =
      (state.mode !== 'explore') || (pool.mat_dust || 0) <= 0 || state.light >= state.maxLight;
  }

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
      topActions.innerHTML = '<button class="btn btn-primary" onclick="openStairsModal()" ' + (state.enemy ? 'disabled' : '') + '>✦ 階段を調べる ✦</button><button class="btn btn-soft" onclick="returnToAtelier(false)" ' + (state.enemy ? 'disabled' : '') + '>✦ 帰還 ✦</button>';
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

  renderCommandArea(pool);
}

function renderCommandArea(pool) {
  const cmdContainer = document.querySelector('.action-grid-4');
  if (!cmdContainer) return;

  const inBattle = (state.mode === 'explore' && !!state.enemy);
  const isFullHp = (state.hotaru.hp >= state.hotaru.maxHp && state.nibe.hp >= state.nibe.maxHp);
  const salveCount = pool.heal_salve || 0;
  const canHeal = (state.mode === 'explore') && salveCount > 0 && !isFullHp;
  if (inBattle) {
    const flamCount = pool.bomb_flam || 0;
    const canBomb = flamCount > 0;
    const stars = '✦'.repeat(state.swapLeft) + '✧'.repeat(3 - state.swapLeft);
    const canSwap = state.swapLeft > 0 && !state.swapCooldown;

    cmdContainer.classList.remove('mode-explore-cmd');
    cmdContainer.innerHTML =
      '<button id="btn-cmd-atk" class="btn btn-primary" onclick="battleAttack()">攻撃</button>' +
      '<button id="btn-cmd-heal" class="btn btn-soft" onclick="battleHeal()" ' + (!canHeal ? 'disabled' : '') + '>回復' + (salveCount > 0 ? ' ×' + salveCount : '') + '</button>' +
      '<button id="btn-cmd-bomb" class="btn btn-pink" onclick="battleBomb()" ' + (!canBomb ? 'disabled' : '') + '>フラム' + (flamCount > 0 ? ' ×' + flamCount : '') + '</button>' +
      '<button id="btn-cmd-swap" class="btn btn-soft" onclick="battleSwap()" ' + (!canSwap ? 'disabled' : '') + '>交代 ' + stars + '</button>';
  } else {
    const dustCount = pool.mat_dust || 0;
    const canStoke = (state.mode === 'explore') && dustCount > 0 && state.light < state.maxLight;
    const isLowLight = (state.mode === 'explore' && state.light <= 3);
    const lanternWarnClass = isLowLight ? ' btn-lantern-warn' : ' btn-soft';

    cmdContainer.classList.add('mode-explore-cmd');
    cmdContainer.innerHTML =
      '<button id="btn-cmd-heal" class="btn btn-soft" onclick="battleHeal()" ' + (!canHeal ? 'disabled' : '') + '>回復（×' + salveCount + '）</button>' +
      '<button id="btn-cmd-lantern" class="btn' + lanternWarnClass + '" onclick="checkLanternStatus()">✦ ランタン ' + state.light + '/' + state.maxLight + '</button>' +
      '<button id="btn-cmd-stoke" class="btn btn-primary cmd-span-2" onclick="recoverLightWithDust()" ' + (!canStoke ? 'disabled' : '') + '>✧ 星屑の欠片をくべる（×' + dustCount + '）</button>';
  }
}

function renderMapArea() {
  const header = document.getElementById('ui-map-header');
  const area = document.getElementById('ui-map-area');

  if (state.mode === 'atelier') {
    header.innerHTML = '<span class="star">✦</span>星見のアトリエ';
    const clearBadge = (save.clearCount && save.clearCount > 0)
      ? ' ／ <span style="color:#F4D5CE; font-weight:bold;">★踏破 ' + save.clearCount + '回</span>'
      : '';
    area.innerHTML =
      '<div style="text-align:center; padding:12px; display:flex; flex-direction:column; gap:8px; align-items:center; color:var(--text-light);">' +
      '<div style="font-weight:bold; color:var(--text-light); text-shadow:0 1px 4px rgba(0,0,0,0.25);">✦ まよいぼしの遺跡（全5F） ✦</div>' +
      '<div style="font-size:11px; color:rgba(255, 255, 255, 0.9); line-height:1.6;">' +
      '最深到達：<strong style="color:#FFFFFF;">' + save.bestFloor + 'F</strong> ／ 宮瀬遭遇：<strong style="color:#FFFFFF;">' + save.miyaseMetCount + '回</strong>' + clearBadge +
      '</div>' +
      '<button class="btn btn-primary" style="flex:none; padding:7px 22px;" onclick="startExpedition()">✦ 遺跡へ出発（' + save.day + '日目） ✦</button>' +
      '</div>';
    return;
  }

  header.innerHTML = '<span class="star">✦</span>まよいぼしの遺跡 ' + state.floor + 'F / ' + state.maxFloors + 'F';

  const icons = {
    start: '⌂', empty: '·', dust: '✧', herb: '✦',
    rest: '❤', event: '？', enemy: '⚔', stairs: '▼', altar: '✦', wall: ''
  };

  let html = '<div class="grid-board">';
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const tile = state.grid[r][c];
      const isCur = (r === state.pos.r && c === state.pos.c);
      const popCls = (state.lastRevealed === (r + ',' + c)) ? ' just-revealed' : '';
      const litNow = isLitNow(r, c);
      let litCls = '';
      if (litNow && state.light > 0) {
        const dist = Math.max(Math.abs(r - state.pos.r), Math.abs(c - state.pos.c));
        const dLv = Math.min(3, dist);
        litCls = ' lit-now lit-d' + dLv;
      }

      let arrow = '';
      if (!isCur && isAdjacent(r, c) && tile.type !== 'wall') {
        if (r < state.pos.r) arrow = '▲';
        else if (r > state.pos.r) arrow = '▼';
        else if (c < state.pos.c) arrow = '◀';
        else if (c > state.pos.c) arrow = '▶';
      }

      if (isCur) {
        html += '<div class="tile current' + litCls + popCls + '">✦</div>';
      } else if (tile.sighted && tile.type === 'wall') {
        html += '<div class="tile wall' + litCls + '"></div>';
      } else if (tile.visited) {
        if (arrow) {
          html += '<div class="tile explored adj' + litCls + popCls + '" onclick="onTileClick(' + r + ',' + c + ')">' + arrow + '</div>';
        } else {
          html += '<div class="tile explored' + litCls + popCls + '" onclick="onTileClick(' + r + ',' + c + ')">' + icons[tile.type] + '</div>';
        }
      } else if (tile.sighted) {
        const showStairsHint = (litNow && state.light > 0 && save.lanternLv >= 2 && tile.type === 'stairs');
        if (arrow) {
          html += '<div class="tile sighted adj' + litCls + '" onclick="onTileClick(' + r + ',' + c + ')">' + arrow + '</div>';
        } else if (showStairsHint) {
          html += '<div class="tile sighted' + litCls + '"><span class="tile-stairs-hint">▼</span></div>';
        } else {
          html += '<div class="tile sighted' + litCls + '"></div>';
        }
      } else {
        html += '<div class="tile fog"></div>';
      }
    }
  }
  html += '</div>';
  area.innerHTML = html;
}
  if (inBattle) {
    const flamCount = pool.bomb_flam || 0;
    const canBomb = flamCount > 0;
    const stars = '✦'.repeat(state.swapLeft) + '✧'.repeat(3 - state.swapLeft);
    const canSwap = state.swapLeft > 0 && !state.swapCooldown;

    cmdContainer.classList.remove('mode-explore-cmd');
    cmdContainer.innerHTML =
      '<button id="btn-cmd-atk" class="btn btn-primary" onclick="battleAttack()">攻撃</button>' +
      '<button id="btn-cmd-heal" class="btn btn-soft" onclick="battleHeal()" ' + (!canHeal ? 'disabled' : '') + '>回復' + (salveCount > 0 ? ' ×' + salveCount : '') + '</button>' +
      '<button id="btn-cmd-bomb" class="btn btn-pink" onclick="battleBomb()" ' + (!canBomb ? 'disabled' : '') + '>フラム' + (flamCount > 0 ? ' ×' + flamCount : '') + '</button>' +
      '<button id="btn-cmd-swap" class="btn btn-soft" onclick="battleSwap()" ' + (!canSwap ? 'disabled' : '') + '>交代 ' + stars + '</button>';
  } else {
    const dustCount = pool.mat_dust || 0;
    const canStoke = (state.mode === 'explore') && dustCount > 0 && state.light < state.maxLight;
    const isLowLight = (state.mode === 'explore' && state.light <= 3);
    const lanternWarnClass = isLowLight ? ' btn-lantern-warn' : ' btn-soft';

    cmdContainer.classList.add('mode-explore-cmd');
    cmdContainer.innerHTML =
      '<button id="btn-cmd-heal" class="btn btn-soft" onclick="battleHeal()" ' + (!canHeal ? 'disabled' : '') + '>回復（×' + salveCount + '）</button>' +
      '<button id="btn-cmd-lantern" class="btn' + lanternWarnClass + '" onclick="checkLanternStatus()">✦ ランタン ' + state.light + '/' + state.maxLight + '</button>' +
      '<button id="btn-cmd-stoke" class="btn btn-primary cmd-span-2" onclick="recoverLightWithDust()" ' + (!canStoke ? 'disabled' : '') + '>✧ 星屑の欠片をくべる（×' + dustCount + '）</button>';
  }
}

function renderMapArea() {
  const header = document.getElementById('ui-map-header');
  const area = document.getElementById('ui-map-area');

  if (state.mode === 'atelier') {
    header.innerHTML = '<span class="star">✦</span>星見のアトリエ';
    const clearBadge = (save.clearCount && save.clearCount > 0)
      ? ' ／ <span style="color:#F4D5CE; font-weight:bold;">★踏破 ' + save.clearCount + '回</span>'
      : '';
    area.innerHTML =
      '<div style="text-align:center; padding:12px; display:flex; flex-direction:column; gap:8px; align-items:center; color:var(--text-light);">' +
      '<div style="font-weight:bold; color:var(--text-light); text-shadow:0 1px 4px rgba(0,0,0,0.25);">✦ まよいぼしの遺跡（全5F） ✦</div>' +
      '<div style="font-size:11px; color:rgba(255, 255, 255, 0.9); line-height:1.6;">' +
      '最深到達：<strong style="color:#FFFFFF;">' + save.bestFloor + 'F</strong> ／ 宮瀬遭遇：<strong style="color:#FFFFFF;">' + save.miyaseMetCount + '回</strong>' + clearBadge +
      '</div>' +
      '<button class="btn btn-primary" style="flex:none; padding:7px 22px;" onclick="startExpedition()">✦ 遺跡へ出発（' + save.day + '日目） ✦</button>' +
      '</div>';
    return;
  }

  header.innerHTML = '<span class="star">✦</span>まよいぼしの遺跡 ' + state.floor + 'F / ' + state.maxFloors + 'F';

  const icons = {
    start: '⌂', empty: '·', dust: '✧', herb: '✦',
    rest: '❤', event: '？', enemy: '⚔', stairs: '▼', altar: '✦', wall: ''
  };

  let html = '<div class="grid-board">';
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const tile = state.grid[r][c];
      const isCur = (r === state.pos.r && c === state.pos.c);
      const popCls = (state.lastRevealed === (r + ',' + c)) ? ' just-revealed' : '';
      const litNow = isLitNow(r, c);
      let litCls = '';
      if (litNow && state.light > 0) {
        const dist = Math.max(Math.abs(r - state.pos.r), Math.abs(c - state.pos.c));
        const dLv = Math.min(3, dist);
        litCls = ' lit-now lit-d' + dLv;
      }

      let arrow = '';
      if (!isCur && isAdjacent(r, c) && tile.type !== 'wall') {
        if (r < state.pos.r) arrow = '▲';
        else if (r > state.pos.r) arrow = '▼';
        else if (c < state.pos.c) arrow = '◀';
        else if (c > state.pos.c) arrow = '▶';
      }

      if (isCur) {
        html += '<div class="tile current' + litCls + popCls + '">✦</div>';
      } else if (tile.sighted && tile.type === 'wall') {
        html += '<div class="tile wall' + litCls + '"></div>';
      } else if (tile.visited) {
        if (arrow) {
          html += '<div class="tile explored adj' + litCls + popCls + '" onclick="onTileClick(' + r + ',' + c + ')">' + arrow + '</div>';
        } else {
          html += '<div class="tile explored' + litCls + popCls + '" onclick="onTileClick(' + r + ',' + c + ')">' + icons[tile.type] + '</div>';
        }
      } else if (tile.sighted) {
        const showStairsHint = (litNow && state.light > 0 && save.lanternLv >= 2 && tile.type === 'stairs');
        if (arrow) {
          html += '<div class="tile sighted adj' + litCls + '" onclick="onTileClick(' + r + ',' + c + ')">' + arrow + '</div>';
        } else if (showStairsHint) {
          html += '<div class="tile sighted' + litCls + '"><span class="tile-stairs-hint">▼</span></div>';
        } else {
          html += '<div class="tile sighted' + litCls + '"></div>';
        }
      } else {
        html += '<div class="tile fog"></div>';
      }
    }
  }
  html += '</div>';
  area.innerHTML = html;
}
