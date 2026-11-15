/**
 * 공유 미리보기 이미지(1200×630) 만들기: node scripts/og/make-og.mjs
 * 노트 디자인(크림 바탕·명조 제목·장미색 밑줄). 맥의 기본 글꼴(AppleMyungjo, Apple SD Gothic Neo)로 그려 apps/web/public/og 에 저장한다.
 * 글을 추가하면 다시 실행한다. 글 목록은 apps/web/src/lib/guide.ts 에서 읽는다.
 */
import { createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(join(root, "node_modules/.pnpm/sharp@0.35.5_@types+node@22.20.5/node_modules/"));
const sharp = require("sharp");
const OUT = join(root, "apps/web/public/og");
mkdirSync(OUT, { recursive: true });

const W = 1200, H = 630, BG = "#faf8f4", INK = "#2b2420", MUTED = "#6b625b", ROSE = "#a2484e";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** 글자 수 기준 줄바꿈 (띄어쓰기 단위) */
function wrap(text, max) {
  const lines = []; let cur = "";
  for (const w of text.split(" ")) {
    if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

function frame(inner) {
  return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="${BG}"/>
  <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="18" fill="none" stroke="${ROSE}" stroke-opacity="0.35" stroke-width="2"/>
  ${inner}
  <text x="84" y="${H - 72}" font-family="AppleMyungjo" font-size="34" fill="${INK}">이별노트</text>
</svg>`;
}

function textPage({ kicker, title, summary, titleMax = 15, size = 68 }) {
  const tl = wrap(title, titleMax).slice(0, 3);
  const sl = wrap(summary, 34).slice(0, 2);
  const tTop = 190;
  const titleSvg = tl.map((l, i) => `<text x="84" y="${tTop + i * size * 1.25}" font-family="AppleMyungjo" font-size="${size}" fill="${INK}">${esc(l)}</text>`).join("");
  const lastY = tTop + (tl.length - 1) * size * 1.25;
  const under = `<path d="M84 ${lastY + 26} C 220 ${lastY + 18}, 380 ${lastY + 32}, 560 ${lastY + 22}" fill="none" stroke="${ROSE}" stroke-width="4" stroke-linecap="round"/>`;
  const sumSvg = sl.map((l, i) => `<text x="84" y="${lastY + 90 + i * 46}" font-family="Apple SD Gothic Neo" font-size="32" fill="${MUTED}">${esc(l)}</text>`).join("");
  return frame(`<text x="84" y="112" font-family="Apple SD Gothic Neo" font-size="30" fill="${ROSE}">${esc(kicker)}</text>${titleSvg}${under}${sumSvg}`);
}

async function save(name, svg, overlays = []) {
  await sharp(Buffer.from(svg)).composite(overlays).png({ compressionLevel: 9 }).toFile(join(OUT, name));
  console.log(name);
}

/** 타로 카드 한 장 (테두리·그림자·회전) */
async function card(n, angle, w = 230) {
  const h = Math.round(w * 1036 / 640), pad = 12;
  const img = await sharp(join(root, `apps/web/public/tarot/major-${String(n).padStart(2, "0")}.webp`)).resize(w, h).png().toBuffer();
  const fw = w + pad * 2, fh = h + pad * 2;
  const framed = await sharp(Buffer.from(`<svg width="${fw + 40}" height="${fh + 40}"><rect x="20" y="28" width="${fw}" height="${fh}" rx="14" fill="rgba(60,40,30,0.25)"/></svg>`)).blur(10)
    .composite([{ input: Buffer.from(`<svg width="${fw}" height="${fh}"><rect x="0.5" y="0.5" width="${fw - 1}" height="${fh - 1}" rx="14" fill="#fbf7ee" stroke="#d8cfc2"/></svg>`), left: 20, top: 20 },
      { input: img, left: 20 + pad, top: 20 + pad }]).png().toBuffer();
  return sharp(framed).rotate(angle, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
}

// 홈
await save("home.png", frame(`
  <text x="84" y="112" font-family="Apple SD Gothic Neo" font-size="30" fill="${ROSE}">카톡 대화로 다시 읽는 두 사람</text>
  <text x="84" y="236" font-family="AppleMyungjo" font-size="80" fill="${INK}">그때 그 대화,</text>
  <text x="84" y="336" font-family="AppleMyungjo" font-size="80" fill="${INK}">다시 읽어 볼까요</text>
  <path d="M84 366 C 260 356, 440 372, 640 360" fill="none" stroke="${ROSE}" stroke-width="4" stroke-linecap="round"/>
  <text x="84" y="430" font-family="Apple SD Gothic Neo" font-size="32" fill="${MUTED}">둘이 자꾸 멈췄던 순간을 찾아 밑줄을 긋고 이유를 적어 드려요</text>
  <rect x="760" y="120" width="340" height="230" rx="18" fill="#f1ebe3"/>
  <rect x="790" y="150" width="250" height="52" rx="12" fill="#f7ddd2"/>
  <text x="810" y="186" font-family="Apple SD Gothic Neo" font-size="26" fill="${INK}">나만 기다리는 것 같아</text>
  <path d="M800 212 C 860 206, 960 216, 1030 208" fill="none" stroke="${ROSE}" stroke-width="3" stroke-linecap="round"/>
  <rect x="880" y="250" width="190" height="52" rx="12" fill="#dde6f7"/>
  <text x="900" y="286" font-family="Apple SD Gothic Neo" font-size="26" fill="${INK}">나중에 얘기하자</text>
`));

// 심리 노트 목록
await save("guide.png", textPage({ kicker: "심리 노트", title: "연애와 이별을 심리학으로 읽어요", summary: "회피형·불안형 애착, 노컨택, 재회, 차단까지. 연구를 바탕으로 쓴 글이에요.", titleMax: 13, size: 72 }));

// 예시 리포트
await save("sample.png", textPage({ kicker: "상세 리포트 예시", title: "지어낸 연인의 대화로 만든 리포트", summary: "애착 성향, 반복된 고리, 다음 걸음과 첫 메시지 초안까지 미리 보세요.", titleMax: 13, size: 72 }));

// 타로
const c1 = await card(2, -9), c2 = await card(10, 0), c3 = await card(18, 9);
await save("tarot.png", frame(`
  <text x="84" y="112" font-family="Apple SD Gothic Neo" font-size="30" fill="${ROSE}">이별 타로</text>
  <text x="84" y="236" font-family="AppleMyungjo" font-size="76" fill="${INK}">카드 세 장에</text>
  <text x="84" y="330" font-family="AppleMyungjo" font-size="76" fill="${INK}">물어볼까요</text>
  <path d="M84 360 C 200 350, 330 366, 470 354" fill="none" stroke="${ROSE}" stroke-width="4" stroke-linecap="round"/>
  <text x="84" y="420" font-family="Apple SD Gothic Neo" font-size="30" fill="${MUTED}">그 사람의 마음은? 우리 다시 이어질까?</text>
`), [
  { input: c1, left: 530, top: 70 }, { input: c3, left: 820, top: 70 }, { input: c2, left: 672, top: 40 },
]);

// 글마다
const src = readFileSync(join(root, "apps/web/src/lib/guide.ts"), "utf8");
const re = /slug: "([^"]+)",[^\n]*\n\s*title: "((?:[^"\\]|\\.)*)",\n\s*summary: "((?:[^"\\]|\\.)*)",\n\s*topic: "([^"]+)"/g;
for (const m of src.matchAll(re)) {
  const [, slug, title, summary, topic] = m;
  const t = title.replace(/\\"/g, '"');
  await save(`guide-${slug}.png`, textPage({ kicker: `심리 노트 · ${topic}`, title: t, summary: summary.replace(/\\"/g, '"'), titleMax: t.length > 26 ? 16 : 14, size: t.length > 26 ? 60 : 68 }));
}
