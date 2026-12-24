"use client";

import { useEffect, useState } from "react";
import type { RasterImage } from "@/core/image";

/**
 * 合成画像を data URI にする。画像は配らない(ここで描くのは合成物だけである)。
 *
 * **必ず effect で作る。** 描画中に作ると、静的 HTML(document が無い)とクライアントで
 * 出力が食い違う。要素の有無が違えば hydration エラー(React #418)になり、属性だけが
 * 違うときは React が直さないので、エラーも出ずに画像が空のまま残る。
 * 用意できるまでは "" を返す —— 呼び出し側は "" の間 <image> を置かない。
 */
export function useDataUrl(img: RasterImage): string {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    // ImageData を直接組まず createImageData に写す —— Uint8ClampedArray の
    // 裏付けバッファ型(ArrayBuffer / SharedArrayBuffer)の差で型検査が落ちるため
    const id = ctx.createImageData(img.width, img.height);
    id.data.set(img.data);
    ctx.putImageData(id, 0, 0);
    setUrl(c.toDataURL("image/png"));
  }, [img]);
  return url;
}
