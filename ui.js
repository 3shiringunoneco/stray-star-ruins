function renderAll() {
  document.getElementById('ui-day').textContent = save.day + '日目';
  document.getElementById('ui-location').textContent =
    state.mode === 'atelier' ? 'アトリエ' : '遺跡 ' + state.floor + 'F';

  const comp = getCompassInfo();
  document.getElementById('ui-relic-name').textContent = comp.name;
  document.getElementById('ui-kuzu-pt').textContent = save.kuzuPoint + ' 枚';

  document.getElementById('ui-light-text').textContent = state.light + ' / ' + state.maxLight;
  document.getElementById('ui-light-bar').style.width = ((state.light / state.maxLight) * 100) + '%';

  const pool = state.mode === 'explore' ? state.bag : save.warehouse;
  document.getElementById('btn-recover-light').disabled =
    (state.mode !== 'explore') || (pool.mat_dust || 0) <= 0 || state.light >= state.maxLight;

  const bagRow = document.getElementById('ui-mini-bag');
  const keys = Object.keys(ITEM_DB).filter(function(k) { return (pool[k] || 0) > 0; });
  bagRow.innerHTML = keys.length
    ? keys.map(function(k) { return '<span class="bag-chip">' + ITEM_DB[k].icon + ' ' + ITEM_DB[k].name + ' ×' + pool[k] + '</span>'; }).join('')
    : '<span class="item-sub">所持なし</span>';

  const topActions = document.getElementById('ui-top-actions');
  if (state.mode === 'atelier') {
    topActions.innerHTML = '<button class="btn btn-primary" onclick="startExpedition()">✦ 遺跡へ出発</button>';
  } else {
    const curTile = state.grid[state.pos.r][state.pos.c];
    if (curTile.type === 'stairs') {
      topActions.innerHTML = '<button class="btn btn-primary" onclick="descendFloor()">✦ ' + (state.floor + 1) + 'Fへ</button><button class="btn btn-soft" onclick="returnToAtelier(false)">✦ 帰還</button>';
    } else {
      topActions.innerHTML = '<button class="btn btn-soft" onclick="returnToAtelier(false)" ' + (state.enemy ? 'disabled' : '') + '>✦ 帰還</button>';
    }
  }

  document.getElementById('ui-kuzuboshi').textContent = state.kuzuQuote;
  renderAtelierContent();
  renderMapArea();

  document.getElementById('ui-party-lv').textContent = state.level;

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
    document.getElementById('ui-enemy-name').textContent = '⚔ ' + state.enemy.name;
    document.getElementById('ui-enemy-hp').textContent = state.enemy.hp + '/' + state.enemy.maxHp;
    document.getElementById('ui-enemy-bar').style.width = ePct;
    document.getElementById('ui-enemy-ghost').style.width = ePct;
    document.getElementById('ui-enemy-sub').textContent = 'ATK ' + state.enemy.atk;
  } else {
    enemyBox.classList.remove('enemy-active');
    document.getElementById('ui-enemy-name').textContent = '✦ 静寂';
    document.getElementById('ui-enemy-hp').textContent = '-- / --';
    document.getElementById('ui-enemy-bar').style.width = '0%';
    document.getElementById('ui-enemy-ghost').style.width = '0%';
    document.getElementById('ui-enemy-sub').textContent = '';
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
  swapBtn.textContent = '✦ 交代 ' + stars;
  swapBtn.disabled = !inBattle || state.swapLeft <= 0 || state.swapCooldown;
}

