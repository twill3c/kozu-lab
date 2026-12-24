import { describe, expect, it } from "vitest";
import type { RasterImage } from "@/core/image";
import { notanTones, posterize, toneAreas, NOTAN_LEVELS } from "@/core/notan";

/** 左から dark 列ぶんを暗(54)、残りを明(236)にした 10×4 の二色画像 */
function twoTone(dark: number): RasterImage {
  const width = 10;
  const height = 4;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    data.fill(p % width < dark ? 54 : 236, p * 4, p * 4 + 3);
    data[p * 4 + 3] = 255;
  }
  return { data, width, height };
}

describe("⑤ 面積比は階調の並びと揃う(欠けた階調は 0)", () => {
  it("2 値: 暗 30 % / 明 70 %", () => {
    expect(toneAreas(twoTone(3), 2, 0.5)).toEqual([0.3, 0.7]);
  });

  it("2 値でしきい値が下端: 全面が明。暗の行に 100 % を入れない", () => {
    expect(toneAreas(twoTone(3), 2, 0.05)).toEqual([0, 1]);
  });

  it("2 値でしきい値が上端: 全面が暗", () => {
    expect(toneAreas(twoTone(3), 2, 0.95)).toEqual([1, 0]);
  });

  it("3 値で中間調が無い: 明の値を中の行に入れない", () => {
    expect(toneAreas(twoTone(3), 3, 0.5)).toEqual([0.3, 0, 0.7]);
  });

  it("どの設定でも長さが階調と一致し、合計 1、posterize の画素数と一致する", () => {
    const img = twoTone(4);
    for (const levels of NOTAN_LEVELS) {
      for (const t of [0, 0.05, 0.2, 0.35, 0.5, 0.8, 0.95, 1]) {
        const areas = toneAreas(img, levels, t);
        const q = posterize(img, levels, t);
        const tones = notanTones(levels);
        expect(areas).toHaveLength(tones.length);
        expect(areas.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
        tones.forEach((tone, k) => {
          let n = 0;
          for (let p = 0; p < 40; p++) if (q.data[p * 4] === tone) n++;
          expect(areas[k]).toBe(n / 40);
        });
      }
    }
  });
});
