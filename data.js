// data.js - マスターデータ（9列×7行マップ・アイテム・レシピ・モンスター・ストーリー）

const MAP_COLS = 9;
const MAP_ROWS = 7;

// マップ座標データ (x: 0〜8, y: 0〜6)
const MAP_DATA = {
  "0,3": { id: "atelier", name: "アトリエ", type: "atelier", icon: "🏠", desc: "あなたの錬金術工房。調合・休養・街の依頼確認ができる。", enemies: [], items: [] },
  "1,3": { id: "gate", name: "街の南門", type: "field", icon: "🚪", desc: "冒険の出発点。穏やかな風が吹く草原への入り口。", enemies: ["slime"], items: ["herb", "water"], difficulty: 1 },
  "1,2": { id: "meadow_n", name: "薬草の群生地", type: "field", icon: "🌿", desc: "良質な薬草がたくさん生えている日当たりの良い丘。", enemies: ["slime", "rabbit"], items: ["herb", "berry", "mana_leaf"], difficulty: 1 },
  "1,4": { id: "brook", name: "せせらぎの小川", type: "field", icon: "💧", desc: "澄んだ水が流れる小川。鉱石や綺麗な水が手に入る。", enemies: ["slime", "frog"], items: ["water", "ore_copper", "sand"], difficulty: 1 },
  "2,3": { id: "crossroad", name: "旅人の十字路", type: "field", icon: "🪧", desc: "森・鉱山・湖方面へと分岐する古い道標が立つ場所。", enemies: ["rabbit", "goblin"], items: ["herb", "wood", "stone"], difficulty: 1 },
  "2,1": { id: "forest_ent", name: "緑の森・入り口", type: "field", icon: "🌲", desc: "木々が生い茂る静かな森。木材やキノコが豊富。", enemies: ["goblin", "wolf"], items: ["wood", "mushroom", "mana_leaf"], difficulty: 2 },
  "2,5": { id: "quarry", name: "赤土の採石場", type: "field", icon: "⛏️", desc: "むき出しの岩肌が続く採石場跡。金属鉱石が眠る。", enemies: ["golem_mini", "bat"], items: ["ore_copper", "ore_iron", "stone"], difficulty: 2 },
  "3,2": { id: "forest_deep", name: "迷いの深緑", type: "field", icon: "🌳", desc: "光が差し込みにくい深い森。珍しい魔力素材がある。", enemies: ["wolf", "treant"], items: ["mana_leaf", "honey", "wood_elder"], difficulty: 3 },
  "3,3": { id: "ruins_old", name: "忘れられた神殿跡", type: "field", icon: "🏛️", desc: "古代の錬金術師が残したとされる石造りの遺跡。", enemies: ["golem_mini", "ghost"], items: ["crystal_shard", "ore_iron", "ancient_dust"], difficulty: 3 },
  "3,4": { id: "lake", name: "鏡の湖畔", type: "field", icon: "🏞️", desc: "星明かりを映す神秘的な湖。純度の高い魔力水が湧く。", enemies: ["frog", "spirit_water"], items: ["water_pure", "crystal_shard", "pearl"], difficulty: 3 },
  "4,1": { id: "spider_nest", name: "大蜘蛛の巣穴", type: "field", icon: "🕸️", desc: "白い糸が張り巡らされた森の奥地。強靭な糸が採れる。", enemies: ["spider", "wolf"], items: ["silk", "venom", "mushroom"], difficulty: 3 },
  "4,3": { id: "bridge", name: "古びた石橋", type: "field", icon: "🌉", desc: "深い渓谷にかかる石橋。ここから先は危険な魔物が多い。", enemies: ["goblin_chief", "gargoyle"], items: ["ore_iron", "stone", "ancient_dust"], difficulty: 4 },
  "4,5": { id: "lava_cave", name: "灼熱の溶岩洞", type: "field", icon: "🔥", desc: "マグマの熱気が立ち込める洞窟。炎の鉱石が採掘できる。", enemies: ["salamander", "bat"], items: ["ore_mythril", "fire_stone", "sulfur"], difficulty: 4 },
  "5,2": { id: "wind_cliff", name: "風の吹く断崖", type: "field", icon: "🌪️", desc: "強い上昇気流が渦巻く崖。鳥の羽根や風晶石が落ちている。", enemies: ["harpy", "gargoyle"], items: ["feather", "wind_stone", "crystal_shard"], difficulty: 4 },
  "5,3": { id: "tower_base", name: "賢者の塔・麓", type: "field", icon: "🗼", desc: "天を突く古の塔の入り口。強力な守護者が徘徊している。", enemies: ["gargoyle", "knight_armor"], items: ["ore_mythril", "ancient_dust", "mana_crystal"], difficulty: 5 },
  "5,4": { id: "crystal_cavern", name: "蒼き水晶洞窟", type: "field", icon: "💎", desc: "壁一面に魔力水晶が輝く幻想的な洞窟。", enemies: ["spirit_water", "golem_crystal"], items: ["mana_crystal", "water_pure", "ore_mythril"], difficulty: 5 },
  "6,1": { id: "elf_sanctuary", name: "精霊の泉", type: "field", icon: "✨", desc: "清らかな精霊が宿る秘境。最高級の植物素材が育つ。", enemies: ["treant", "unicorn_shadow"], items: ["world_leaf", "honey", "water_pure"], difficulty: 5 },
  "6,3": { id: "sky_stairs", name: "星屑の回廊", type: "field", icon: "🌌", desc: "宙に浮く石畳が続く神秘の道。魔王城への関門。", enemies: ["knight_armor", "chimera"], items: ["star_sand", "mana_crystal", "ancient_dust"], difficulty: 6 },
  "6,5": { id: "dragon_valley", name: "竜の眠る渓谷", type: "field", icon: "🐉", desc: "巨大な竜の骨が横たわる荒野。希少な竜素材が見つかる。", enemies: ["wyvern", "salamander"], items: ["dragon_scale", "fire_stone", "ore_mythril"], difficulty: 6 },
  "7,2": { id: "abyss_gate", name: "深淵の門前", type: "field", icon: "⛩️", desc: "禍々しい魔力が渦巻く最終防衛ライン。", enemies: ["chimera", "demon_guard"], items: ["dark_matter", "star_sand", "dragon_scale"], difficulty: 7 },
  "7,3": { id: "chaos_altar", name: "混沌の祭壇", type: "field", icon: "🔮", desc: "古の魔王の封印が弱まりつつある禁断の祭壇。", enemies: ["demon_guard", "archmage"], items: ["dark_matter", "mana_crystal", "world_leaf"], difficulty: 7 },
  "7,4": { id: "meteor_crater", name: "星落ちのクレーター", type: "field", icon: "☄️", desc: "隕石が落下した跡地。未知の宇宙金属が眠る。", enemies: ["golem_crystal", "wyvern"], items: ["meteor_ore", "star_sand", "fire_stone"], difficulty: 7 },
  "8,3": { id: "demon_castle", name: "終焉の魔王城", type: "boss", icon: "👑", desc: "すべての元凶である『災厄の魔王』が待ち受ける玉座の間。", enemies: ["demon_lord"], items: ["philosopher_stone"], difficulty: 8 }
};

