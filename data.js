const ITEM_DB = {
  mat_dust: { id: 'mat_dust', name: '星屑の欠片', type: 'material', desc: '光輝の補給やランタン強化に使う', icon: '✧' },
  mat_herb: { id: 'mat_herb', name: '薬草', type: 'material', desc: 'アトリエで引換券（枚）と交換', icon: '✧' },
  heal_salve: { id: 'heal_salve', name: 'ヒーリングサルヴ', type: 'consumable', desc: '味方全体のHPを全回復', icon: '✦' },
  bomb_flam: { id: 'bomb_flam', name: 'フラム', type: 'consumable', desc: '敵に大ダメージ', icon: '✦' }
};

const LANTERN_LEVELS = [
  { lv: 1, name: '古びたランタン', maxLight: 15, ortho: 1, diag: 0, visionDesc: '上下左右1マス', costDust: 0 },
  { lv: 2, name: '星詠のランタン', maxLight: 20, ortho: 2, diag: 1, visionDesc: '上下左右2マス・斜め1マス', costDust: 15 },
  { lv: 3, name: '特製ランタン',   maxLight: 25, ortho: 3, diag: 2, visionDesc: '上下左右3マス・斜め2マス', costDust: 25 }
];

const ENEMIES = [
  { name: '霧の徘徊者', hp: 18, atk: 5, exp: 10, drop: 'mat_dust' },
  { name: '硝子殻の甲虫', hp: 20, atk: 5, exp: 14, drop: 'mat_herb' },
  { name: '迷い時計の影', hp: 22, atk: 6, exp: 18, drop: 'mat_dust' },
  { name: '星屑のゴーレム', hp: 24, atk: 7, exp: 22, drop: 'mat_dust' },
  { name: '深淵の番兵', hp: 26, atk: 7, exp: 26, drop: 'mat_dust' },
  { name: '遺跡の守護者', hp: 56, atk: 9, exp: 50, drop: 'mat_dust', isBoss: true }
];


const OP_STEPS = [
  { speaker: 'くずぼし', cls: '', text: '「星降る森の奥に、突然見慣れない不思議なダンジョンが現れたんです！」' },
  { speaker: 'くずのは', cls: '', text: '「いつもの感じだと、たぶん1ヶ月くらいで消失する」' },
  { speaker: 'くずぼし', cls: '', text: '「中には濃い霧と魔物がいて、私とくずのはちゃんだけでは奥まで進めなくて……」' },
  { speaker: 'くずぼし', cls: '', text: '「そういうわけで、冒険者の蛍さんと仁部さんに採取と探索をお願いしたいんです！」' },
  { speaker: 'くずのは', cls: '', text: '「霧の中で消えないように、星屑の欠片を燃料にする特製ランタンも用意した」' },
  { speaker: 'くずぼし', cls: '', text: '「星屑の欠片を持って帰ってきてくれれば、そのランタンをどんどん強化できますし、」' },
  { speaker: 'くずぼし', cls: '', text: '「薬草はアトリエの『引換券』と交換して、回復薬やフラムをお渡しできますよ！」' },
  { speaker: 'くずのは', cls: '', text: '「まさにウィンウィン」' },
  { speaker: 'くずぼし', cls: '', text: '「それと、ダンジョンから出ると中での経験もリセットされる不思議なお決まりもあるんです」' },
  { speaker: '仁部', cls: 'name-nibe', text: '「なるほど、期限が来る前に１回の探索で最深部までたどり着く必要があるってことだね」' },
  { speaker: '蛍', cls: 'name-hotaru', text: '「わかりました。ランタンの光輝も管理しながら、慎重に進みましょう」' },
  { speaker: '仁部', cls: 'name-nibe', text: '「よし、お引き受けしようか。気をつけて行こうね、蛍さん」' }
];


const DEPART_LINES = [
  [
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「足元にお気をつけくださいね、<span class="name-nibe">仁部</span>さん」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「光輝の残量は、こまめに確認しておこう」' }
  ],
  [
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「準備はできています。いつでも出発できますよ」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「うん。忘れ物がないか、もう一度だけ確認しようか」' }
  ],
  [
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「ランタンの調子も問題ありません」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「よし。それじゃあ、無理せず進もう」' }
  ]
];

