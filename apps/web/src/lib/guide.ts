/**
 * 심리 노트 글 목록 (보여 줄 순서). 새 글을 쓰면 여기에 한 줄 추가한다.
 * keywords: 검색창에서 찾을 말. 사람들이 실제로 쓰는 말(전남친, 읽씹, 프사 …)을 넣는다.
 */
export interface GuidePost { slug: string; title: string; summary: string; topic: string; keywords: string[]; published?: string }

export const GUIDE_POSTS: GuidePost[] = [
  {
    slug: "blocked", published: "2026-11-16",
    title: "상대가 차단했어요, 무슨 마음일까요",
    summary: "미워서일까요, 힘들어서일까요. 차단하는 마음과, 차단당했을 때 해야 할 것과 하지 말아야 할 것.",
    topic: "상대의 마음",
    keywords: ["차단", "카톡 차단", "인스타 차단", "숨김", "블락", "연락 안 됨", "전남친", "전여친", "전애인", "스토킹"],
  },
  {
    slug: "ex-reached-out", published: "2026-11-16",
    title: "헤어진 연인에게 연락이 왔어요, 무슨 마음일까",
    summary: "\"잘 지내?\" 한 줄, 새벽의 전화. 연락하는 이유는 하나가 아니에요. 답하기 전에 확인할 것과 답하는 법.",
    topic: "상대의 마음",
    keywords: ["연락", "전남친 연락", "전여친 연락", "잘 지내", "새벽 연락", "술 먹고 연락", "답장", "전애인", "재회"],
  },
  {
    slug: "first-message", published: "2026-11-16",
    title: "다시 연락한다면, 첫 메시지는 어떻게 써야 할까",
    summary: "첫 메시지가 다음 대화를 정해요. 사과 연구로 본 첫 메시지의 원칙과 예시.",
    topic: "재회",
    keywords: ["재회", "첫 연락", "선톡", "연락 문구", "사과", "카톡 문구", "다시 연락", "재회 문자", "메시지"],
  },
  {
    slug: "sns-signals", published: "2026-11-16",
    title: "스토리를 보고, 프사를 바꾸고: 이별 후 SNS 신호 읽기",
    summary: "그 사람이 내 스토리를 봐요. 프사를 내렸어요. 보고 있다는 것과 돌아오고 싶다는 것은 달라요.",
    topic: "이별 후",
    keywords: ["스토리", "인스타", "프사", "프로필", "상태메시지", "상메", "언팔", "팔로우", "SNS", "염탐"],
  },
  {
    slug: "boredom-or-end", published: "2026-11-16",
    title: "권태기였을까, 끝이었을까",
    summary: "설렘이 줄어드는 건 거의 모든 관계에 와요. 권태와 끝을 가르는 신호와, 권태기로 헤어졌다면 알아야 할 것.",
    topic: "관계",
    keywords: ["권태기", "권태", "설렘", "식었다", "지루함", "장기연애", "마음이 식음"],
  },
  {
    slug: "rebound", published: "2026-11-16",
    title: "환승이별: 그 사람은 왜 그렇게 빨리 다른 사람을 만날까",
    summary: "빨리 다른 사람을 만난다고 빨리 잊었다는 뜻은 아니에요. 리바운드 관계에 대한 연구.",
    topic: "상대의 마음",
    keywords: ["환승", "환승이별", "새 여친", "새 남친", "새 연인", "리바운드", "바로 연애", "바람"],
  },
  {
    slug: "breakup-threats", published: "2026-11-16",
    title: "“헤어지자”를 자주 말하는 연인",
    summary: "화가 나면 \"헤어지자\", 다음 날엔 \"미안해\". 이별을 자주 꺼내는 마음과, 그 말이 관계에 남기는 것.",
    topic: "갈등",
    keywords: ["헤어지자", "이별 통보", "홧김에", "번복", "밀당", "싸움", "협박"],
  },
  {
    slug: "avoidant-regret", published: "2026-11-15",
    title: "회피형은 헤어진 후 후회할까: 뒤늦게 흔들리는 이유",
    summary: "이별 직후엔 멀쩡하다가 뒤늦게 흔들린다는 말, 연구로 확인된 것과 아닌 것을 나눠 봤어요.",
    topic: "애착",
    keywords: ["회피형", "회피형 후회", "회피형 재회", "회피형 연락", "애착", "후회"],
  },
  {
    slug: "avoidant-after-breakup", published: "2026-11-15",
    title: "회피형은 왜 이별 후 아무렇지 않아 보일까",
    summary: "헤어진 뒤 너무 멀쩡해 보이는 그 사람. 마음을 꺼 두는 회피 애착과, 매달릴수록 멀어지는 이유.",
    topic: "애착",
    keywords: ["회피형", "회피형 이별", "애착유형", "애착", "무관심", "멀쩡"],
  },
  {
    slug: "anxious-after-breakup", published: "2026-11-15",
    title: "불안형 애착: 이별 뒤 왜 나만 이렇게 힘들까",
    summary: "확인하고 싶고, 대화를 다시 읽고, 한 번만 더 연락하고 싶은 마음. 불안형이 이별 뒤 더 힘든 이유.",
    topic: "애착",
    keywords: ["불안형", "애착", "집착", "매달림", "이별 극복", "힘들어요", "애착유형"],
  },
  {
    slug: "no-contact", published: "2026-11-15",
    title: "다시 만나고 싶다면, 노컨택부터 해야 하는 이유",
    summary: "이별 직후의 연락이 왜 기회를 닫는지, 노컨택 동안 무엇을 해야 하는지 연구로 정리했어요.",
    topic: "이별 후",
    keywords: ["노컨택", "no contact", "연락 끊기", "재회", "가치 올리기", "잠수", "연락 참기"],
  },
  {
    slug: "the-one-who-left", published: "2026-11-15",
    title: "헤어지자고 한 사람은 괜찮을까",
    summary: "먼저 떠난 사람의 죄책감과 오래 고민한 시간, 그리고 다시 연락했을 때 어떻게 받아들이는지.",
    topic: "상대의 마음",
    keywords: ["이별 통보", "찬 사람", "먼저 헤어지자", "통보한 사람 심리", "죄책감", "후회"],
  },
  {
    slug: "getting-back-together-again", published: "2026-11-15",
    title: "다시 만난 연인이 또 헤어지는 이유",
    summary: "재회는 흔하지만 같은 이유로 또 헤어지기도 해요. 두 번째를 다르게 만드는 조건.",
    topic: "재회",
    keywords: ["재회", "재회 후 이별", "다시 만남", "반복 이별", "헤어졌다 만났다"],
  },
  {
    slug: "four-horsemen", published: "2026-11-15",
    title: "관계를 끝내는 네 가지 말버릇",
    summary: "비난, 경멸, 방어, 담쌓기. 가트먼 연구가 찾은 이별의 신호가 카톡에서 어떻게 보이는지.",
    topic: "갈등",
    keywords: ["가트먼", "말투", "싸움", "비난", "무시", "잠수", "대화법", "갈등"],
  },
  {
    slug: "kakao-reply-signals", published: "2026-11-15",
    title: "읽씹, 늦은 답장, 짧은 답: 카톡 답장으로 마음을 알 수 있을까",
    summary: "답장 한 번은 거의 아무것도 말해 주지 않아요. 정말 봐야 할 신호는 몇 주에 걸친 흐름이에요.",
    topic: "카톡",
    keywords: ["읽씹", "안읽씹", "답장", "늦은 답장", "단답", "카톡", "연락 빈도", "선톡"],
  },
];

