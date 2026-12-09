const ITEM_DB = {
  heal_herb: { id: 'heal_herb', name: '星露の薬草', type: 'consumable', desc: '味方全体のHPを12回復', icon: '✦' },
  bomb_flam: { id: 'bomb_flam', name: 'フラム', type: 'consumable', desc: '敵に16の固定ダメージ', icon: '✦' },
  mat_dust:  { id: 'mat_dust',  name: '星屑の欠片', type: 'material',   desc: '光輝の回復や遺物調合に使う光の粒', icon: '✧' },
  mat_moss:  { id: 'mat_moss',  name: '硝子の苔',   type: 'material',   desc: '透き通った繊維を持つ不思議な苔', icon: '✧' },
  mat_gear:  { id: 'mat_gear',  name: '夢見の歯車', type: 'material',   desc: '音もなく回り続ける古い遺物の部品', icon: '✧' }
};

const RELIC_DB = {
  compass_1: { id: 'compass_1', name: '欠けた羅針盤 Lv.1', effect: '初期光輝 +5', bonusLight: 5, bonusAtk: 0 },
  compass_2: { id: 'compass_2', name: '星詠みの羅針盤 Lv.2', effect: '初期光輝 +12', bonusLight: 12, bonusAtk: 0 },
  sword_1:   { id: 'sword_1',   name: '古い剣の護符 Lv.1', effect: '連携攻撃力 +2', bonusLight: 0, bonusAtk: 2 },
  sword_2:   { id: 'sword_2',   name: '星影の双剣符 Lv.2', effect: '連携攻撃力 +5', bonusLight: 0, bonusAtk: 5 }
};

const ENEMIES = [
  { name: '霧の徘徊者', hp: 12, atk: 4, exp: 10, drop: 'mat_dust' },
  { name: '硝子殻の甲虫', hp: 18, atk: 6, exp: 16, drop: 'mat_moss' },
  { name: '迷い時計の影', hp: 25, atk: 8, exp: 24, drop: 'mat_gear' },
  { name: '深淵の星守（階層主）', hp: 42, atk: 10, exp: 50, drop: 'mat_gear', isBoss: true }
];

const KUZU_IDLE_LINES = [
  'くずぼし「暇ですねえ…」',
  'くずぼし「お茶でも淹れようかな」',
  'くずぼし「星屑、足りてます？」',
  'くずぼし「無理は禁物ですよー」',
  'くずぼし「ふあぁ……眠いかも」',
  'くずぼし「いい素材あるかなあ」'
];

const MIYASE_EVENTS = [
  {
    line1: '宮瀬「……は？ <span class="name-nibe">仁部</span>に里中かよ。……めんどくさ。ほら、これやるから先に行け」',
    line2: '<span class="name-hotaru">蛍</span>「宮瀬さん！？ どうしてこんな深層に……ともかく応急手当をします！」',
    gift: 'bomb_flam'
  },
  {
    line1: '宮瀬「……ちっ、足が滑っただけだ。手ェ貸すな、勝手に進め。……これ持ってけ」',
    line2: '<span class="name-nibe">仁部</span>「やれやれ、無茶するなあ……薬草はありがたくもらっておくよ」',
    gift: 'heal_herb'
  }
];

const DEFAULT_SAVE = {
  day: 1,
  bestFloor: 1,
  warehouse: { heal_herb: 2, bomb_flam: 1, mat_dust: 3, mat_moss: 1, mat_gear: 0 },
  unlockedRelics: ['compass_1'],
  equippedRelic: 'compass_1',
  discoveredZukan: ['mat_dust', 'heal_herb'],
  miyaseMetCount: 0
};