// アイテムデータ（素材・消費・装備）
const ITEMS = {
  // 採取素材
  herb: { id: "herb", name: "薬草", category: "material", icon: "🌿", price: 10, desc: "どこにでも生えている基本の薬草。" },
  water: { id: "water", name: "きれいな水", category: "material", icon: "💧", price: 8, desc: "小川で汲んだ澄んだ水。" },
  berry: { id: "berry", name: "甘い木の実", category: "material", icon: "🍒", price: 12, desc: "食べると少し元気になる木の実。" },
  mana_leaf: { id: "mana_leaf", name: "魔力草", category: "material", icon: "🍀", price: 25, desc: "微かな魔力を帯びた緑の葉。" },
  ore_copper: { id: "ore_copper", name: "銅鉱石", category: "material", icon: "🪨", price: 20, desc: "加工しやすい赤みがかった鉱石。" },
  sand: { id: "sand", name: "珪砂", category: "material", icon: "⏳", price: 10, desc: "ガラスや錬金触媒に使われる細かい砂。" },
  wood: { id: "wood", name: "丈夫な木材", category: "material", icon: "🪵", price: 18, desc: "武器の柄や道具に使える良質な木。" },
  stone: { id: "stone", name: "硬い石材", category: "material", icon: "🪨", price: 12, desc: "投擲や建材に使える石。" },
  mushroom: { id: "mushroom", name: "光りゴケ茸", category: "material", icon: "🍄", price: 22, desc: "暗闇で淡く光る不思議なキノコ。" },
  ore_iron: { id: "ore_iron", name: "鉄鉱石", category: "material", icon: "⛓️", price: 45, desc: "武具の材料に欠かせない重厚な鉱石。" },
  honey: { id: "honey", name: "黄金ハチミツ", category: "material", icon: "🍯", price: 50, desc: "栄養満点で回復薬の質を高める蜜。" },
  wood_elder: { id: "wood_elder", name: "古樹の枝", category: "material", icon: "🌳", price: 65, desc: "長い年月を経た魔力を宿す枝。" },
  crystal_shard: { id: "crystal_shard", name: "魔晶石の欠片", category: "material", icon: "💎", price: 70, desc: "魔力が結晶化した美しい欠片。" },
  ancient_dust: { id: "ancient_dust", name: "古代の銀灰", category: "material", icon: "🌫️", price: 80, desc: "遺跡に積もった神秘的な灰。" },
  water_pure: { id: "water_pure", name: "精霊の湧水", category: "material", icon: "💦", price: 85, desc: "高い魔力親和性を持つ純水。" },
  pearl: { id: "pearl", name: "湖底の真珠", category: "material", icon: "⚪", price: 120, desc: "魔力を安定させる美しい真珠。" },
  silk: { id: "silk", name: "鋼糸", category: "material", icon: "🕸️", price: 60, desc: "鋼のように丈夫な魔物の糸。" },
  venom: { id: "venom", name: "猛毒液", category: "material", icon: "🧪", price: 55, desc: "爆弾や状態異常薬の原料になる毒。" },
  ore_mythril: { id: "ore_mythril", name: "ミスリル銀鉱", category: "material", icon: "🥈", price: 180, desc: "軽く強靭で魔力をよく通す希少金属。" },
  fire_stone: { id: "fire_stone", name: "紅蓮石", category: "material", icon: "🔥", price: 140, desc: "触れると熱い炎の魔石。" },
  sulfur: { id: "sulfur", name: "自然硫黄", category: "material", icon: "🟡", price: 40, desc: "火薬や爆弾調合に不可欠な鉱物。" },
  feather: { id: "feather", name: "疾風の羽根", category: "material", icon: "🪶", price: 95, desc: "風を纏う軽やかな大鳥の羽。" },
  wind_stone: { id: "wind_stone", name: "翠風石", category: "material", icon: "🍃", price: 140, desc: "風の魔力が込められた緑の宝石。" },
  mana_crystal: { id: "mana_crystal", name: "高純度魔水晶", category: "material", icon: "💠", price: 260, desc: "膨大な魔力を秘めた透明な水晶。" },
  world_leaf: { id: "world_leaf", name: "世界樹の若葉", category: "material", icon: "🌱", price: 320, desc: "生命力に満ち溢れた伝説の葉。" },
  star_sand: { id: "star_sand", name: "星屑の砂", category: "material", icon: "✨", price: 350, desc: "夜空の輝きを閉じ込めた神秘の砂。" },
  dragon_scale: { id: "dragon_scale", name: "火竜の逆鱗", category: "material", icon: "🐉", price: 450, desc: "あらゆる攻撃を弾く伝説の竜鱗。" },
  dark_matter: { id: "dark_matter", name: "深淵の核", category: "material", icon: "🌑", price: 500, desc: "闇の魔力が凝縮された危険な物質。" },
  meteor_ore: { id: "meteor_ore", name: "星鉄鉱", category: "material", icon: "☄️", price: 480, desc: "宇宙から飛来した未知の超硬金属。" },
  philosopher_stone: { id: "philosopher_stone", name: "賢者の石", category: "material", icon: "🔴", price: 2000, desc: "錬金術の究極到達点とされる赤い霊石。" },

  // 調合アイテム（回復・攻撃）
  potion_heal: { id: "potion_heal", name: "ヒーリングポーション", category: "heal", icon: "🧪", price: 50, healHp: 45, desc: "味方単体のHPを45回復する基本の回復薬。" },
  potion_high: { id: "potion_high", name: "ハイポーション", category: "heal", icon: "⚗️", price: 160, healHp: 130, desc: "味方単体のHPを130回復する上質な薬。" },
  elixir: { id: "elixir", name: "エリクサー", category: "heal", icon: "🍷", price: 600, healHp: 999, healMp: 999, desc: "味方単体のHPとMPを完全回復する秘薬。" },
  potion_mp: { id: "potion_mp", name: "マナポーション", category: "heal", icon: "💧", price: 80, healMp: 30, desc: "味方単体のMPを30回復する青い薬。" },
  bomb_fire: { id: "bomb_fire", name: "フラム（火炎爆弾）", category: "attack", icon: "💣", price: 90, damage: 55, desc: "敵全体に炎属性の55ダメージを与える錬金爆弾。" },
  bomb_mega: { id: "bomb_mega", name: "メテオボム", category: "attack", icon: "💥", price: 420, damage: 180, desc: "敵全体に星の業火で180ダメージを与える究極爆弾。" },

  // 調合装備（武器・防具・装飾）
  sword_bronze: { id: "sword_bronze", name: "錬金ブロンズソード", category: "equip", slot: "weapon", icon: "🗡️", price: 120, atk: 8, desc: "錬金術で硬度を高めた銅の剣。(攻撃+8)" },
  sword_iron: { id: "sword_iron", name: "鋼鉄の騎士剣", category: "equip", slot: "weapon", icon: "⚔️", price: 280, atk: 18, desc: "不純物を取り除いた鋭い鋼の剣。(攻撃+18)" },
  staff_elder: { id: "staff_elder", name: "古樹の魔導杖", category: "equip", slot: "weapon", icon: "🪄", price: 260, atk: 14, matk: 20, desc: "魔力増幅に優れた古木の杖。(攻撃+14 / 魔力+20)" },
  sword_mythril: { id: "sword_mythril", name: "ミスリルセイバー", category: "equip", slot: "weapon", icon: "⚔️", price: 650, atk: 34, spd: 5, desc: "羽のように軽く鋭い銀の魔剣。(攻撃+34 / 速度+5)" },
  sword_star: { id: "sword_star", name: "星天の聖剣", category: "equip", slot: "weapon", icon: "🌟", price: 1500, atk: 58, matk: 30, desc: "星鉄と賢者の石で鍛えた伝説の剣。(攻撃+58 / 魔力+30)" },

  armor_leather: { id: "armor_leather", name: "強化レザーベスト", category: "equip", slot: "armor", icon: "🦺", price: 110, def: 7, desc: "薬品で鞣した丈夫な革防具。(防御+7)" },
  armor_silk: { id: "armor_silk", name: "鋼糸のローブ", category: "equip", slot: "armor", icon: "👘", price: 250, def: 14, matk: 10, desc: "鋼糸で織られた軽くて頑丈なローブ。(防御+14 / 魔力+10)" },
  armor_mythril: { id: "armor_mythril", name: "ミスリルメイル", category: "equip", slot: "armor", icon: "🛡️", price: 620, def: 28, desc: "高い耐魔力と防御力を誇る銀鎧。(防御+28)" },
  armor_dragon: { id: "armor_dragon", name: "竜鱗の聖鎧", category: "equip", slot: "armor", icon: "🐉", price: 1400, def: 48, hp: 60, desc: "火竜の逆鱗を編み込んだ最強の鎧。(防御+48 / 最大HP+60)" },

  ring_mana: { id: "ring_mana", name: "魔晶の指輪", category: "equip", slot: "accessory", icon: "💍", price: 200, mp: 20, matk: 8, desc: "魔力の巡りを良くする指輪。(最大MP+20 / 魔力+8)" },
  boots_wind: { id: "boots_wind", name: "疾風のブーツ", category: "equip", slot: "accessory", icon: "👢", price: 240, spd: 12, desc: "風を纏い素早く動ける靴。(速度+12)" }
};

