/** 심리 노트 글 목록 (최신이 위). 새 글을 쓰면 여기에 한 줄 추가한다 */
export interface GuidePost { slug: string; title: string; summary: string; topic: string }

export const GUIDE_POSTS: GuidePost[] = [
  {
    slug: "no-contact",
    title: "다시 만나고 싶다면, 노컨택부터 해야 하는 이유",
    summary: "이별 직후의 연락이 왜 기회를 닫는지, 노컨택 동안 무엇을 해야 하는지 연구로 정리했어요.",
    topic: "이별 후",
  },
];
