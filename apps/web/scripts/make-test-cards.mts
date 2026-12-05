/**
 * 심리 테스트 공유 그림 만들기: pnpm --filter web exec tsx scripts/make-test-cards.mts
 * - public/og/test-<slug>.png, public/og/test-<slug>-<key>.png : 링크 미리보기 (1200×630)
 * - public/share/test-<slug>-<key>.png : 결과 카드 저장용 (1080×1350, 인스타·스레드 피드 비율)
 * 맥 기본 글꼴(AppleMyungjo, Apple SD Gothic Neo)로 그린다. 테스트를 고치면 다시 실행한다.
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { TESTS } from "../src/lib/tests/catalog";
import { resultPose, type Pose } from "../src/lib/tests/mascot";

const root = join(import.meta.dirname, "../../..");
const require = createRequire(join(root, "node_modules/.pnpm/sharp@0.35.5_@types+node@20.19.43/node_modules/"));
const sharp = require("sharp");
const OG = join(root, "apps/web/public/og"), SHARE = join(root, "apps/web/public/share");
mkdirSync(OG, { recursive: true }); mkdirSync(SHARE, { recursive: true });

const BG = "#faf8f4", INK = "#2b2420", MUTED = "#6b625b", ROSE = "#a2484e", SOFT = "#f3e7e4";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function wrap(text: string, max: number): string[] {
  const out: string[] = []; let cur = "";
  for (const w of text.split(" ")) { if ((cur + " " + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  if (cur) out.push(cur); return out;
}
const lines = (arr: string[], x: number, y: number, lh: number, attrs: string) =>
  arr.map((l, i) => `<text x="${x}" y="${y + i * lh}" ${attrs}>${esc(l)}</text>`).join("");
const under = (x: number, y: number, w: number) =>
  `<path d="M${x} ${y} C ${x + w * 0.25} ${y - 8}, ${x + w * 0.6} ${y + 8}, ${x + w} ${y - 2}" fill="none" stroke="${ROSE}" stroke-width="5" stroke-linecap="round"/>`;

const MASCOT = join(root, "apps/web/public/mascot");
/** 그림에 마스코트를 얹어 저장. at = [가운데 x, 아래 y, 높이] */
async function save(path: string, svg: string, pose?: Pose, at?: [number, number, number]) {
  const layers = [];
  if (pose && at) {
    const [cx, bottom, h] = at;
    const buf = await sharp(join(MASCOT, `${pose}.webp`)).resize({ height: h }).png().toBuffer();
    const { width = h } = await sharp(buf).metadata();
    layers.push({ input: buf, left: Math.round(cx - width / 2), top: bottom - h });
  }
  await sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 9 }).toFile(path);
  console.log(path.split("/public/")[1]);
}

function og(kicker: string, title: string, sub: string) {
  const W = 1200, H = 630, tl = wrap(title, 11).slice(0, 2), sl = wrap(sub, 24).slice(0, 2);
  const ty = 210, lastY = ty + (tl.length - 1) * 86;
  return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="${BG}"/>
  <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="18" fill="none" stroke="${ROSE}" stroke-opacity="0.35" stroke-width="2"/>
  <text x="84" y="118" font-family="Apple SD Gothic Neo" font-size="30" fill="${ROSE}">${esc(kicker)}</text>
  ${lines(tl, 84, ty, 86, `font-family="AppleMyungjo" font-size="70" fill="${INK}"`)}
  ${under(84, lastY + 30, Math.min(560, tl[tl.length - 1].length * 62))}
  ${lines(sl, 84, lastY + 100, 46, `font-family="Apple SD Gothic Neo" font-size="31" fill="${MUTED}"`)}
  <text x="84" y="${H - 70}" font-family="AppleMyungjo" font-size="34" fill="${INK}">이별노트</text>
  <text x="${W - 84}" y="${H - 72}" text-anchor="end" font-family="Apple SD Gothic Neo" font-size="24" fill="${MUTED}">심리 테스트 · ibyeolnote.com</text></svg>`;
}

function card(testTitle: string, label: string, headline: string, signs: string[]) {
  const W = 1080, H = 1350, ll = wrap(label, 10).slice(0, 2), hl = wrap(headline, 22).slice(0, 4);
  const ly = 470, lastL = ly + (ll.length - 1) * 104, hy = lastL + 120, sy = hy + hl.length * 54 + 70;
  const signSvg = signs.slice(0, 3).map((s, i) => {
    const y = sy + 52 + i * 70;
    return `<circle cx="132" cy="${y - 11}" r="7" fill="${ROSE}"/><text x="156" y="${y}" font-family="Apple SD Gothic Neo" font-size="33" fill="${INK}">${esc(s.length > 24 ? s.slice(0, 23) + "…" : s)}</text>`;
  }).join("");
  return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="${BG}"/>
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="28" fill="none" stroke="${ROSE}" stroke-opacity="0.35" stroke-width="3"/>
  <text x="100" y="170" font-family="Apple SD Gothic Neo" font-size="34" fill="${ROSE}">이별노트 심리 테스트</text>
  ${lines(wrap(testTitle, 15).slice(0, 2), 100, 240, 50, `font-family="Apple SD Gothic Neo" font-size="38" fill="${MUTED}"`)}
  <text x="100" y="380" font-family="AppleMyungjo" font-size="40" fill="${ROSE}">나의 결과는</text>
  ${lines(ll, 100, ly, 104, `font-family="AppleMyungjo" font-size="88" fill="${INK}"`)}
  ${under(100, lastL + 36, Math.min(820, ll[ll.length - 1].length * 82))}
  ${lines(hl, 100, hy, 54, `font-family="Apple SD Gothic Neo" font-size="36" fill="${INK}"`)}
  <rect x="90" y="${sy - 10}" width="${W - 180}" height="${signs.length ? 290 : 0}" rx="20" fill="${SOFT}"/>
  <text x="120" y="${sy + 0}" dy="-0" font-family="Apple SD Gothic Neo" font-size="28" fill="${MUTED}"> </text>
  ${signSvg}
  <text x="100" y="${H - 110}" font-family="AppleMyungjo" font-size="40" fill="${INK}">이별노트</text>
  <text x="${W - 100}" y="${H - 112}" text-anchor="end" font-family="Apple SD Gothic Neo" font-size="30" fill="${MUTED}">ibyeolnote.com/tests</text></svg>`;
}

for (const t of TESTS) {
  await save(join(OG, `test-${t.slug}.png`), og(`심리 테스트 · ${t.topic}`, t.title, t.sub), "basic", [990, 500, 280]);
  for (const r of t.results) {
    const pose = resultPose(t.slug, r.key);
    await save(join(OG, `test-${t.slug}-${r.key}.png`), og(t.title, r.label, r.headline), pose, [990, 500, 280]);
    await save(join(SHARE, `test-${t.slug}-${r.key}.png`), card(t.title, r.label, r.headline, r.signs), pose, [870, 360, 250]);
  }
}