function renderMapArea() {
  const header = document.getElementById('ui-map-header');
  const area = document.getElementById('ui-map-area');

  if (state.mode === 'atelier') {
    header.innerHTML = '<span class="star">✦</span>星見のアトリエ';
    area.innerHTML =
      '<div style="text-align:center; padding:12px; display:flex; flex-direction:column; gap:8px; align-items:center;">' +
      '<div style="font-weight:bold; color:var(--ash-blue-dark);">✦ まよいぼしの遺跡（全3F） ✦</div>' +
      '<div style="font-size:11px; color:var(--text-sub); line-height:1.6;">' +
      '最深到達：<strong>' + save.bestFloor + 'F</strong> ／ 宮瀬遭遇：<strong>' + save.miyaseMetCount + '回</strong>' +
      '</div>' +
      '<button class="btn btn-primary" style="flex:none; padding:7px 22px;" onclick="startExpedition()">✦ 遺跡へ出発（' + save.day + '日目）</button>' +
      '</div>';
    return;
  }

  header.innerHTML = '<span class="star">✦</span>まよいぼしの遺跡 ' + state.floor + 'F / ' + state.maxFloors + 'F';

  const icons = {
    start: '⌂', empty: '·', dust: '✧', herb: '✦',
    rest: '♨', event: '？', enemy: '⚔', stairs: '▼', altar: '✦', wall: ''
  };

  let html = '<div class="grid-board">';
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 13; c++) {
      const tile = state.grid[r][c];
      const isCur = (r === state.pos.r && c === state.pos.c);
      const popCls = (state.lastRevealed === (r + ',' + c)) ? ' just-revealed' : '';

      if (isCur) {
        html += '<div class="tile current' + popCls + '">✦</div>';
      } else if (tile.revealed && tile.type === 'wall') {
        html += '<div class="tile wall"></div>';
      } else if (tile.revealed) {
        html += '<div class="tile explored' + popCls + '" onclick="onTileClick(' + r + ',' + c + ')">' + icons[tile.type] + '</div>';
      } else if (isAdjacent(r, c)) {
        html += '<div class="tile reachable-fog" onclick="onTileClick(' + r + ',' + c + ')">✦</div>';
      } else {
        html += '<div class="tile fog"></div>';
      }
    }
  }
  html += '</div>';
  area.innerHTML = html;
}
function renderAtelierContent() {
  const container = document.getElementById('ui-atelier-content');
  const isAtHome = (state.mode === 'atelier');

  if (state.atelierTab === 'relics') {
    const cur = getCompassInfo();
    const next = COMPASS_LEVELS.find(function(c) { return c.lv === save.compassLv + 1; });
    let html =
      '<div class="list-item">' +
      '<div class="list-item-info"><span style="font-weight:bold;">✦ ' + cur.name + ' (Lv.' + cur.lv + ')</span><span class="item-sub">最大光輝 ' + cur.maxLight + '</span></div>' +
      '<span class="pill" style="background:var(--ash-blue-dark); color:#fff;">装備中</span>' +
      '</div>';

    if (next) {
      const ok = isAtHome && (save.warehouse.mat_dust || 0) >= next.costDust;
      html +=
        '<div class="list-item">' +
        '<div class="list-item-info"><span style="font-weight:bold;">✧ 強化：' + next.name + '</span><span class="item-sub">最大光輝 ' + next.maxLight + '（星屑×' + next.costDust + '）</span></div>' +
        '<button class="btn btn-primary" style="flex:none; padding:4px 10px;" onclick="upgradeCompass()" ' + (!ok ? 'disabled' : '') + '>強化</button>' +
        '</div>';
    } else {
      html += '<div class="list-item"><span class="item-sub">✦ 羅針盤は最大まで強化されています</span></div>';
    }
    container.innerHTML = html;
  } else if (state.atelierTab === 'exchange') {
    const herbCount = save.warehouse.mat_herb || 0;
    const canSell = isAtHome && herbCount > 0;
    const canSalve = isAtHome && save.kuzuPoint >= 15;
    const canFlam = isAtHome && save.kuzuPoint >= 20;

    container.innerHTML =
      '<div class="list-item">' +
      '<div class="list-item-info"><span style="font-weight:bold;">✧ 薬草を納品（所持 ×' + herbCount + '）</span><span class="item-sub">1個につき 10 枚と交換</span></div>' +
      '<button class="btn btn-soft" style="flex:none; padding:4px 10px;" onclick="exchangeHerbToPoint()" ' + (!canSell ? 'disabled' : '') + '>納品</button>' +
      '</div>' +
      '<div class="list-item">' +
      '<div class="list-item-info"><span style="font-weight:bold;">✦ ヒーリングサルヴ</span><span class="item-sub">全体HP+14（必要 15 枚）</span></div>' +
      '<button class="btn btn-primary" style="flex:none; padding:4px 10px;" onclick="redeemPointItem(\'heal_salve\', 15)" ' + (!canSalve ? 'disabled' : '') + '>交換</button>' +
      '</div>' +
      '<div class="list-item">' +
      '<div class="list-item-info"><span style="font-weight:bold;">✦ フラム</span><span class="item-sub">敵に16ダメージ（必要 20 枚）</span></div>' +
      '<button class="btn btn-primary" style="flex:none; padding:4px 10px;" onclick="redeemPointItem(\'bomb_flam\', 20)" ' + (!canFlam ? 'disabled' : '') + '>交換</button>' +
      '</div>';
  }
}

renderAll();
