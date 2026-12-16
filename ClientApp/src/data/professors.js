import yamazakiFront from "../assets/yamazaki/敵山崎立ち絵.png";
import yamazakiBack from "../assets/yamazaki/後ろ姿山崎.png";
import yamazakiGood from "../assets/yamazaki/いいね山崎.png";
import yamazakiSmug from "../assets/yamazaki/したり顔山崎.png";
import yamazakiSide from "../assets/yamazaki/左向き山崎.png";
import yamazakiFight from "../assets/yamazaki/戦ってる山崎.png";
import miyoshiFront from "../assets/miyoshi/敵三好立ち絵 .png";
import miyoshiBack from "../assets/miyoshi/後ろ姿三好.png";
import miyoshiGood from "../assets/miyoshi/いいね三好.png";
import miyoshiFight from "../assets/miyoshi/戦ってる三好.png";

/*
教授の表示用データ（育成教授選択画面・技選択画面などで使う）．
初期パラメータは画面確認用の値．本番はサーバから受け取った値に置き換える．
 */
export const PROFESSORS = {
  yamazaki: {
    typeId: "yamazaki",
    name: "ヤマザキ",
    title: "ヤマザキ准教授",
    type: "スピード型",
    description: "リアルタイム通信の研究者。誰よりも速く動き、正確に相手をとらえる。",
    profile: "研究室ではいつもセーター姿。「遅延は悪」が口ぐせで、返信の速さは学内随一。",
    good: "素早さ・命中率",
    weak: "防御力",
    quote: "遅延は、許さない。",
    exclusiveSkillId: "realtime",
    baseStatus: { hp: 320, attack: 52, defense: 48, speed: 58, accuracy: 86, criticalRate: 6 },
    images: {
      front: yamazakiFront,
      back: yamazakiBack,
      good: yamazakiGood,
      smug: yamazakiSmug,
      side: yamazakiSide,
      fight: yamazakiFight,
    },
  },
  miyoshi: {
    typeId: "miyoshi",
    name: "ミヨシ",
    title: "ミヨシ教授",
    type: "タンク型",
    description: "情報セキュリティの専門家。鉄壁の守りで、長期戦に持ち込んで勝つ。",
    profile: "いつも笑顔のスーツ姿。暗号の話になると止まらない。学生の質問には必ず答える。",
    good: "体力・防御力",
    weak: "素早さ",
    quote: "その攻撃、解読済みです。",
    exclusiveSkillId: "cipher",
    baseStatus: { hp: 360, attack: 50, defense: 58, speed: 46, accuracy: 82, criticalRate: 5 },
    images: {
      front: miyoshiFront,
      back: miyoshiBack,
      good: miyoshiGood,
      smug: miyoshiGood,
      side: miyoshiFront,
      fight: miyoshiFight,
    },
  },
};

export const PROFESSOR_IDS = Object.keys(PROFESSORS);
