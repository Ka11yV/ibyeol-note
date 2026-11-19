/**
 * 마이너 아르카나 56장 그림 변환: 1909년 원본 스캔(Wikimedia Commons "Wands01.jpg" … "Pents14.jpg", 퍼블릭 도메인)
 * → 메이저와 같은 빈티지 색·크기·비율. 번호는 22~77 (완드 22~35, 컵 36~49, 소드 50~63, 펜타클 64~77; 에이스·2…10·시종·기사·여왕·왕).
 * 글자 자르기: 에이스·궁정 카드는 아래 영어 제목 띠를, 숫자 카드(2~10)는 위 로마 숫자를 잘라 낸다 (자른 높이 비율은 메이저와 같게).
 * 사용: node scripts/tarot/convert-minor.mjs <스캔 폴더> apps/web/public/tarot
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire("/Users/kally/reconnect/node_modules/.pnpm/sharp@0.35.5_@types+node@20.19.43/node_modules/");
const sharp = require("sharp");
const [srcDir, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const W = 640;
const SUITS = ["Wands", "Cups", "Swords", "Pents"];
for (let s = 0; s < 4; s++) for (let i = 1; i <= 14; i++) {
  const f = `${srcDir}/${SUITS[s]}${String(i).padStart(2, "0")}.jpg`;
  const n = 22 + s * 14 + (i - 1);
  const { width, height } = await sharp(f).metadata();
  const titled = i === 1 || i >= 11;
  const [t, b] = titled ? [0.018, 0.875] : [0.092, 0.949];
  const left = Math.round(width * 0.045), top = Math.round(height * t);
  const crop = { left, top, width: Math.round(width * 0.955) - left, height: Math.round(height * b) - top };
  const h = 1036; // 메이저와 같은 크기
  const base = await sharp(f).extract(crop).resize(W, h, { fit: "cover" }).modulate({ saturation: 0.55, brightness: 1.04 }).toBuffer();
  await sharp(base).composite([{ input: { create: { width: W, height: h, channels: 4, background: { r: 245, g: 232, b: 210, alpha: 0.22 } } }, blend: "multiply" }])
    .webp({ quality: 80 }).toFile(`${outDir}/minor-${n}.webp`);
}
console.log("done");
