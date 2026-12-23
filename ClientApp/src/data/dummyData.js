/*
画面確認用のダミーデータ．サーバとつないだら、受け取ったデータに置き換える．
 */
export const DUMMY_USER = {
  userId: "yuuki",
  rate: 1532,
  wins: 4,
  losses: 2,
  draws: 1,
  currentStreak: 2,
  maxStreak: 3,
};

export const DUMMY_TRAINED_PROFESSORS = [
  {
    professorId: 1,
    typeId: "yamazaki",
    name: "ヤマザキ",
    status: { hp: 430, attack: 72, defense: 56, speed: 86, accuracy: 95, criticalRate: 12 },
    skillIds: ["realtime", "lecture", "popquiz"],
    record: { wins: 3, losses: 1, draws: 0 },
  },
  {
    professorId: 2,
    typeId: "miyoshi",
    name: "ミヨシ",
    status: { hp: 520, attack: 60, defense: 88, speed: 50, accuracy: 86, criticalRate: 7 },
    skillIds: ["cipher", "lecture", "manpuku"],
    record: { wins: 1, losses: 1, draws: 1 },
  },
];

export const DUMMY_TRAINING = {
  typeId: "yamazaki",
  week: 1,
  totalWeeks: 14,
  status: { hp: 320, attack: 52, defense: 48, speed: 58, accuracy: 86, criticalRate: 6 },
  skillIds: ["realtime", "lecture", "popquiz"],
};

/*
イベントごとの強化ポイント（eventId がキー）．どの選択肢を選んでも同じ．
Db では event_choices.gained_points に、同じイベントの選択肢すべて同じ値を入れる．
 */
const EVENT_POINTS = { 1: 3, 2: 4, 3: 4 };

/* eventId は Db の events（seed.sql の INSERT 順）に合わせている */
export const DUMMY_EVENTS = [
  { eventId: 1, letter: "A", name: ["学食で", "ご飯"], hint: `メニューで能力UP／強化${EVENT_POINTS[1]}Pt`, color: "#f08a24", icon: "cafeteria" },
  { eventId: 2, letter: "B", name: ["ジムで", "運動"], hint: `運動で能力UP／強化${EVENT_POINTS[2]}Pt`, color: "#e8336f", icon: "gym" },
  { eventId: 3, letter: "C", name: ["研究室で", "ゼミ"], hint: `行動で能力UP／強化${EVENT_POINTS[3]}Pt`, color: "#7a4fd0", icon: "lab" },
];

/*
Db の events / event_choices に対応．up は up_hp などの列（上がる量そのもの．ポイント数ではない）．
points はそのイベントの強化ポイント（EVENT_POINTS）．
各イベントの1つ目の選択肢の能力値の上がり方は seed.sql と同じ値．ほかは画面確認用．
 */
export const DUMMY_EVENT_DETAILS = {
  1: {
    eventId: 1,
    title: "学食でご飯を食べる",
    countLabel: "食べた回数",
    points: EVENT_POINTS[1],
    choices: [
      { choiceId: 1, label: "カレーを食べる", comment: "体力がみなぎった！", up: { hp: 10, defense: 5 } },
      { choiceId: 4, label: "ラーメンを食べる", comment: "早く食べられるので素早さUP！ にんにくでクリティカル率もUP", up: { speed: 5, criticalRate: 2 } },
      { choiceId: 5, label: "ハンバーグ定食を食べる", comment: "ガッツリ肉で攻撃力UP！ よく噛んで集中力（命中率）もUP", up: { attack: 5, accuracy: 2 } },
    ],
  },
  2: {
    eventId: 2,
    title: "ジムで運動する",
    countLabel: "運動した回数",
    points: EVENT_POINTS[2],
    choices: [
      { choiceId: 2, label: "ランニングマシンで軽く体を動かした", comment: "午後の講義に集中できた。", up: { speed: 5, accuracy: 5 } },
      { choiceId: 6, label: "ベンチプレスに挑戦した", comment: "腕がパンパン。攻撃力UP！", up: { attack: 5, hp: 10 } },
      { choiceId: 7, label: "サウナでととのった", comment: "心も体もリフレッシュ！", up: { defense: 5 } },
    ],
  },
  3: {
    eventId: 3,
    title: "研究室でゼミをする",
    countLabel: "参加した回数",
    points: EVENT_POINTS[3],
    choices: [
      { choiceId: 3, label: "学生の発表の矛盾を指摘した", comment: "学生の研究がさらに良くなった！", up: { speed: 5, criticalRate: 5 } },
      { choiceId: 8, label: "最新の論文を紹介した", comment: "知識が深まり、狙いが正確に。", up: { accuracy: 5, attack: 5 } },
      { choiceId: 9, label: "差し入れのお菓子を配った", comment: "研究室が和やかになった。", up: { hp: 10 } },
    ],
  },
};

/* Db の quizzes / quiz_choices に対応（seed_quiz.sql の Q1）．choiceNo は1始まり */
export const DUMMY_QUIZ = {
  quizId: 1,
  question: "DNSにおいて、ホスト名（ドメイン名）からIPアドレスを解決することを何と呼ぶか？",
  choices: [
    { choiceNo: 1, text: "正引き" },
    { choiceNo: 2, text: "逆引き" },
    { choiceNo: 3, text: "フラッディング" },
  ],
  rewardPoints: 10,
};

/*
Db の quiz_answers に対応．ポイントは正解・不正解とも10．
autoAllocation はサーバからは来ず、不正解のときにクライアントが自動で振り分けて付け足す（能力値ごとのポイント数）．正解なら null．
 */
export const DUMMY_QUIZ_RESULT = {
  selectedChoiceNo: 2,
  correctChoiceNo: 1,
  isCorrect: false,
  awardedPoints: 10,
  autoAllocation: { hp: 3, attack: 2, defense: 2, speed: 1, accuracy: 1, criticalRate: 1 },
};

export const DUMMY_OPPONENT = {
  userId: "udp_master",
  rate: 1712,
  currentStreak: 5,
  professor: {
    typeId: "miyoshi",
    name: "ミヨシキング",
    status: { hp: 396, attack: 60, defense: 88, speed: 50, accuracy: 86, criticalRate: 7 },
  },
};

export const DUMMY_BATTLE_RESULT = {
  result: "win",
  myProfessorName: "ヤマザキ",
  opponentProfessorName: "ニセヤマザキ",
  opponentUserId: "udp_master",
  remainingHp: ["212/430（49%）", "0/396（0%）"],
  message: "あなたこそが真の山崎准教授だ！",
  rate: 1532,
  rateChange: 21,
  opponentRate: 1712,
  winChance: 34,
};

export const DUMMY_RANKING = [
  { userId: "udp_master", rate: 1712, wins: 12, losses: 3, draws: 0, maxStreak: 6, currentStreak: 5 },
  { userId: "kenkyu_neko", rate: 1640, wins: 9, losses: 4, draws: 1, maxStreak: 4, currentStreak: 0 },
  { userId: "netprog24", rate: 1555, wins: 6, losses: 6, draws: 0, maxStreak: 3, currentStreak: 1 },
  { userId: "yuuki", rate: 1532, wins: 4, losses: 2, draws: 1, maxStreak: 3, currentStreak: 2 },
  { userId: "tcp_handshake", rate: 1470, wins: 3, losses: 5, draws: 2, maxStreak: 2, currentStreak: 0 },
];

export const winRateText = ({ wins, losses, draws }) => {
  const total = wins + losses + draws;
  return total ? `${((wins / total) * 100).toFixed(1)}%` : "―";
};
