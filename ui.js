function renderTopbar() {
  document.getElementById('ui-day').textContent = save.day + '日目';
  document.getElementById('ui-floor').textContent = state.mode === 'explore' ? ('遺跡 ' + state.floor + 'F') : 'アトリエ';
  document.getElementById('ui-lv').textContent = 'Lv.' + state.level;
  document.getElementById('ui-pt').textContent = save.kuzuPoint + '枚';
}

function renderParty() {
  const isHotaruFront = (state.frontChar === 'hotaru');
  document.getElementById('ui-front-badge').textContent = '前衛：' + (isHotaruFront ? '蛍' : '仁部');

  document.getElementById('ui-role-hotaru').textContent = isHotaruFront ? '前衛・大剣' : '後衛・待機';
  document.getElementById('ui-role-nibe').textContent = !isHotaruFront ? '前衛・魔導銃' : '後衛・援護';

  document.getElementById('ui-row-hotaru').classList.toggle('is-front', isHotaruFront);
  document.getElementById('ui-row-nibe').classList.toggle('is-front', !isHotaruFront);

  document.getElementById('ui-hp-hotaru').textContent = state.hotaru.hp + ' / ' + state.hotaru.maxHp;
  document.getElementById('ui-bar-hotaru').style.width = Math.max(0, Math.min(100, (state.hotaru.hp / state.hotaru.maxHp) * 100)) + '%';

  document.getElementById('ui-hp-nibe').textContent = state.nibe.hp + ' / ' + state.nibe.maxHp;
  document.getElementById('ui-bar-nibe').style.width = Math.max(0, Math.min(100, (state.nibe.hp / state.nibe.maxHp) * 100)) + '%';

  const lan = getLanternInfo();
  document.getElementById('ui-lantern-name').textContent = '✧ ' + lan.name;
  document.getElementById('ui-light-val').textContent = state.light + ' / ' + state.maxLight;
  document.getElementById('ui-bar-light').style.width = Math.max(0, Math.min(100, (state.light / state.maxLight) * 100)) + '%';

  const refuelBtn = document.getElementById('btn-refuel');
  const canRefuel = (state.mode === 'explore' && (state.bag.mat_dust || 0) > 0 && state.light < state.maxLight);
  refuelBtn.disabled = !canRefuel;
}

function renderBag() {
  const isExplore = (state.mode === 'explore');
  document.getElementById('ui-bag-title').textContent = isExplore ? '✦ 携行バッグ' : '✦ 倉庫のアイテム';
  const source = isExplore ? state.bag : save.warehouse;
  const listEl = document.getElementById('ui-bag-list');
  listEl.innerHTML = '';

  const keys = Object.keys(ITEM_DB);
  let hasAny = false;

  keys.forEach(function(id) {
    const count = source[id] || 0;
    if (count <= 0) return;
    hasAny = true;
    const item = ITEM_DB[id];
    const row = document.createElement('div');
    row.className = 'bag-item';

    let actionHtml = '';
    if (isExplore && id === 'heal_salve' && !state.enemy) {
      const isFull = (state.hotaru.hp >= state.hotaru.maxHp && state.nibe.hp >= state.nibe.maxHp);
      actionHtml = '<button class="btn-sub btn-xs" ' + (isFull ? 'disabled' : '') + ' onclick="battleHeal()">使う</button>';
    }

    row.innerHTML =
      '<div class="bag-item-main">' +
        '<span class="bag-item-name">' + item.icon + ' ' + item.name + ' <small>×' + count + '</small></span>' +
        '<span class="bag-item-desc">' + item.desc + '</span>' +
      '</div>' +
      actionHtml;
    listEl.appendChild(row);
  });

  if (!hasAny) {
    listEl.innerHTML = '<div class="empty-msg">アイテムを持っていません</div>';
  }
}

