/** 심리 노트 글 목록 (최신이 위). 새 글을 쓰면 여기에 한 줄 추가한다 */
export interface GuidePost { slug: string; title: string; summary: string; topic: string }

export const GUIDE_POSTS: GuidePost[] = [
  {
    slug: "avoidant-after-breakup",
    title: "회피형은 왜 이별 후 아무렇지 않아 보일까",
    summary: "헤어진 뒤 너무 멀쩡해 보이는 그 사람. 마음을 꺼 두는 회피 애착과, 매달릴수록 멀어지는 이유를 연구로 읽어요.",
    topic: "애착",
  },
  {
    slug: "no-contact",
    title: "다시 만나고 싶다면, 노컨택부터 해야 하는 이유",
    summary: "이별 직후의 연락이 왜 기회를 닫는지, 노컨택 동안 무엇을 해야 하는지 연구로 정리했어요.",
    topic: "이별 후",
  },
];