// 調合レシピデータ
const RECIPES = [
  { id: "rec_heal", result: "potion_heal", count: 2, levelReq: 1, ingredients: { herb: 2, water: 1 } },
  { id: "rec_mp", result: "potion_mp", count: 2, levelReq: 1, ingredients: { mana_leaf: 2, water: 1 } },
  { id: "rec_bomb", result: "bomb_fire", count: 2, levelReq: 1, ingredients: { fire_stone: 1, sulfur: 1, sand: 1 }, altIngredients: { ore_copper: 2, berry: 2 } },
  { id: "rec_sword_bronze", result: "sword_bronze", count: 1, levelReq: 1, ingredients: { ore_copper: 2, wood: 1 } },
  { id: "rec_armor_leather", result: "armor_leather", count: 1, levelReq: 1, ingredients: { herb: 2, stone: 1, silk: 1 } },
  { id: "rec_high_heal", result: "potion_high", count: 2, levelReq: 2, ingredients: { herb: 2, honey: 1, water_pure: 1 } },
  { id: "rec_sword_iron", result: "sword_iron", count: 1, levelReq: 2, ingredients: { ore_iron: 2, wood: 1, ancient_dust: 1 } },
  { id: "rec_staff_elder", result: "staff_elder", count: 1, levelReq: 2, ingredients: { wood_elder: 1, crystal_shard: 2 } },
  { id: "rec_armor_silk", result: "armor_silk", count: 1, levelReq: 2, ingredients: { silk: 2, mana_leaf: 2 } },
  { id: "rec_ring_mana", result: "ring_mana", count: 1, levelReq: 2, ingredients: { crystal_shard: 2, ore_copper: 1 } },
  { id: "rec_boots_wind", result: "boots_wind", count: 1, levelReq: 3, ingredients: { feather: 2, silk: 1, wind_stone: 1 } },
  { id: "rec_sword_mythril", result: "sword_mythril", count: 1, levelReq: 3, ingredients: { ore_mythril: 2, crystal_shard: 1 } },
  { id: "rec_armor_mythril", result: "armor_mythril", count: 1, levelReq: 3, ingredients: { ore_mythril: 2, silk: 2 } },
  { id: "rec_elixir", result: "elixir", count: 1, levelReq: 4, ingredients: { world_leaf: 1, water_pure: 2, honey: 1 } },
  { id: "rec_bomb_mega", result: "bomb_mega", count: 2, levelReq: 4, ingredients: { fire_stone: 2, star_sand: 1, sulfur: 2 } },
  { id: "rec_armor_dragon", result: "armor_dragon", count: 1, levelReq: 5, ingredients: { dragon_scale: 2, ore_mythril: 2, mana_crystal: 1 } },
  { id: "rec_sword_star", result: "sword_star", count: 1, levelReq: 5, ingredients: { meteor_ore: 2, star_sand: 2, dragon_scale: 1 } }
];

