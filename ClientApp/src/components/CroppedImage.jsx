/*
画像の一部を切り抜いて表示する（drawioの「画像の切り抜き」と同じ指定）．
crop は上・右・下・左を、元画像に対する%で指定する（例：{ top: 5, right: 15, bottom: 35, left: 5 }）．
表示位置と大きさは className で指定する．
 */
function CroppedImage({ src, crop, className = "", alt = "" }) {
  const { top = 0, right = 0, bottom = 0, left = 0 } = crop ?? {};
  const visibleWidth = (100 - left - right) / 100;
  const visibleHeight = (100 - top - bottom) / 100;

  return (
    <span className={className} style={{ overflow: "hidden" }}>
      <img
        src={src}
        alt={alt}
        style={{
          position: "absolute",
          width: `${100 / visibleWidth}%`,
          height: `${100 / visibleHeight}%`,
          left: `${-left / visibleWidth}%`,
          top: `${-top / visibleHeight}%`,
          maxWidth: "none",
        }}
      />
    </span>
  );
}

export default CroppedImage;
