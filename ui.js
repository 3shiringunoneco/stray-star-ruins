function renderAll() {
  document.getElementById('ui-day').textContent = save.day + '日目';
  document.getElementById('ui-location').textContent =
    state.mode === 'atelier' ? '星見のアトリエ' : 'まよいぼしの遺跡 ' + state.floor + 'F';
  document.getElementById('ui-level').textContent = 'Lv.' + state.level;

  const eq = save.equippedRelic ? RELIC_DB[save.equippedRelic] : null;
  document.getElementById('ui-relic-name').textContent = eq ? eq.name.replace(/ Lv.\d/, '') : 'なし';

  document.getElementById('ui-light-text').textContent = state.light + ' / ' + state.maxLight;
  document.getElementById('ui-light-bar').style.width = ((state.light / state.maxLight) * 100) + '%';

  const pool = state.mode === 'explore' ? state.bag : save.warehouse;
  document.getElementById('btn-recover-light').disabled = (pool.mat_dust || 0) <= 0 || state.light >= state.maxLight;

  const bagRow = document.getElementById('ui-mini-bag');
  const keys = Object.keys(ITEM_DB).filter(function(k) { return (pool[k] || 0) > 0; });
  bagRow.innerHTML = keys.length
    ? keys.map(function(k) { return '<span class="bag-chip">' + ITEM_DB[k].icon + ' ' + ITEM_DB[k].name + ' ×' + pool[k] + '</span>'; }).join('')
    : '<span class="item-sub">所持アイテムなし</span>';

  const topActions = document.getElementById('ui-top-actions');
  if (state.mode === 'atelier') {
    topActions.innerHTML = '<button class="btn btn-primary" onclick="startExpedition()">✦ 遺跡へ出発する</button>';
  } else {
    const curTile = state.grid[state.pos.r][state.pos.c];
    if (curTile.type === 'stairs') {
      topActions.innerHTML = '<button class="btn btn-primary" onclick="descendFloor()">✦ ' + (state.floor + 1) + 'Fへ降りる</button><button class="btn btn-soft" onclick="returnToAtelier(false)">✦ 帰還</button>';
    } else {
      topActions.innerHTML = '<button class="btn btn-soft" onclick="returnToAtelier(false)" ' + (state.enemy ? 'disabled' : '') + '>✦ アトリエへ帰還する</button>';
    }
  }

  document.getElementById('ui-kuzuboshi').textContent = state.kuzuQuote;
  renderAtelierContent();
  renderMapArea();

  const frontKey = state.frontChar;
  const backKey = frontKey === 'hotaru' ? 'nibe' : 'hotaru';
  const fObj = state[frontKey];
  const bObj = state[backKey];

  const fNameEl = document.getElementById('ui-front-name');
  fNameEl.textContent = '✦ ' + fObj.name;
  fNameEl.className = 'char-label ' + (frontKey === 'hotaru' ? 'name-hotaru' : 'name-nibe');
  document.getElementById('ui-front-hp').textContent = fObj.hp + '/' + fObj.maxHp;
  document.getElementById('ui-front-bar').style.width = ((fObj.hp / fObj.maxHp) * 100) + '%';
  document.getElementById('ui-front-bar').className = frontKey === 'hotaru' ? 'bar-fill-pink' : 'bar-fill-blue';

  const bNameEl = document.getElementById('ui-back-name');
  bNameEl.textContent = '✦ ' + bObj.name;
  bNameEl.className = 'char-label ' + (backKey === 'hotaru' ? 'name-hotaru' : 'name-nibe');
  document.getElementById('ui-back-hp').textContent = bObj.hp + '/' + bObj.maxHp;
  document.getElementById('ui-back-bar').style.width = ((bObj.hp / bObj.maxHp) * 100) + '%';
  document.getElementById('ui-back-bar').className = backKey === 'hotaru' ? 'bar-fill-pink' : 'bar-fill-blue';

  const enemyBox = document.getElementById('ui-enemy-box');
  if (state.enemy) {
    enemyBox.classList.add('enemy-active');
    document.getElementById('ui-enemy-name').textContent = '⚔ ' + state.enemy.name;
    document.getElementById('ui-enemy-hp').textContent = state.enemy.hp + '/' + state.enemy.maxHp;
    document.getElementById('ui-enemy-bar').style.width = ((state.enemy.hp / state.enemy.maxHp) * 100) + '%';
    document.getElementById('ui-enemy-sub').textContent = '攻撃力 ' + state.enemy.atk + ' ｜ 1ターン行動を選択';
  } else {
    enemyBox.classList.remove('enemy-active');
    document.getElementById('ui-enemy-name').textContent = '✦ 周囲の気配：静寂';
    document.getElementById('ui-enemy-hp').textContent = '-- / --';
    document.getElementById('ui-enemy-bar').style.width = '0%';
    document.getElementById('ui-enemy-sub').textContent =
      state.mode === 'explore' ? '点線マスをタップして開拓' : 'アトリエで次の探索に備えよう';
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
  document.getElementById('btn-cmd-heal').disabled = (pool.heal_herb || 0) <= 0 || isFullHp;
  document.getElementById('btn-cmd-bomb').disabled = !inBattle || (state.bag.bomb_flam || 0) <= 0;
  document.getElementById('btn-cmd-swap').disabled = (state.mode !== 'explore') || state.swapCooldown;
}

function renderMapArea() {
  const header = document.getElementById('ui-map-header');
  const hint = document.getElementById('ui-map-hint');
  const area = document.getElementById('ui-map-area');

  if (state.mode === 'atelier') {
    header.innerHTML = '<span class="star">✦</span>星見のアトリエ（拠点準備）';
    hint.textContent = '左下のカードで遺物調合・持ち込み設定ができます';
    area.innerHTML =
      '<div style="text-align:center; padding:12px; display:flex; flex-direction:column; gap:8px; align-items:center;">' +
      '<div style="font-weight:bold; color:var(--ash-blue-dark);">✦ 入るたびに形を変える『まよいぼしの遺跡』（全3F） ✦</div>' +
      '<div style="font-size:11px; color:var(--text-sub); line-height:1.6;">' +
      '最大到達階層：<strong>' + save.bestFloor + 'F</strong> ／ 宮瀬遭遇回数：<strong>' + save.miyaseMetCount + '回</strong> ／ 図鑑発見数：<strong>' + save.discoveredZukan.length + ' / ' + Object.keys(ITEM_DB).length + '種</strong>' +
      '</div>' +
      '<button class="btn btn-primary" style="flex:none; padding:7px 20px;" onclick="startExpedition()">✦ 遺跡へ出発する（' + save.day + '日目）</button>' +
      '</div>';
    return;
  }

  header.innerHTML = '<span class="star">✦</span>まよいぼしの遺跡 第' + state.floor + '階層（全' + state.maxFloors + 'F）';
  hint.textContent = state.enemy ? '戦闘中！下のコマンドを選択' : '点線マスをタップして開拓';

  const icons = {
    start: '⌂', empty: '·', gather: '✧', treasure: '◈',
    rest: '♨', event: '？', enemy: '⚔', stairs: '▼', altar: '✦', wall: '■'
  };

  let html = '<div class="grid-board">';
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 13; c++) {
      const tile = state.grid[r][c];
      const isCur = (r === state.pos.r && c === state.pos.c);
      if (isCur) {
        html += '<div class="tile current">✦</div>';
      } else if (tile.revealed && tile.type === 'wall') {
        html += '<div class="tile wall">■</div>';
      } else if (tile.revealed) {
        html += '<div class="tile explored" onclick="onTileClick(' + r + ',' + c + ')">' + icons[tile.type] + '</div>';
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
    let html = save.unlockedRelics.map(function(rid) {
      const r = RELIC_DB[rid];
      const isEq = (save.equippedRelic === rid);
      const btnHtml = isEq
        ? '<span class="pill" style="background:var(--ash-blue-dark); color:#fff;">持ち込み中</span>'
        : '<button class="btn btn-soft" style="flex:none; padding:4px 8px;" onclick="equipRelic(\'' + rid + '\')" ' + (!isAtHome ? 'disabled' : '') + '>選ぶ</button>';
      return '<div class="list-item"><div class="list-item-info"><span style="font-weight:bold;">✦ ' + r.name + '</span><span class="item-sub">' + r.effect + '</span></div>' + btnHtml + '</div>';
    }).join('');

    if (save.unlockedRelics.indexOf('compass_2') === -1) {
      const ok = isAtHome && (save.warehouse.mat_dust || 0) >= 2;
      html += '<div class="list-item"><div class="list-item-info"><span style="font-weight:bold;">✧ 調合：星詠みの羅針盤 Lv.2</span><span class="item-sub">必要：星屑の欠片×2</span></div><button class="btn btn-primary" style="flex:none; padding:4px 10px;" onclick="craftItem(\'compass_2\')" ' + (!ok ? 'disabled' : '') + '>調合</button></div>';
    }
    if (save.unlockedRelics.indexOf('sword_1') === -1) {
      const ok = isAtHome && (save.warehouse.mat_moss || 0) >= 1 && (save.warehouse.mat_dust || 0) >= 1;
      html += '<div class="list-item"><div class="list-item-info"><span style="font-weight:bold;">✧ 調合：古い剣の護符 Lv.1</span><span class="item-sub">必要：硝子の苔×1, 星屑×1</span></div><button class="btn btn-primary" style="flex:none; padding:4px 10px;" onclick="craftItem(\'sword_1\')" ' + (!ok ? 'disabled' : '') + '>調合</button></div>';
    } else if (save.unlockedRelics.indexOf('sword_2') === -1) {
      const ok = isAtHome && (save.warehouse.mat_gear || 0) >= 1;
      html += '<div class="list-item"><div class="list-item-info"><span style="font-weight:bold;">✧ 調合：星影の双剣符 Lv.2</span><span class="item-sub">必要：夢見の歯車×1</span></div><button class="btn btn-primary" style="flex:none; padding:4px 10px;" onclick="craftItem(\'sword_2\')" ' + (!ok ? 'disabled' : '') + '>調合</button></div>';
    }
    container.innerHTML = html;
  } else if (state.atelierTab === 'craft') {
    const recipes = [
      { id: 'heal_herb', name: '星露の薬草（全体HP+12）', req: '必要：硝子の苔×1', ok: (save.warehouse.mat_moss || 0) >= 1 },
      { id: 'bomb_flam', name: 'フラム（敵16ダメ）', req: '必要：星屑の欠片×1', ok: (save.warehouse.mat_dust || 0) >= 1 }
    ];
    container.innerHTML = recipes.map(function(rc) {
      return '<div class="list-item"><div class="list-item-info"><span style="font-weight:bold;">✦ ' + rc.name + '</span><span class="item-sub">' + rc.req + '</span></div><button class="btn btn-primary" style="flex:none; padding:4px 10px;" onclick="craftItem(\'' + rc.id + '\')" ' + (!(isAtHome && rc.ok) ? 'disabled' : '') + '>作成</button></div>';
    }).join('');
  } else if (state.atelierTab === 'zukan') {
    container.innerHTML = Object.keys(ITEM_DB).map(function(k) {
      const found = save.discoveredZukan.indexOf(k) !== -1;
      const it = ITEM_DB[k];
      return '<div class="list-item"><div class="list-item-info"><span style="font-weight:bold;">' +
        (found ? (it.icon + ' ' + it.name) : '？ 未発見の記録') +
        '</span><span class="item-sub">' +
        (found ? it.desc : '遺跡の探索で発見しよう') +
        '</span></div></div>';
    }).join('');
  }
}

renderAll();
