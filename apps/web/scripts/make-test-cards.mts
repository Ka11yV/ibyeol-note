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
import { COVER, resultPose, type Pose } from "../src/lib/tests/mascot";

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

/** oklch(L C H) → #rrggbb (SVG 그리기 도구가 oklch를 못 읽어서) */
function hex(oklch: string) {
  const [L, C, H] = oklch.match(/[\d.]+/g)!.map(Number);
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return "#" + lin.map((v) => { const c = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; return Math.round(Math.max(0, Math.min(1, c)) * 255).toString(16).padStart(2, "0"); }).join("");
}
const heart = (x: number, y: number, size: number, rot: number, fill: string) =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${size / 24})" d="M12 21s-9-5.6-9-12.2C3 5 5.6 2.5 8.6 2.5c1.6 0 2.7.8 3.4 1.9.7-1.1 1.8-1.9 3.4-1.9C18.4 2.5 21 5 21 8.8 21 15.4 12 21 12 21z" fill="${fill}"/>`;

/** 링크 미리보기 1200×630: 왼쪽 글, 오른쪽 테스트 색 바탕 + 캐릭터 (캐릭터는 save에서 얹는다) */
const PANEL_X = 740;
const OG_MASCOT: [number, number, number] = [PANEL_X + (1200 - PANEL_X) / 2, 500, 310];
function og(kicker: string, title: string, sub: string, slug: string) {
  const W = 1200, H = 630, c = COVER[slug], bg = hex(c.bg), dot = hex(c.dots);
  const tl = wrap(title, 9).slice(0, 2), sl = wrap(sub, 20).slice(0, 2);
  const ty = 228, lastY = ty + (tl.length - 1) * 82;
  const cx = OG_MASCOT[0];
  return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="${BG}"/>
  <rect x="${PANEL_X}" y="0" width="${W - PANEL_X}" height="${H}" fill="${bg}"/>
  ${heart(PANEL_X + 70, 120, 44, -12, dot)}${heart(W - 110, 190, 30, 12, dot)}${heart(W - 150, 470, 22, -8, dot)}
  <text x="84" y="130" font-family="Apple SD Gothic Neo" font-size="28" fill="${ROSE}">${esc(kicker)}</text>
  ${lines(tl, 84, ty, 82, `font-family="AppleMyungjo" font-size="64" fill="${INK}"`)}
  ${under(84, lastY + 28, Math.min(520, tl[tl.length - 1].length * 58))}
  ${lines(sl, 84, lastY + 96, 42, `font-family="Apple SD Gothic Neo" font-size="28" fill="${MUTED}"`)}
  <text x="84" y="${H - 64}" font-family="AppleMyungjo" font-size="32" fill="${INK}">이별노트</text>
  <text x="${PANEL_X - 48}" y="${H - 66}" text-anchor="end" font-family="Apple SD Gothic Neo" font-size="22" fill="${MUTED}">ibyeolnote.com/tests</text>
  <text x="${cx}" y="${H - 50}" text-anchor="middle" font-family="Apple SD Gothic Neo" font-size="22" fill="${MUTED}">2분 심리 테스트</text></svg>`;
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
  await save(join(OG, `test-${t.slug}.png`), og(`심리 테스트 · ${t.topic}`, t.title, t.sub, t.slug), COVER[t.slug].pose, OG_MASCOT);
  for (const r of t.results) {
    const pose = resultPose(t.slug, r.key);
    await save(join(OG, `test-${t.slug}-${r.key}.png`), og(t.title, r.label, r.headline, t.slug), pose, OG_MASCOT);
    await save(join(SHARE, `test-${t.slug}-${r.key}.png`), card(t.title, r.label, r.headline, r.signs), pose, [870, 360, 250]);
  }
}
