import { rankLabel } from "../utils/status.js";

/*
ランク（G〜S）のバッジ．大きさと文字サイズは className か style で指定する．
 */
function RankBadge({ rankIndex, className = "", style }) {
  return (
    <span className={`rank rk${rankIndex} ${className}`} style={style}>
      {rankLabel(rankIndex)}
    </span>
  );
}

export default RankBadge;
