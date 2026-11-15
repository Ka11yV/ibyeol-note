/**
 * 타로 그림 변환: 1909년 원본 메이저 아르카나 스캔(Wikimedia Commons, 퍼블릭 도메인) → 채도를 낮춘 빈티지 색 + 따뜻한 종이색.
 * 사용: node scripts/tarot/convert-rws.mjs <스캔 폴더> apps/web/public/tarot [번호,번호]
 * 원본 파일: commons.wikimedia.org 의 "RWS Tarot 00 Fool.jpg" … "RWS Tarot 21 World.jpg"
 * (장미색 한 잉크 버전은 너무 빨개 보기 힘들어서 원래 색을 살리는 쪽으로 바꿈)
 */
import { createRequire } from "node:module";
import { readdirSync, mkdirSync } from "node:fs";
const require = createRequire("/Users/kally/reconnect/node_modules/.pnpm/sharp@0.35.5_@types+node@22.20.5/node_modules/");
const sharp = require("sharp");
const [srcDir, outDir, onlyArg] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const W = 640;
for (const f of readdirSync(srcDir).filter((x) => x.endsWith(".jpg")).sort()) {
  const n = Number(f.match(/_(\d\d)_/)[1]);
  if (onlyArg && !onlyArg.split(",").map(Number).includes(n)) continue;
  const { width, height } = await sharp(`${srcDir}/${f}`).metadata();
  const left = Math.round(width * 0.045), top = Math.round(height * 0.018);
  const crop = { left, top, width: Math.round(width * 0.955) - left, height: Math.round(height * 0.875) - top };
  const h = Math.round((crop.height * W) / crop.width);
  // 원래 색을 살리되 채도를 낮추고 따뜻한 종이색을 살짝 덮어 빈티지 인쇄 느낌으로
  const base = await sharp(`${srcDir}/${f}`).extract(crop).resize(W, h).modulate({ saturation: 0.55, brightness: 1.04 }).toBuffer();
  await sharp(base).composite([{ input: { create: { width: W, height: h, channels: 4, background: { r: 245, g: 232, b: 210, alpha: 0.22 } } }, blend: "multiply" }])
    .webp({ quality: 80 }).toFile(`${outDir}/major-${String(n).padStart(2, "0")}.webp`);
  console.log(n);
}
