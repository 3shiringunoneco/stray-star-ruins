// battle.js - ターン制コマンドバトル＆報酬計算ロジック

const BattleSystem = {
  state: null,

  // 戦闘開始
  start(tileData, onBattleEnd) {
    const enemyCount = Math.min(3, 1 + Math.floor(Math.random() * (tileData.difficulty >= 4 ? 3 : 2)));
    const enemies = [];

    if (tileData.type === "boss") {
      const boss = MONSTERS["demon_lord"];
      enemies.push({ ...boss, uid: "boss_0", maxHp: boss.hp });
    } else {
      for (let i = 0; i < enemyCount; i++) {
        const pool = tileData.enemies;
        const mId = pool[Math.floor(Math.random() * pool.length)];
        const template = MONSTERS[mId];
        enemies.push({
          ...template,
          uid: `${mId}_${i}`,
          maxHp: template.hp
        });
      }
    }

    this.state = {
      active: true,
      tile: tileData,
      enemies: enemies,
      turnIndex: 0,
      turnOrder: [],
      onBattleEnd: onBattleEnd,
      logs: []
    };

    const names = enemies.map(e => e.name).join("、");
    UI.addLog(`⚔️ ${names} が現れた！`, "battle");
    this.startRound();
  },

  // ラウンド開始（素早さ順に行動順を決定）
  startRound() {
    if (!this.state || !this.state.active) return;

    const actors = [];
    Game.state.party.forEach((member, idx) => {
      if (member.hp > 0) {
        const stats = Game.getMemberStats(member);
        actors.push({ type: "party", index: idx, spd: stats.spd + Math.random() * 3 });
      }
    });

    this.state.enemies.forEach((enemy, idx) => {
      if (enemy.hp > 0) {
        actors.push({ type: "enemy", index: idx, spd: enemy.spd + Math.random() * 3 });
      }
    });

    actors.sort((a, b) => b.spd - a.spd);
    this.state.turnOrder = actors;
    this.state.turnIndex = 0;

    this.processNextTurn();
  },

  // 次の行動者を処理
  processNextTurn() {
    if (!this.state || !this.state.active) return;

    if (this.checkBattleEnd()) return;

    if (this.state.turnIndex >= this.state.turnOrder.length) {
      this.startRound();
      return;
    }

    const actor = this.state.turnOrder[this.state.turnIndex];

    if (actor.type === "party") {
      const member = Game.state.party[actor.index];
      if (!member || member.hp <= 0) {
        this.state.turnIndex++;
        this.processNextTurn();
        return;
      }
      UI.renderBattle(this.state, actor.index);
    } else {
      const enemy = this.state.enemies[actor.index];
      if (!enemy || enemy.hp <= 0) {
        this.state.turnIndex++;
        this.processNextTurn();
        return;
      }
      UI.renderBattle(this.state, -1);
      setTimeout(() => this.executeEnemyAction(enemy), 550);
    }
  },

  // プレイヤーのコマンド実行
  executePlayerAction(actionType, itemId = null) {
    if (!this.state || !this.state.active) return;

    const actor = this.state.turnOrder[this.state.turnIndex];
    if (!actor || actor.type !== "party") return;

    const member = Game.state.party[actor.index];
    const stats = Game.getMemberStats(member);
    const aliveEnemies = this.state.enemies.filter(e => e.hp > 0);
    if (aliveEnemies.length === 0) return;

    const target = aliveEnemies[0];

    if (actionType === "attack") {
      const rawDmg = stats.atk - Math.floor(target.def * 0.5);
      const dmg = Math.max(1, Math.floor(rawDmg * (0.9 + Math.random() * 0.2)));
      target.hp = Math.max(0, target.hp - dmg);
      UI.addLog(`${member.icon} ${member.name}の攻撃！ ${target.name}に ${dmg} のダメージ！`, "battle");
      if (target.hp === 0) {
        UI.addLog(`💥 ${target.name} を倒した！`, "battle");
      }
    } else if (actionType === "skill") {
      if (member.mp < member.skill.mpCost) {
        UI.addLog(`⚠️ MPが足りません！`, "system");
        return;
      }
      member.mp -= member.skill.mpCost;

      if (member.id === "lyra") {
        // 全体魔法攻撃
        UI.addLog(`${member.icon} ${member.name}の「${member.skill.name}」！`, "battle");
        aliveEnemies.forEach(e => {
          const dmg = Math.max(3, Math.floor((stats.matk * 1.4 - e.def * 0.3) * (0.9 + Math.random() * 0.2)));
          e.hp = Math.max(0, e.hp - dmg);
          UI.addLog(`✨ ${e.name}に ${dmg} の魔法ダメージ！`, "battle");
          if (e.hp === 0) UI.addLog(`💥 ${e.name} を倒した！`, "battle");
        });
      } else if (member.id === "garrick") {
        // 単体強攻撃
        const dmg = Math.max(5, Math.floor((stats.atk * 1.65 - target.def * 0.25) * (0.95 + Math.random() * 0.15)));
        target.hp = Math.max(0, target.hp - dmg);
        UI.addLog(`${member.icon} ${member.name}の「${member.skill.name}」！ ${target.name}に ${dmg} の大ダメージ！`, "battle");
        if (target.hp === 0) UI.addLog(`💥 ${target.name} を倒した！`, "battle");
      } else if (member.id === "mina") {
        // 全体小回復
        const healVal = Math.floor(18 + stats.matk * 1.2);
        UI.addLog(`${member.icon} ${member.name}の「${member.skill.name}」！ 味方全体のHPが ${healVal} 回復！`, "heal");
        Game.state.party.forEach(p => {
          if (p.hp > 0) {
            const pStats = Game.getMemberStats(p);
            p.hp = Math.min(pStats.maxHp, p.hp + healVal);
          }
        });
      }
    } else if (actionType === "item" && itemId) {
      const item = ITEMS[itemId];
      if (!item || (Game.state.inventory[itemId] || 0) <= 0) return;

      Game.removeItem(itemId, 1);

      if (item.category === "heal") {
        // 最もHP割合が低い生存メンバーに使用
        let lowest = null;
        let lowestRatio = 2;
        Game.state.party.forEach(p => {
          if (p.hp > 0) {
            const pStats = Game.getMemberStats(p);
            const ratio = p.hp / pStats.maxHp;
            if (ratio < lowestRatio) {
              lowestRatio = ratio;
              lowest = p;
            }
          }
        });
        if (lowest) {
          const lStats = Game.getMemberStats(lowest);
          if (item.healHp) lowest.hp = Math.min(lStats.maxHp, lowest.hp + item.healHp);
          if (item.healMp) lowest.mp = Math.min(lStats.maxMp, lowest.mp + item.healMp);
          UI.addLog(`🧪 ${member.name}は ${item.name} を使った！ ${lowest.name}が回復した！`, "heal");
        }
      } else if (item.category === "attack") {
        UI.addLog(`💣 ${member.name}は ${item.name} を投げつけた！`, "battle");
        aliveEnemies.forEach(e => {
          const dmg = Math.max(5, Math.floor(item.damage * (0.95 + Math.random() * 0.15)));
          e.hp = Math.max(0, e.hp - dmg);
          UI.addLog(`🔥 ${e.name}に ${dmg} の爆発ダメージ！`, "battle");
          if (e.hp === 0) UI.addLog(`💥 ${e.name} を倒した！`, "battle");
        });
      }
    } else if (actionType === "flee") {
      if (this.state.tile.type === "boss") {
        UI.addLog(`⚠️ 魔王からは逃げられない！`, "system");
        return;
      }
      if (Math.random() < 0.65) {
        UI.addLog(`💨 パーティはうまく逃げ切った！`, "system");
        this.endBattle("flee");
        return;
      } else {
        UI.addLog(`💦 逃げようとしたが回り込まれてしまった！`, "battle");
      }
    }

    UI.updatePartyPanel();
    this.state.turnIndex++;
    this.processNextTurn();
  },

  // 敵の行動処理
  executeEnemyAction(enemy) {
    if (!this.state || !this.state.active) return;

    const aliveParty = Game.state.party.filter(p => p.hp > 0);
    if (aliveParty.length === 0) {
      this.checkBattleEnd();
      return;
    }

    const target = aliveParty[Math.floor(Math.random() * aliveParty.length)];
    const tStats = Game.getMemberStats(target);
    const rawDmg = enemy.atk - Math.floor(tStats.def * 0.5);
    const dmg = Math.max(1, Math.floor(rawDmg * (0.85 + Math.random() * 0.3)));

    target.hp = Math.max(0, target.hp - dmg);
    UI.addLog(`${enemy.icon} ${enemy.name}の攻撃！ ${target.name}に ${dmg} のダメージ！`, "battle");

    if (target.hp === 0) {
      UI.addLog(`💀 ${target.name} は力尽きた…`, "battle");
    }

    UI.updatePartyPanel();
    this.state.turnIndex++;
    this.processNextTurn();
  },

  // 勝敗判定
  checkBattleEnd() {
    const aliveEnemies = this.state.enemies.filter(e => e.hp > 0);
    const aliveParty = Game.state.party.filter(p => p.hp > 0);

    if (aliveEnemies.length === 0) {
      let totalExp = 0;
      let totalGold = 0;
      const dropItems = [];

      this.state.enemies.forEach(e => {
        totalExp += e.exp;
        totalGold += e.gold;
        if (e.drops && e.drops.length > 0 && Math.random() < 0.7) {
          const dropId = e.drops[Math.floor(Math.random() * e.drops.length)];
          dropItems.push(dropId);
        }
      });

      Game.state.gold += totalGold;
      UI.addLog(`🎉 戦闘に勝利！ ${totalExp} EXP と ${totalGold} G を獲得！`, "system");

      dropItems.forEach(itemId => {
        Game.addItem(itemId, 1);
        UI.addLog(`🎁 戦利品として「${ITEMS[itemId].name}」を手に入れた！`, "gather");
      });

      Game.gainExp(totalExp);

      const isBossVictory = this.state.tile.type === "boss";
      this.endBattle(isBossVictory ? "boss_win" : "win");
      return true;
    }

    if (aliveParty.length === 0) {
      UI.addLog(`☠️ パーティは全滅してしまった… アトリエに運び込まれます。`, "battle");
      this.endBattle("lose");
      return true;
    }

    return false;
  },

  endBattle(result) {
    const callback = this.state.onBattleEnd;
    this.state.active = false;
    this.state = null;
    if (callback) callback(result);
  }
};
