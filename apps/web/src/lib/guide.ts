/**
 * 심리 노트 글 목록 (보여 줄 순서). 새 글을 쓰면 여기에 한 줄 추가한다.
 * keywords: 검색창에서 찾을 말. 사람들이 실제로 쓰는 말(전남친, 읽씹, 프사 …)을 넣는다.
 */
export interface GuidePost { slug: string; title: string; summary: string; topic: string; keywords: string[]; published?: string }

export const GUIDE_POSTS: GuidePost[] = [
  {
    slug: "avoidant-silent-treatment", published: "2026-11-18",
    title: "회피형은 왜 싸우면 잠수를 탈까",
    summary: "싸우면 연락이 끊기는 사람, 마음이 없어서일까요. 갈등 앞에서 입을 닫는 이유와, 잠수 대신 '잠깐 쉬기'로 바꾸는 법.",
    topic: "갈등",
    keywords: ["회피형 잠수", "싸우면 잠수", "잠수 이별", "연락 두절", "회피형 싸움", "담쌓기", "읽씹", "싸우고 연락 안 함", "남친 잠수", "여친 잠수", "회피형 갈등", "타임아웃"],
  },
  {
    slug: "anxious-avoidant-couple", published: "2026-11-18",
    title: "회피형과 불안형은 왜 서로 끌리고, 왜 그렇게 아플까",
    summary: "불안형과 회피형은 첫눈에 끌린다기보다 놓지 못하고 머물러요. 다가갈수록 멀어지는 고리가 아픈 이유와 그 고리를 늦추는 법.",
    topic: "애착",
    keywords: ["불안형 회피형", "회피형 불안형 연애", "불안형 회피형 끌림", "불안 회피 커플", "애착 유형 궁합", "회피형 연애", "불안형 연애", "밀당", "요구 철회", "애착 유형"],
  },
  {
    slug: "breakup-pain-how-long", published: "2026-11-18",
    title: "이별 후 아픈 기간, 얼마나 갈까",
    summary: "'석 달이면 괜찮아진다'는 말의 진짜 근거와, 연구가 보여 준 회복의 모양. 회복을 더디게 하는 것과 돕는 것.",
    topic: "이별 후",
    keywords: ["이별 후 아픈 기간", "이별 극복 기간", "이별 후유증", "이별 몇 달", "헤어지고 언제 괜찮아져", "이별 11주", "이별 3개월", "전남친 못 잊겠어요", "전여친 못 잊음", "이별 극복", "이별 우울"],
  },
  {
    slug: "reunion-or-pain", published: "2026-11-16",
    title: "재회하고 싶은 건 그 사람일까, 아픔을 멈추고 싶은 걸까",
    summary: "이별 직후의 그리움은 금단과 닮았어요. 아픔 때문에 돌아가는 재회와, 달라져서 다시 시작하는 재회는 달라요.",
    topic: "재회",
    keywords: ["재회", "재회 고민", "다시 만나고 싶어요", "재회해야 할까", "미련", "외로움", "헤어졌다 다시", "전남친", "전여친", "이별 후유증"],
  },
  {
    slug: "my-mistakes", published: "2026-11-16",
    title: "헤어지고 나서야 내 잘못이 보여요",
    summary: "이별 뒤에야 보이는 것들. 자책으로 끝나지 않고 성장으로 이어지게 돌아보는 법.",
    topic: "나를 돌아보기",
    keywords: ["후회", "자책", "내 잘못", "이별 후회", "헤어지고 깨달음", "자존감", "이별 극복", "성장", "반성"],
  },
  {
    slug: "destiny-or-growth", published: "2026-11-16",
    title: "사랑은 운명일까, 노력일까",
    summary: "\"맞는 사람이면 쉬워야 해\"라는 믿음이 갈등 앞에서 관계를 어떻게 바꾸는지. 사랑에 대한 두 가지 믿음 연구.",
    topic: "나를 돌아보기",
    keywords: ["운명", "운명의 상대", "소울메이트", "사랑은 노력", "인연", "안 맞는 사람", "성격 차이", "연애관"],
  },
  {
    slug: "love-languages", published: "2026-11-16",
    title: "사랑의 언어가 달라서 헤어진 걸까",
    summary: "다섯 가지 사랑의 언어, 연구로 보면 어디까지 맞을까요. 정말 중요한 건 내 방식이 아니라 상대에게 닿는 방식이에요.",
    topic: "관계",
    keywords: ["사랑의 언어", "5가지 사랑의 언어", "애정 표현", "스킨십", "선물", "인정하는 말", "함께하는 시간", "연애 방식", "서운함"],
  },
  {
    slug: "only-me-trying", published: "2026-11-16",
    title: "왜 나만 노력하는 것 같을까",
    summary: "커플 두 사람이 각자 생각하는 자기 몫을 더하면 100%가 넘어요. 내 노력은 다 보이고 상대의 노력은 잘 안 보이는 이유.",
    topic: "관계",
    keywords: ["나만 노력", "일방적인 연애", "나만 좋아하는", "서운함", "노력", "기울어진 연애", "희생", "연애 고민"],
  },
  {
    slug: "i-will-try", published: "2026-11-16",
    title: "\"노력할게\"라는 말, 왜 매번 그대로일까",
    summary: "마음먹은 것과 행동 사이에는 생각보다 큰 틈이 있어요. 말뿐인 노력과 진짜 노력을 가르는 것.",
    topic: "나를 돌아보기",
    keywords: ["노력할게", "변할게", "고칠게", "말뿐", "안 변하는 사람", "재회 후 변화", "약속", "달라진 모습"],
  },
  {
    slug: "after-butterflies", published: "2026-11-16",
    title: "설렘이 사라지면 사랑이 식은 걸까",
    summary: "설렘은 줄어드는 게 정상이에요. 그 뒤에 남는 사랑과, 오래된 커플에게도 남아 있는 강한 사랑에 대한 연구.",
    topic: "관계",
    keywords: ["설렘", "설렘이 없어요", "사랑이 식었다", "콩깍지", "익숙함", "권태기", "오래된 연애", "편한 사이"],
  },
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
    keywords: ["환승이별", "환승연애", "리바운드", "헤어지고 바로 연애", "새 여자친구", "새 남자친구", "전남친 새 여친", "전여친 새 남친", "전애인 연애", "새 연인", "바람", "비교", "재회"],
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