const DESCEND_LINES = {
  f2: [
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「空気が一段と冷たくなりましたね」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「上の階とは雰囲気が違うね。慎重に進もうか」' }
  ],
  f3: [
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「ずいぶん深くまで来ましたね……」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「うん。ここからは、いつも以上に気をつけよう」' }
  ],
  alt: [
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「下から冷たい風が吹いてきています」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「足元も見えにくいね。<span class="name-hotaru">蛍</span>さん、気をつけて」' }
  ]
};

const LOW_LIGHT_LINES = [
  [
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「ランタンの光が心もとないね。星屑を使うか、戻るか」' },
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「霧も迫ってきています。あまり時間はありませんね」' }
  ],
  [
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「光がかなり弱くなっています。先へ進むのは危険かもしれません」' },
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「そうだね。ここで使うか、いったん引き返すか……」' }
  ],
  [
    { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「そろそろ限界かな。どうする、<span class="name-hotaru">蛍</span>さん？」' },
    { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「まだ進めますが、帰り道のことも考えたほうがよさそうです」' }
  ]
];
const BATTLE_LINES = {
  hotaruAtk: ['「はあっ！」', '「逃がしません！」', '「そこです！」', '「この一撃で！」'],
  nibeAtk:   ['「この距離ならさすがに外さないかな」', '「この距離なら外さない」', '「そこ、もらった」', '「少し失礼するよ」'],
  nibeAssist:['「援護するよ、<span class="name-hotaru">蛍</span>さん」', '「背中は任せて」', '「<span class="name-hotaru">蛍</span>さん、今だよ！」', '「援護するよ」'],
  hotaruSwap:['「代わります！」', '「ここは私が！」'],
  nibeSwap:  ['「ここは俺が引き受けるよ」', '「交代しようか」']
};

const BOSS_CLEAR_ED = [
  { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「これで終わりですね」' },
  { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「うん。なんとか踏破できたね」' },
  { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「<span class="name-nibe">仁部</span>さんの援護がなければ、ここまで来られませんでした」' },
  { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「それは俺も同じだよ。<span class="name-hotaru">蛍</span>さんが前に立ってくれたから、安心して撃てたんだ」' },
  { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「そう言っていただけると、嬉しいです」' },
  { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「さて、あとは無事に帰るだけだね」' },
  { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「はい。最後まで気を抜かずに帰りましょう」' },
  { speaker: 'event',  text: '✦ 【踏破達成】深淵の星守を撃破した！遺跡5Fの踏破に成功しました。' }
];

const TIMEUP_GAMEOVER_ED = [
  { speaker: 'system', text: '✦ 翌朝、星降る森の奥から濃い霧が晴れ、ダンジョンの気配は跡形もなく消えていた。' },
  { speaker: 'system', text: 'くずぼし「……あ。森の奥の反応が、すっと消えてしまいました」' },
  { speaker: 'system', text: 'くずのは「ちょうど1ヶ月。……やっぱり、時間切れみたい」' },
  { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「遺跡が消えてしまったのですね……最深部まで届かず、すみません」' },
  { speaker: 'system', text: 'くずぼし「いえいえ！ <span class="name-hotaru">蛍</span>さんと<span class="name-nibe">仁部</span>さんが無事でなによりです！」' },
  { speaker: 'system', text: 'くずのは「……そう。薬草と星屑は十分集まった。仕事には支障ない」' },
  { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「ふたりとも優しいなあ。残念だけど、今回はここまでかな」' },
  { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「はい。また次の依頼があれば、いつでも声をかけてくださいね」' },
  { speaker: 'event',  text: '✦ 【TIME UP】1ヶ月（30日）が経過し、まよいぼしの遺跡は霧の彼方へ消滅した――' }
];

const MIYASE_EVENTS = [
  {
    intro: '✦ 壁にもたれて休んでいる宮瀬に遭遇した',
    lines: [
      { speaker: 'system', text: '宮瀬「お、<span class="name-nibe">仁部</span>と<span class="name-hotaru">蛍</span>か。ちょっと休んでた」' },
      { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「ほんとに？」' },
      { speaker: 'system', text: '宮瀬「……これやる」' }
    ],
    gift: 'heal_salve'
  },
  {
    intro: '✦ 薬草を採取している宮瀬に遭遇した',
    lines: [
      { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「宮瀬さんも薬草を探していたんですか？」' },
      { speaker: 'system', text: '宮瀬「いや、目についたから拾っただけだ」' },
      { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「それ、もらってもいいかな？」' },
      { speaker: 'system', text: '宮瀬「好きにしろ」' }
    ],
    gift: 'mat_herb'
  },
  {
    intro: '✦ 星屑の欠片を拾っている宮瀬に遭遇した',
    lines: [
      { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「お、星屑の欠片。いいものを見つけたね」' },
      { speaker: 'system', text: '宮瀬「欲しいならやる」' },
      { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「いいんですか？」' },
      { speaker: 'system', text: '宮瀬「俺は別にいらない」' }
    ],
    gift: 'mat_dust'
  },
  {
    intro: '✦ 道の途中で座り込んでいる宮瀬に遭遇した',
    lines: [
      { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「宮瀬さん、何かあったんですか？」' },
      { speaker: 'system', text: '宮瀬「立つのが面倒になった」' },
      { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「それだけ？」' },
      { speaker: 'system', text: '宮瀬「それだけ」' }
    ],
    gift: 'bomb_flam'
  },
  {
    intro: '✦ 帰ろうとしている宮瀬に遭遇した',
    lines: [
      { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「もう探索は終わり？」' },
      { speaker: 'system', text: '宮瀬「欲しいものは手に入ったからな」' },
      { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「よろしければ、こちらもご一緒に……」' },
      { speaker: 'system', text: '宮瀬「先に帰ってる」' }
    ],
    gift: 'mat_herb'
  },
  {
    intro: '✦ 何かを食べている宮瀬に遭遇した',
    lines: [
      { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「宮瀬さん、こんなところで食事ですか？」' },
      { speaker: 'system', text: '宮瀬「腹が減ったからな」' },
      { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「ずいぶん自由だねえ」' },
      { speaker: 'system', text: '宮瀬「お前らも食うか？」' }
    ],
    gift: 'heal_salve'
  },
  {
    intro: '✦ 魔物の痕跡を眺めている宮瀬に遭遇した',
    lines: [
      { speaker: 'nibe',   text: '<span class="name-nibe">仁部</span>「何か気になるものでも？」' },
      { speaker: 'system', text: '宮瀬「いや。痕跡だけだな。これやる」' },
      { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「ありがとうございます」' }
    ],
    gift: 'bomb_flam'
  },
  {
    intro: '✦ 寝ている宮瀬に遭遇した',
    lines: [
      { speaker: 'system', text: '宮瀬「……<span class="name-nibe">仁部</span>に<span class="name-hotaru">蛍</span>か……？ 俺は寝てるだけだから気にすんな」' },
      { speaker: 'hotaru', text: '<span class="name-hotaru">蛍</span>「宮瀬さん！？ どうしてこんな深層で寝……、ともかく手当します！」' },
      { speaker: 'system', text: '宮瀬「寝てるだけだって。これでも使っとけ」' }
    ],
    gift: 'bomb_flam'
  }
];

const KUZU_IDLE_LINES = [
  '✦ くずぼし「暇ですねえ……」',
  '✦ くずぼし「ひとりお茶会しましょうか」',
  '✦ くずぼし「おふたりとも無事でしょうか」',
  '✦ くずぼし「ふあぁ、眠いなあ」',
  '✦ くずぼし「調合でもしてますか」'
];

const DEFAULT_SAVE = {
  day: 1,
  bestFloor: 1,
  lanternLv: 1,
  kuzuPoint: 0,
  clearCount: 0,
  warehouse: { mat_dust: 0, mat_herb: 0, heal_salve: 1, bomb_flam: 1 },
  miyaseMetCount: 0
};
