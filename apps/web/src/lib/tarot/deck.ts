/** 타로 덱 78장: 메이저 22장(0–21) + 마이너 56장(22–77). 카드 번호로 뜻·그림을 찾을 때는 이걸 쓴다 */
import { MAJOR_CARDS, type MajorCard } from "./cards";
import { MINOR_CARDS } from "./minor-cards";

export const CARDS: MajorCard[] = [...MAJOR_CARDS, ...MINOR_CARDS];
export const DECK_SIZE = CARDS.length;   // 78
