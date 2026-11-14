import type { ParsedChat } from "./parser";

/** 이 비율을 넘으면 "일부 형식을 읽지 못했어요" 경고 */
export const UNPARSED_WARN_RATIO = 0.05;

export interface ParseQuality {
  unparsedRatio: number;   // 0~1
  warning: boolean;
}

export function assessParseQuality(chat: ParsedChat): ParseQuality {
  const ratio = chat.contentLines ? chat.unparsedLines / chat.contentLines : 0;
  return { unparsedRatio: +ratio.toFixed(4), warning: ratio > UNPARSED_WARN_RATIO };
}
