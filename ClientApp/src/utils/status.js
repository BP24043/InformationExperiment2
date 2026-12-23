/*
能力値の表示用（名前・ランク・バーの長さ）．
キー名はアプリケーションサーバの Professor クラス（hp, attack, defense, speed, accuracy, criticalRate）に合わせている．
 */
export const STATUS_DEFS = [
  { key: "hp", name: "体力", step: 12, low: 300 },
  { key: "attack", name: "攻撃力", step: 4, low: 48 },
  { key: "defense", name: "防御力", step: 4, low: 48 },
  { key: "speed", name: "素早さ", step: 4, low: 48 },
  { key: "accuracy", name: "命中率", step: 1, low: 80, unit: "%", cap: 100 },
  { key: "criticalRate", name: "クリティカル率", step: 1, low: 5, unit: "%", cap: 100 },
].map((def) => ({ ...def, high: Math.min(def.cap ?? Infinity, def.low + def.step * 30) }));

export const STATUS_KEYS = STATUS_DEFS.map((def) => def.key);

const RANK_LABELS = ["G", "F", "E", "D", "C", "B", "A", "S"];

const defOf = (key) => STATUS_DEFS.find((def) => def.key === key);

/* 能力値をバーの割合（0〜1）にする */
export function ratioOf(key, value) {
  const def = defOf(key);
  return Math.max(0, Math.min(1, (value - def.low) / (def.high - def.low)));
}

/* ランクの番号（0=G 〜 7=S） */
export function rankIndexOf(key, value) {
  return Math.min(7, Math.floor(ratioOf(key, value) * 8));
}

export function rankLabel(index) {
  return RANK_LABELS[index];
}

/* 総合ランクの番号 */
export function overallRankIndex(status) {
  const average = STATUS_KEYS.reduce((sum, key) => sum + ratioOf(key, status[key]), 0) / STATUS_KEYS.length;
  return Math.min(7, Math.floor(Math.min(1, average * 1.25) * 8));
}

/* 表示用の文字（例：86%） */
export function formatStatus(key, value) {
  return `${Math.round(value)}${defOf(key).unit ?? ""}`;
}

/* 1ポイントで上がる量 */
export function stepOf(key) {
  return defOf(key).step;
}

/* 上限に達しているか */
export function isCapped(key, value) {
  const def = defOf(key);
  return def.cap !== undefined && value >= def.cap;
}

/* 上限を超えないようにした値 */
function cappedValue(key, value) {
  const def = defOf(key);
  return def.cap !== undefined ? Math.min(def.cap, value) : value;
}

/* points 分上げた後の能力値（上限を超えない） */
export function raisedValue(key, value, points) {
  return cappedValue(key, value + stepOf(key) * points);
}

/* 割り振りを反映した能力値 */
export function applyAllocation(status, allocation) {
  return Object.fromEntries(STATUS_KEYS.map((key) => [key, raisedValue(key, status[key], allocation[key] ?? 0)]));
}

/* イベントの効果（上がる量そのもの）を反映した能力値 */
export function addStatus(status, up) {
  return Object.fromEntries(STATUS_KEYS.map((key) => [key, cappedValue(key, status[key] + (up[key] ?? 0))]));
}

/* ポイントを上限に達していない能力値へランダムに振り分ける（クイズ不正解のとき）．全部上限なら余りは振らない */
export function randomAllocation(points, status) {
  const allocation = Object.fromEntries(STATUS_KEYS.map((key) => [key, 0]));
  for (let i = 0; i < points; i++) {
    const candidates = STATUS_KEYS.filter((key) => !isCapped(key, status[key] + stepOf(key) * allocation[key]));
    if (candidates.length === 0) {
      break;
    }
    allocation[candidates[Math.floor(Math.random() * candidates.length)]] += 1;
  }
  return allocation;
}

/* バーの幅（%）。小さすぎて見えなくならないよう最低4% */
export function barWidth(key, value) {
  return `${Math.max(4, ratioOf(key, value) * 100)}%`;
}