// モンスターデータ
const MONSTERS = {
  slime: { id: "slime", name: "ぷにぷにスライム", icon: "💧", hp: 28, atk: 8, def: 2, spd: 6, exp: 12, gold: 15, drops: ["water", "herb"] },
  rabbit: { id: "rabbit", name: "ツノウサギ", icon: "🐇", hp: 34, atk: 11, def: 3, spd: 12, exp: 16, gold: 20, drops: ["berry", "herb"] },
  frog: { id: "frog", name: "沼ガエル", icon: "🐸", hp: 40, atk: 12, def: 4, spd: 8, exp: 18, gold: 22, drops: ["water", "sand"] },
  goblin: { id: "goblin", name: "森ゴブリン", icon: "👺", hp: 52, atk: 16, def: 6, spd: 10, exp: 26, gold: 35, drops: ["wood", "ore_copper"] },
  wolf: { id: "wolf", name: "シルバーウルフ", icon: "🐺", hp: 65, atk: 21, def: 7, spd: 16, exp: 34, gold: 45, drops: ["silk", "stone"] },
  bat: { id: "bat", name: "洞窟コウモリ", icon: "🦇", hp: 48, atk: 18, def: 5, spd: 18, exp: 28, gold: 38, drops: ["sulfur", "ore_copper"] },
  golem_mini: { id: "golem_mini", name: "ロックゴーレム", icon: "🗿", hp: 90, atk: 24, def: 16, spd: 5, exp: 48, gold: 65, drops: ["ore_iron", "stone"] },
  treant: { id: "treant", name: "エルダー・トレント", icon: "🌳", hp: 110, atk: 26, def: 14, spd: 7, exp: 60, gold: 80, drops: ["wood_elder", "mana_leaf"] },
  ghost: { id: "ghost", name: "遺跡の亡霊", icon: "👻", hp: 75, atk: 28, def: 10, spd: 14, exp: 55, gold: 75, drops: ["ancient_dust", "crystal_shard"] },
  spirit_water: { id: "spirit_water", name: "アクアエレメンタル", icon: "🌊", hp: 95, atk: 30, def: 12, spd: 15, exp: 68, gold: 90, drops: ["water_pure", "pearl"] },
  spider: { id: "spider", name: "アラクネ", icon: "🕷️", hp: 88, atk: 29, def: 11, spd: 17, exp: 64, gold: 85, drops: ["silk", "venom"] },
  goblin_chief: { id: "goblin_chief", name: "ゴブリンロード", icon: "👹", hp: 135, atk: 36, def: 18, spd: 13, exp: 95, gold: 130, drops: ["ore_iron", "ancient_dust"] },
  gargoyle: { id: "gargoyle", name: "ストーンガーゴイル", icon: "🦇", hp: 145, atk: 38, def: 22, spd: 16, exp: 110, gold: 150, drops: ["wind_stone", "crystal_shard"] },
  salamander: { id: "salamander", name: "サラマンダー", icon: "🦎", hp: 160, atk: 44, def: 20, spd: 18, exp: 130, gold: 180, drops: ["fire_stone", "sulfur"] },
  harpy: { id: "harpy", name: "ストームハーピー", icon: "🦅", hp: 130, atk: 40, def: 16, spd: 26, exp: 120, gold: 165, drops: ["feather", "wind_stone"] },
  knight_armor: { id: "knight_armor", name: "呪われたリビングアーマー", icon: "🛡️", hp: 190, atk: 48, def: 30, spd: 12, exp: 160, gold: 220, drops: ["ore_mythril", "ancient_dust"] },
  golem_crystal: { id: "golem_crystal", name: "クリスタルゴーレム", icon: "💎", hp: 220, atk: 52, def: 34, spd: 10, exp: 190, gold: 260, drops: ["mana_crystal", "ore_mythril"] },
  unicorn_shadow: { id: "unicorn_shadow", name: "ダークユニコーン", icon: "🦄", hp: 185, atk: 54, def: 24, spd: 28, exp: 185, gold: 250, drops: ["world_leaf", "water_pure"] },
  chimera: { id: "chimera", name: "キマイラ", icon: "🦁", hp: 260, atk: 62, def: 28, spd: 24, exp: 240, gold: 320, drops: ["star_sand", "dragon_scale"] },
  wyvern: { id: "wyvern", name: "レッドワイバーン", icon: "🐲", hp: 280, atk: 66, def: 32, spd: 25, exp: 260, gold: 350, drops: ["dragon_scale", "fire_stone"] },
  demon_guard: { id: "demon_guard", name: "アビスナイト", icon: "😈", hp: 310, atk: 72, def: 36, spd: 22, exp: 300, gold: 400, drops: ["dark_matter", "meteor_ore"] },
  archmage: { id: "archmage", name: "闇の大魔導師", icon: "🧙", hp: 250, atk: 78, def: 26, spd: 26, exp: 290, gold: 390, drops: ["mana_crystal", "dark_matter"] },
  demon_lord: { id: "demon_lord", name: "災厄の魔王ゾルダ", icon: "👑", hp: 650, atk: 88, def: 42, spd: 28, exp: 1000, gold: 2000, drops: ["philosopher_stone"], isBoss: true }
};