export const GUIDE_TOPICS = [...new Set(GUIDE_POSTS.map((p) => p.topic))];

/** 띄어쓰기·대소문자 상관없이 찾는다 ("전 남친" = "전남친") */
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, "");

export function searchGuide(query: string, topic: string | null = null): GuidePost[] {
  const words = query.trim().split(/\s+/).map(norm).filter(Boolean);
  return GUIDE_POSTS.filter((p) => {
    if (topic && p.topic !== topic) return false;
    if (!words.length) return true;
    const hay = norm([p.title, p.summary, p.topic, ...p.keywords].join(" "));
    // 붙여 쓴 검색어도 잡도록: 전체를 붙인 말 또는 각 단어가 모두 들어 있으면
    return hay.includes(words.join("")) || words.every((w) => hay.includes(w));
  });
}

/** 이 글과 같은 주제를 먼저, 모자라면 다른 글로 채운 '함께 읽으면 좋은 글' */
export function relatedPosts(slug: string, n = 3): GuidePost[] {
  const me = GUIDE_POSTS.find((p) => p.slug === slug);
  const others = GUIDE_POSTS.filter((p) => p.slug !== slug);
  const same = others.filter((p) => p.topic === me?.topic);
  return [...same, ...others.filter((p) => p.topic !== me?.topic)].slice(0, n);
}

export const postBySlug = (slug: string) => GUIDE_POSTS.find((p) => p.slug === slug);
