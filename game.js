// game.js - ゲーム全体状態・移動・採取・調合・装備・セーブ管理

const Game = {
  state: null,

  init() {
    if (!this.loadGame()) {
      this.newGame();
    }
    UI.init();
    UI.renderAll();
    UI.addLog("🏠 アトリエへようこそ！隣接するマスをクリックして探索に出かけよう。", "system");
  },

  newGame() {
    this.state = {
      day: 1,
      gold: 120,
      alchemyLevel: 1,
      alchemyExp: 0,
      alchemyNextExp: 40,
      pos: { x: 0, y: 3 },
      visited: { "0,3": true, "1,3": true },
      party: JSON.parse(JSON.stringify(INITIAL_PARTY)),
      inventory: {
        herb: 3,
        water: 2,
        potion_heal: 1
      },
      completedQuests: {},
      bossDefeated: false
    };
  },

  // 装備補正込みのステータス計算
  getMemberStats(member) {
    let maxHp = member.baseHp;
    let maxMp = member.baseMp;
    let atk = member.baseAtk;
    let def = member.baseDef;
    let matk = member.baseMatk;
    let spd = member.baseSpd;

    ["weapon", "armor", "accessory"].forEach(slot => {
      const itemId = member.equip[slot];
      if (itemId && ITEMS[itemId]) {
        const eq = ITEMS[itemId];
        if (eq.hp) maxHp += eq.hp;
        if (eq.mp) maxMp += eq.mp;
        if (eq.atk) atk += eq.atk;
        if (eq.def) def += eq.def;
        if (eq.matk) matk += eq.matk;
        if (eq.spd) spd += eq.spd;
      }
    });

    return { maxHp, maxMp, atk, def, matk, spd };
  },

  // 移動可能判定（上下左右の隣接マスかつマップデータ存在）
  canMoveTo(x, y) {
    if (BattleSystem.state && BattleSystem.state.active) return false;
    const key = `${x},${y}`;
    if (!MAP_DATA[key]) return false;
    const dx = Math.abs(this.state.pos.x - x);
    const dy = Math.abs(this.state.pos.y - y);
    return (dx + dy === 1);
  },

  // マップ移動処理
  moveTo(x, y) {
    if (!this.canMoveTo(x, y)) return;

    const key = `${x},${y}`;
    const tile = MAP_DATA[key];
    this.state.pos = { x, y };
    this.state.visited[key] = true;
    this.state.day += 1;

    // 周囲の未踏マスを視界開示（visitedには入れずマップ上に表示可能にするためdiscovered管理も可だが、UI側で隣接表示）
    UI.addLog(`🚶 【${this.state.day}日目】${tile.icon} ${tile.name} へ移動した。`, "move");

    if (tile.type === "atelier") {
      UI.addLog("🏠 アトリエに帰還した。調合や休養ができる。", "system");
      UI.renderAll();
      this.saveGame();
      return;
    }

    // フィールドイベント（ボス戦 / 通常戦闘 / 素材採取）
    if (tile.type === "boss") {
      UI.renderAll();
      BattleSystem.start(tile, (res) => this.handleBattleResult(res));
      return;
    }

    // 60%で戦闘、40%で即座に採取（戦闘勝利後も採取ボタンで追加採取可能）
    if (tile.enemies && tile.enemies.length > 0 && Math.random() < 0.6) {
      UI.renderAll();
      BattleSystem.start(tile, (res) => this.handleBattleResult(res));
    } else {
      this.gatherAtCurrentTile();
      UI.renderAll();
      this.saveGame();
    }
  },

  // 戦闘終了後の処理
  handleBattleResult(result) {
    if (result === "lose") {
      this.state.pos = { x: 0, y: 3 };
      this.state.day += 2;
      this.state.party.forEach(p => {
        const s = this.getMemberStats(p);
        p.hp = Math.max(1, Math.floor(s.maxHp * 0.5));
        p.mp = Math.floor(s.maxMp * 0.5);
      });
    } else if (result === "boss_win") {
      this.state.bossDefeated = true;
      UI.addLog("🏆 災厄の魔王ゾルダを打ち倒し、世界に平和が戻った！ゲームクリアおめでとうございます！", "system");
    }
    UI.renderAll();
    this.saveGame();
  },

  // 現在地での素材採取（1日経過）
  gatherAction() {
    if (BattleSystem.state && BattleSystem.state.active) return;
    const key = `${this.state.pos.x},${this.state.pos.y}`;
    const tile = MAP_DATA[key];
    if (!tile || tile.type === "atelier" || !tile.items || tile.items.length === 0) return;

    this.state.day += 1;
    UI.addLog(`🔍 【${this.state.day}日目】${tile.name} の周辺を探索した…`, "gather");

    // 30%で魔物と遭遇
    if (tile.enemies && tile.enemies.length > 0 && Math.random() < 0.3) {
      UI.renderAll();
      BattleSystem.start(tile, (res) => this.handleBattleResult(res));
      return;
    }

    this.gatherAtCurrentTile();
    UI.renderAll();
    this.saveGame();
  },

  gatherAtCurrentTile() {
    const key = `${this.state.pos.x},${this.state.pos.y}`;
    const tile = MAP_DATA[key];
    if (!tile || !tile.items || tile.items.length === 0) return;

    const count = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      const itemId = tile.items[Math.floor(Math.random() * tile.items.length)];
      this.addItem(itemId, 1);
      UI.addLog(`🌿 「${ITEMS[itemId].name}」を採取した！`, "gather");
    }
  },

  // アトリエで休養（HP/MP全回復＆1日経過）
  restAtAtelier() {
    if (this.state.pos.x !== 0 || this.state.pos.y !== 3) return;
    this.state.day += 1;
    this.state.party.forEach(p => {
      const stats = this.getMemberStats(p);
      p.hp = stats.maxHp;
      p.mp = stats.maxMp;
    });
    UI.addLog(`🛏️ 【${this.state.day}日目】アトリエでぐっすり休み、全員のHP・MPが全回復した！`, "heal");
    UI.renderAll();
    this.saveGame();
  },

  // 錬金術調合
  craftRecipe(recipeId) {
    const rec = RECIPES.find(r => r.id === recipeId);
    if (!rec) return;

    if (this.state.alchemyLevel < rec.levelReq) {
      UI.addLog(`⚠️ 錬金Lv.${rec.levelReq}が必要です！`, "system");
      return;
    }

    const usedIngredients = this.getAvailableIngredients(rec);
    if (!usedIngredients) {
      UI.addLog(`⚠️ 素材が足りません！`, "system");
      return;
    }

    // 素材消費
    Object.entries(usedIngredients).forEach(([id, qty]) => {
      this.removeItem(id, qty);
    });

    // アイテム生成
    this.addItem(rec.result, rec.count);
    const resItem = ITEMS[rec.result];
    UI.addLog(`⚗️ 調合成功！「${resItem.name}」×${rec.count} を作成した！`, "craft");

    // 錬金経験値獲得
    this.gainAlchemyExp(15 * rec.levelReq);
    UI.renderAll();
    this.saveGame();
  },

  // レシピの必要素材が揃っているか確認（代替レシピ対応）
  getAvailableIngredients(rec) {
    const hasMain = Object.entries(rec.ingredients).every(([id, qty]) => (this.state.inventory[id] || 0) >= qty);
    if (hasMain) return rec.ingredients;

    if (rec.altIngredients) {
      const hasAlt = Object.entries(rec.altIngredients).every(([id, qty]) => (this.state.inventory[id] || 0) >= qty);
      if (hasAlt) return rec.altIngredients;
    }
    return null;
  },

  // 装備変更
  equipItem(memberId, itemId) {
    const member = this.state.party.find(p => p.id === memberId);
    const item = ITEMS[itemId];
    if (!member || !item || item.category !== "equip") return;

    const currentEquip = member.equip[item.slot];
    if (currentEquip) {
      this.addItem(currentEquip, 1);
    }

    this.removeItem(itemId, 1);
    member.equip[item.slot] = itemId;

    // 最大HP/MP増減に合わせて現在値をクランプ
    const stats = this.getMemberStats(member);
    member.hp = Math.min(member.hp, stats.maxHp);
    member.mp = Math.min(member.mp, stats.maxMp);

    UI.addLog(`🛡️ ${member.name}は「${item.name}」を装備した！`, "system");
    UI.renderAll();
    this.saveGame();
  },

  // クエスト納品
  completeQuest(questId) {
    const q = QUESTS.find(item => item.id === questId);
    if (!q || this.state.completedQuests[questId]) return;

    if ((this.state.inventory[q.reqItem] || 0) < q.reqCount) {
      UI.addLog(`⚠️ 納品に必要な「${ITEMS[q.reqItem].name}」が足りません！`, "system");
      return;
    }

    this.removeItem(q.reqItem, q.reqCount);
    this.state.completedQuests[questId] = true;
    this.state.gold += q.rewardGold;
    this.gainExp(q.rewardExp);

    UI.addLog(`📜 依頼「${q.title}」を達成！報酬 ${q.rewardGold} G と ${q.rewardExp} EXP を獲得！`, "system");
    UI.renderAll();
    this.saveGame();
  },

  // ショップ購入（アトリエ滞在時）
  buyItem(itemId) {
    const item = ITEMS[itemId];
    if (!item || this.state.gold < item.price) {
      UI.addLog(`⚠️ お金（G）が足りません！`, "system");
      return;
    }
    this.state.gold -= item.price;
    this.addItem(itemId, 1);
    UI.addLog(`💰 「${item.name}」を ${item.price} G で購入した。`, "system");
    UI.renderAll();
    this.saveGame();
  },

  // パーティ経験値獲得＆レベルアップ
  gainExp(amount) {
    this.state.party.forEach(p => {
      if (p.hp <= 0) return;
      p.exp += amount;
      while (p.exp >= p.nextExp) {
        p.exp -= p.nextExp;
        p.level += 1;
        p.nextExp = Math.floor(p.nextExp * 1.45);
        p.baseHp += 12;
        p.baseMp += 5;
        p.baseAtk += 3;
        p.baseDef += 2;
        p.baseMatk += 3;
        p.baseSpd += 2;
        const stats = this.getMemberStats(p);
        p.hp = stats.maxHp;
        p.mp = stats.maxMp;
        UI.addLog(`🆙 ${p.name}は Lv.${p.level} にレベルアップした！`, "system");
      }
    });
  },

  // 錬金レベル経験値獲得
  gainAlchemyExp(amount) {
    this.state.alchemyExp += amount;
    while (this.state.alchemyExp >= this.state.alchemyNextExp) {
      this.state.alchemyExp -= this.state.alchemyNextExp;
      this.state.alchemyLevel += 1;
      this.state.alchemyNextExp = Math.floor(this.state.alchemyNextExp * 1.5);
      UI.addLog(`✨ 錬金レベルが Lv.${this.state.alchemyLevel} に上がった！新しいレシピが解放された！`, "craft");
    }
  },

  addItem(itemId, count = 1) {
    if (!this.state.inventory[itemId]) this.state.inventory[itemId] = 0;
    this.state.inventory[itemId] += count;
  },

  removeItem(itemId, count = 1) {
    if (!this.state.inventory[itemId]) return;
    this.state.inventory[itemId] -= count;
    if (this.state.inventory[itemId] <= 0) {
      delete this.state.inventory[itemId];
    }
  },

  saveGame() {
    try {
      localStorage.setItem("alchemy_rpg_save_v1", JSON.stringify(this.state));
    } catch (e) {
      console.warn("Save failed", e);
    }
  },

  loadGame() {
    try {
      const raw = localStorage.getItem("alchemy_rpg_save_v1");
      if (!raw) return false;
      this.state = JSON.parse(raw);
      return true;
    } catch (e) {
      return false;
    }
  },

  resetGame() {
    localStorage.removeItem("alchemy_rpg_save_v1");
    this.newGame();
    UI.clearLogs();
    UI.renderAll();
    UI.addLog("🔄 データをリセットし、新しい冒険を始めました！", "system");
  }
};

window.addEventListener("DOMContentLoaded", () => {
  Game.init();
});
