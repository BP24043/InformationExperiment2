/*
技の表示用データ（技選択画面・対戦画面などで使う）．
画面確認用の一覧．本番はサーバ（DBの skills テーブル）から受け取った一覧に置き換える．
 */
export const SKILL_TYPE_LABELS = {
  attack: "攻撃",
  heal: "回復",
  buff: "強化",
  debuff: "弱体",
  special: "特殊",
};

export const MAX_SKILLS = 3;

export const SKILLS = [
  { skillId: "realtime", name: "リアルタイムつうしん", type: "attack", power: 55, hits: 2, accuracy: 95, maxUses: 8, description: "2回連続で攻撃する。", exclusiveFor: "yamazaki" },
  { skillId: "cipher", name: "あんごうかぼうへき", type: "buff", maxUses: 3, description: "3ターン防御力1.8倍＋体力10%回復。", exclusiveFor: "miyoshi" },
  { skillId: "lecture", name: "つうじょうこうぎ", type: "attack", power: 100, accuracy: 100, maxUses: 15, description: "安定した威力で攻撃する。" },
  { skillId: "popquiz", name: "ぬきうちテスト", type: "attack", power: 75, accuracy: 100, maxUses: 10, description: "威力は低いがクリティカル率+35%。" },
  { skillId: "assignment", name: "おにのかだい", type: "attack", power: 150, accuracy: 75, maxUses: 8, description: "高威力だが外れやすい。" },
  { skillId: "review", name: "ろんぶんさどく", type: "attack", power: 90, accuracy: 95, maxUses: 10, description: "相手の防御力を35%無視して攻撃する。" },
  { skillId: "hayaoshi", name: "はやおしクイズ", type: "attack", power: 70, accuracy: 100, maxUses: 10, description: "素早さに関係なく必ず先に攻撃する。" },
  { skillId: "drain", name: "たんいドレイン", type: "attack", power: 65, accuracy: 95, maxUses: 5, description: "与えたダメージの30%だけ体力を回復する。" },
  { skillId: "manpuku", name: "まんぷくチャージ", type: "heal", maxUses: 2, description: "最大体力の25%を回復する。" },
  { skillId: "grant", name: "かけんひかくとく", type: "buff", maxUses: 3, description: "3ターンの間、攻撃力1.6倍。" },
  { skillId: "kintore", name: "きんトレのせいか", type: "buff", maxUses: 3, description: "3ターンの間、防御力1.7倍。" },
  { skillId: "meeting", name: "きょうじゅかい", type: "debuff", accuracy: 90, maxUses: 3, description: "3ターンの間、相手の防御力0.5倍。" },
];

export function findSkill(skillId) {
  return SKILLS.find((skill) => skill.skillId === skillId);
}

/* その教授が選べる技（専用技＋共通の技） */
export function skillsFor(typeId) {
  return SKILLS.filter((skill) => !skill.exclusiveFor || skill.exclusiveFor === typeId);
}

/* 「威力 55×2／命中 95／回数 8」のような説明文 */
export function skillSpec(skill) {
  return [
    skill.power ? `威力 ${skill.power}${skill.hits ? `×${skill.hits}` : ""}` : "",
    skill.accuracy ? `命中 ${skill.accuracy}` : "",
    `回数 ${skill.maxUses}`,
  ].filter(Boolean).join("／");
}
