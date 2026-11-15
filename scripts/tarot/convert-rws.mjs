/**
 * 타로 그림 변환: 1909년 원본 메이저 아르카나 스캔(Wikimedia Commons, 퍼블릭 도메인) → 이별노트 장미색 한 잉크 + 크림 종이.
 * 사용: node scripts/tarot/convert-rws.mjs <스캔 폴더> apps/web/public/tarot [번호,번호]
 * 원본 파일: commons.wikimedia.org 의 "RWS Tarot 00 Fool.jpg" … "RWS Tarot 21 World.jpg"
 */
import { createRequire } from "node:module";
import { readdirSync, mkdirSync } from "node:fs";
const require = createRequire("/Users/kally/reconnect/node_modules/.pnpm/sharp@0.35.5_@types+node@22.20.5/node_modules/");
const sharp = require("sharp");
const [srcDir, outDir, onlyArg] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const ROSE = { r: 162, g: 72, b: 78 };      // --primary oklch(0.52 0.12 18) ≈ #A2484E
const CREAM = { r: 251, g: 247, b: 238 };
const W = 640;
const files = readdirSync(srcDir).filter((f) => f.endsWith(".jpg")).sort();
for (const f of files) {
  const n = Number(f.match(/_(\d\d)_/)[1]);
  if (onlyArg && !onlyArg.split(",").map(Number).includes(n)) continue;
  const img = sharp(`${srcDir}/${f}`);
  const { width, height } = await img.metadata();
  // 바깥 흰 여백과 아래 영어 제목 띠를 잘라 그림 칸만
  const left = Math.round(width * 0.045), top = Math.round(height * 0.018);
  const right = Math.round(width * 0.955), bottom = Math.round(height * 0.875);
  const crop = { left, top, width: right - left, height: bottom - top };
  const h = Math.round((crop.height * W) / crop.width);
  // 밝기 → 잉크 농도: 검은 선은 진하게, 색 면은 옅게, 종이는 0
  const alpha = await sharp(`${srcDir}/${f}`).extract(crop).resize(W, h).greyscale().negate().linear(1.2, -60).toBuffer();
  const ink = await sharp({ create: { width: W, height: h, channels: 3, background: ROSE } }).joinChannel(alpha).png().toBuffer();
  await sharp({ create: { width: W, height: h, channels: 3, background: CREAM } })
    .composite([{ input: ink }]).webp({ quality: 80 }).toFile(`${outDir}/major-${String(n).padStart(2, "0")}.webp`);
  console.log(n, `${W}x${h}`);
}