function renderAtelierContent() {
  document.getElementById('ui-kuzu-quote').textContent = state.kuzuQuote;
  const body = document.getElementById('ui-atelier-body');
  body.innerHTML = '';

  if (state.atelierTab === 'relics') {
    const cur = getLanternInfo();
    const next = LANTERN_LEVELS.find(function(c) { return c.lv === save.lanternLv + 1; });
    const dustCount = save.warehouse.mat_dust || 0;

    let html =
      '<div class="atelier-card">' +
        '<div class="atelier-card-title">現在のランタン：<strong>' + cur.name + ' (Lv.' + cur.lv + ')</strong></div>' +
        '<div class="atelier-card-desc">最大光輝：' + cur.maxLight + ' ／ 視界範囲：' + cur.visionDesc + '</div>' +
        '<div class="atelier-card-desc">所持中の星屑の欠片：<strong>' + dustCount + '個</strong></div>' +
      '</div>';

    if (next) {
      const canUp = dustCount >= next.costDust;
      html +=
        '<div class="atelier-card">' +
          '<div class="atelier-card-title">次の強化：<strong>' + next.name + ' (Lv.' + next.lv + ')</strong></div>' +
          '<div class="atelier-card-desc">視界範囲：' + next.visionDesc + '</div>' +
          '<div class="atelier-card-footer">' +
            '<span>必要素材：星屑の欠片 ×' + next.costDust + '</span>' +
            '<button class="btn-primary btn-xs" ' + (canUp ? '' : 'disabled') + ' onclick="upgradeLantern()">強化する</button>' +
          '</div>' +
        '</div>';
    } else {
      html += '<div class="atelier-card"><div class="atelier-card-desc">✦ ランタンは最大まで強化されています！</div></div>';
    }
    body.innerHTML = html;

  } else if (state.atelierTab === 'exchange') {
    const shopItems = [
      { id: 'heal_salve', cost: 1 },
      { id: 'bomb_flam', cost: 1 }
    ];
    shopItems.forEach(function(entry) {
      const item = ITEM_DB[entry.id];
      const canBuy = save.kuzuPoint >= entry.cost;
      const div = document.createElement('div');
      div.className = 'atelier-card';
      div.innerHTML =
        '<div class="atelier-card-title">' + item.icon + ' ' + item.name + '</div>' +
        '<div class="atelier-card-desc">' + item.desc + '</div>' +
        '<div class="atelier-card-footer">' +
          '<span>必要：引換券 ' + entry.cost + '枚</span>' +
          '<button class="btn-primary btn-xs" ' + (canBuy ? '' : 'disabled') + ' onclick="redeemPointItem('' + entry.id + '',' + entry.cost + ')">交換する</button>' +
        '</div>';
      body.appendChild(div);
    });

  } else if (state.atelierTab === 'records') {
    body.innerHTML =
      '<div class="atelier-card">' +
        '<div class="atelier-card-title">✦ 遺跡探索の記録</div>' +
        '<div class="atelier-card-desc">・経過日数：<strong>' + save.day + '日目</strong></div>' +
        '<div class="atelier-card-desc">・最高到達階層：<strong>遺跡 ' + save.bestFloor + 'F</strong></div>' +
        '<div class="atelier-card-desc">・最深部踏破回数：<strong>' + (save.clearCount || 0) + '回</strong></div>' +
        '<div class="atelier-card-desc">・宮瀬との遭遇回数：<strong>' + (save.miyaseMetCount || 0) + '回</strong></div>' +
      '</div>';
  }
}

function renderGrid() {
  const gridEl = document.getElementById('ui-grid');
  gridEl.innerHTML = '';

  const curTile = state.grid[state.pos.r][state.pos.c];
  const descendBtn = document.getElementById('btn-descend');
  descendBtn.style.display = (curTile.type === 'stairs' && !state.enemy) ? 'inline-block' : 'none';

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const tile = state.grid[r][c];
      const cell = document.createElement('div');
      cell.className = 'tile';

      const isYou = (r === state.pos.r && c === state.pos.c);
      const canMove = (!state.enemy && isAdjacent(r, c) && tile.type !== 'wall');

      if (!tile.sighted && !tile.visited) {
        cell.classList.add('tile-fog');
        cell.textContent = '？';
      } else {
        if (tile.visited) cell.classList.add('tile-visited');
        else cell.classList.add('tile-sighted');

        if (tile.type === 'wall') {
          cell.classList.add('tile-wall');
          cell.textContent = '■';
        } else if (tile.type === 'start') {
          cell.textContent = '入口';
        } else if (tile.type === 'stairs') {
          cell.classList.add('tile-stairs');
          cell.textContent = '階段';
        } else if (tile.type === 'altar') {
          cell.classList.add('tile-stairs');
          cell.textContent = '祭壇';
        } else if (!tile.cleared) {
          if (tile.type === 'dust') { cell.classList.add('tile-item'); cell.textContent = '星屑'; }
          else if (tile.type === 'herb') { cell.classList.add('tile-item'); cell.textContent = '薬草'; }
          else if (tile.type === 'rest') { cell.classList.add('tile-item'); cell.textContent = '泉'; }
          else if (tile.type === 'enemy') { cell.classList.add('tile-enemy'); cell.textContent = '魔物'; }
          else if (tile.type === 'event') { cell.classList.add('tile-event'); cell.textContent = '！'; }
        }
      }

      if (isYou) {
        cell.classList.add('tile-you');
        cell.textContent = '現在地';
      }

      /* 踏破済タイルの上にも青い枠を付ける（tile-visitedより優先して表示） */
      if (canMove) {
        cell.classList.add('tile-movable');
        cell.onclick = function() { onTileClick(r, c); };
      }

      gridEl.appendChild(cell);
    }
  }
}

