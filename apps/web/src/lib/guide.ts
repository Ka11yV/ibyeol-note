/** 심리 노트 글 목록 (보여 줄 순서). 새 글을 쓰면 여기에 한 줄 추가한다 */
export interface GuidePost { slug: string; title: string; summary: string; topic: string }

export const GUIDE_POSTS: GuidePost[] = [
  {
    slug: "avoidant-regret",
    title: "회피형은 헤어진 후 후회할까: 뒤늦게 흔들리는 이유",
    summary: "이별 직후엔 멀쩡하다가 뒤늦게 흔들린다는 말, 연구로 확인된 것과 아닌 것을 나눠 봤어요.",
    topic: "애착",
  },
  {
    slug: "avoidant-after-breakup",
    title: "회피형은 왜 이별 후 아무렇지 않아 보일까",
    summary: "헤어진 뒤 너무 멀쩡해 보이는 그 사람. 마음을 꺼 두는 회피 애착과, 매달릴수록 멀어지는 이유를 연구로 읽어요.",
    topic: "애착",
  },
  {
    slug: "anxious-after-breakup",
    title: "불안형 애착: 이별 뒤 왜 나만 이렇게 힘들까",
    summary: "확인하고 싶고, 대화를 다시 읽고, 한 번만 더 연락하고 싶은 마음. 불안형이 이별 뒤 더 힘든 이유와 다루는 법.",
    topic: "애착",
  },
  {
    slug: "no-contact",
    title: "다시 만나고 싶다면, 노컨택부터 해야 하는 이유",
    summary: "이별 직후의 연락이 왜 기회를 닫는지, 노컨택 동안 무엇을 해야 하는지 연구로 정리했어요.",
    topic: "이별 후",
  },
  {
    slug: "the-one-who-left",
    title: "헤어지자고 한 사람은 괜찮을까",
    summary: "먼저 떠난 사람의 죄책감과 오래 고민한 시간, 그리고 다시 연락했을 때 어떻게 받아들이는지.",
    topic: "상대의 마음",
  },
  {
    slug: "getting-back-together-again",
    title: "다시 만난 연인이 또 헤어지는 이유",
    summary: "재회는 흔하지만 같은 이유로 또 헤어지기도 해요. 두 번째를 다르게 만드는 조건을 정리했어요.",
    topic: "재회",
  },
  {
    slug: "four-horsemen",
    title: "관계를 끝내는 네 가지 말버릇",
    summary: "비난, 경멸, 방어, 담쌓기. 가트먼 연구가 찾은 이별의 신호가 카톡에서 어떻게 보이는지, 대신 무엇을 말할지.",
    topic: "갈등",
  },
  {
    slug: "kakao-reply-signals",
    title: "읽씹, 늦은 답장, 짧은 답: 카톡 답장으로 마음을 알 수 있을까",
    summary: "답장 한 번은 거의 아무것도 말해 주지 않아요. 정말 봐야 할 신호는 몇 주에 걸친 흐름이에요.",
    topic: "카톡",
  },
];
