const ITEM_DB = {
  mat_dust: { id: 'mat_dust', name: '星屑の欠片', type: 'material', desc: '光輝の回復や羅針盤の強化に使う', icon: '✧' },
  mat_herb: { id: 'mat_herb', name: '薬草', type: 'material', desc: 'アトリエでくずぼしPと交換できる', icon: '✧' },
  heal_salve: { id: 'heal_salve', name: 'ヒーリングサルヴ', type: 'consumable', desc: '味方全体のHPを14回復', icon: '✦' },
  bomb_flam: { id: 'bomb_flam', name: 'フラム', type: 'consumable', desc: '敵に16の固定ダメージ', icon: '✦' }
};

const COMPASS_LEVELS = [
  { lv: 1, name: '欠けた羅針盤', maxLight: 14, costDust: 0 },
  { lv: 2, name: '星詠みの羅針盤', maxLight: 18, costDust: 3 },
  { lv: 3, name: '天球の羅針盤', maxLight: 22, costDust: 6 },
  { lv: 4, name: '星導の羅針盤', maxLight: 26, costDust: 10 }
];

const ENEMIES = [
  { name: '霧の徘徊者', hp: 13, atk: 4, exp: 10, drop: 'mat_dust' },
  { name: '硝子殻の甲虫', hp: 19, atk: 6, exp: 16, drop: 'mat_herb' },
  { name: '迷い時計の影', hp: 26, atk: 8, exp: 24, drop: 'mat_dust' },
  { name: '深淵の星守（階層主）', hp: 44, atk: 10, exp: 50, drop: 'mat_dust', isBoss: true }
];

const KUZU_IDLE_LINES = [
  'くずぼし「暇ですねえ…」',
  'くずぼし「お茶でも淹れようかな」',
  'くずぼし「星屑、足りてます？」',
  'くずぼし「無理は禁物ですよー」',
  'くずぼし「ふあぁ……眠いかも」',
  'くずぼし「薬草、待ってますよー」'
];

const MIYASE_EVENTS = [
  {
    line1: '宮瀬「……は？ <span class="name-nibe">仁部</span>に里中かよ。……めんどくさ。ほら、これやるから先に行け」',
    line2: '<span class="name-hotaru">蛍</span>「宮瀬さん！？ どうしてこんな深層に……ともかく応急手当をします！」',
    gift: 'bomb_flam'
  },
  {
    line1: '宮瀬「……ちっ、足が滑っただけだ。手ェ貸すな、勝手に進め。……これ持ってけ」',
    line2: '<span class="name-nibe">仁部</span>「やれやれ、無茶するなあ……ありがたくもらっておくよ」',
    gift: 'heal_salve'
  }
];

const DEFAULT_SAVE = {
  day: 1,
  bestFloor: 1,
  compassLv: 1,
  kuzuPoint: 0,
  warehouse: { mat_dust: 2, mat_herb: 1, heal_salve: 1, bomb_flam: 1 },
  miyaseMetCount: 0
};