function renderBattle() {
  const panel = document.getElementById('ui-battle-panel');
  if (!state.enemy) {
    panel.style.display = 'none';
    return;
  }
  panel.style.display = 'block';
  document.getElementById('ui-enemy-name').textContent = '✦ ' + state.enemy.name;
  document.getElementById('ui-enemy-hp').textContent = 'HP ' + state.enemy.hp + ' / ' + state.enemy.maxHp;
  document.getElementById('ui-bar-enemy').style.width = Math.max(0, Math.min(100, (state.enemy.hp / state.enemy.maxHp) * 100)) + '%';

  const swapBtn = document.getElementById('btn-swap');
  swapBtn.textContent = '交代 (残' + state.swapLeft + ')';
  swapBtn.disabled = (state.swapLeft <= 0 || state.swapCooldown);

  const healBtn = document.getElementById('btn-heal');
  const salveCount = state.bag.heal_salve || 0;
  const isFull = (state.hotaru.hp >= state.hotaru.maxHp && state.nibe.hp >= state.nibe.maxHp);
  healBtn.textContent = '回復薬 (' + salveCount + ')';
  healBtn.disabled = (salveCount <= 0 || isFull);

  const bombBtn = document.getElementById('btn-bomb');
  const flamCount = state.bag.bomb_flam || 0;
  bombBtn.textContent = 'フラム (' + flamCount + ')';
  bombBtn.disabled = (flamCount <= 0);
}

function renderLogs() {
  const logEl = document.getElementById('ui-log-list');
  logEl.innerHTML = '';

  state.logs.forEach(function(entry) {
    const row = document.createElement('div');
    row.className = 'log-item log-' + entry.speaker;

    if (entry.speaker === 'hotaru' || entry.speaker === 'nibe' || entry.speaker === 'miyase') {
      const iconPath = 'icons/' + entry.speaker + '.png';
      const label = entry.speaker === 'hotaru' ? '蛍' : (entry.speaker === 'nibe' ? '仁部' : '宮瀬');
      row.innerHTML =
        '<img src="' + iconPath + '" alt="" class="log-avatar" onerror="this.style.display='none'" />' +
        '<div class="log-bubble">' +
          '<span class="log-speaker name-' + entry.speaker + '">' + label + '</span>' +
          '<span class="log-text">' + entry.text + '</span>' +
        '</div>';
    } else {
      row.innerHTML = '<div class="log-sys-text">' + entry.text + '</div>';
    }
    logEl.appendChild(row);
  });

  logEl.scrollTop = logEl.scrollHeight;
}

function renderAll() {
  renderTopbar();
  renderParty();
  renderBag();

  const isExplore = (state.mode === 'explore');
  document.getElementById('view-atelier').style.display = isExplore ? 'none' : 'flex';
  document.getElementById('view-explore').style.display = isExplore ? 'flex' : 'none';

  if (isExplore) {
    document.getElementById('ui-explore-title').textContent = '✦ まよいぼしの遺跡 ' + state.floor + 'F';
    renderGrid();
    renderBattle();
  } else {
    renderAtelierContent();
  }

  renderLogs();
}

window.addEventListener('DOMContentLoaded', renderAll);