// 初期パーティメンバー
const INITIAL_PARTY = [
  {
    id: "lyra",
    name: "ライラ",
    role: "見習い錬金術師",
    icon: "🧪",
    level: 1,
    exp: 0,
    nextExp: 30,
    baseHp: 55,
    baseMp: 30,
    hp: 55,
    mp: 30,
    baseAtk: 10,
    baseDef: 7,
    baseMatk: 14,
    baseSpd: 11,
    equip: { weapon: null, armor: null, accessory: null },
    skill: { name: "エーテルブラスト", mpCost: 8, desc: "魔力を弾けさせ敵全体に魔法ダメージを与える。" }
  },
  {
    id: "garrick",
    name: "ガリック",
    role: "護衛の剣士",
    icon: "⚔️",
    level: 1,
    exp: 0,
    nextExp: 30,
    baseHp: 75,
    baseMp: 15,
    hp: 75,
    mp: 15,
    baseAtk: 15,
    baseDef: 11,
    baseMatk: 5,
    baseSpd: 9,
    equip: { weapon: null, armor: null, accessory: null },
    skill: { name: "渾身斬り", mpCost: 6, desc: "敵単体に防御を貫く強力な一撃を放つ。" }
  },
  {
    id: "mina",
    name: "ミナ",
    role: "森の弓使い",
    icon: "🏹",
    level: 1,
    exp: 0,
    nextExp: 30,
    baseHp: 60,
    baseMp: 22,
    hp: 60,
    mp: 22,
    baseAtk: 13,
    baseDef: 8,
    baseMatk: 9,
    baseSpd: 15,
    equip: { weapon: null, armor: null, accessory: null },
    skill: { name: "癒やしの風", mpCost: 7, desc: "味方全体のHPを小回復する。" }
  }
];

// 街の依頼（クエスト）
const QUESTS = [
  { id: "q1", title: "薬草の納品", desc: "怪我人のために『薬草』を3個届けよう。", reqItem: "herb", reqCount: 3, rewardGold: 80, rewardExp: 25 },
  { id: "q2", title: "初めての調合薬", desc: "『ヒーリングポーション』を2個調合して納品しよう。", reqItem: "potion_heal", reqCount: 2, rewardGold: 150, rewardExp: 45 },
  { id: "q3", title: "鍛冶屋への鉱石支援", desc: "『鉄鉱石』を3個集めて納品しよう。", reqItem: "ore_iron", reqCount: 3, rewardGold: 260, rewardExp: 80 },
  { id: "q4", title: "神秘の湖水調査", desc: "『精霊の湧水』を2個納品しよう。", reqItem: "water_pure", reqCount: 2, rewardGold: 380, rewardExp: 120 },
  { id: "q5", title: "竜の鱗の証明", desc: "『火竜の逆鱗』を1個納品しよう。", reqItem: "dragon_scale", reqCount: 1, rewardGold: 900, rewardExp: 300 }
];
