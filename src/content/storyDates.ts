// In-story dates for the opener stamps. The book never names a year, so these follow one
// consistent calendar anchored on the text's own cues:
//   ch1 is a Friday in mid-August ("The Night"); ch2 the following Tuesday; ch3 "three days later",
//   a Friday; ch4 the first fake-dating Wednesday ("still August"); ch18 is September 29.
// Chapters between anchors are estimated from "tomorrow" / weekday mentions in the text.
export const STORY_DATES: Record<string, string> = {
  '00': '3년 전 가을',
  '01': '8월 9일 (금)',
  '02': '8월 13일 (화)',
  '03': '8월 16일 (금)',
  '04': '8월 21일 (수)',
  '05': '8월 28일 (수)',
  '06': '8월 29일 (목)',
  '07': '9월 6일 (금)',
  '08': '9월 13일 (금)',
  '09': '9월 14일 (토)',
  '10': '9월 18일 (수)',
  '11': '9월 20일 (금)',
  '12': '9월 21일 (토)',
  '13': '9월 24일 (화)',
  '14': '9월 26일 (목)',
  '15': '9월 27일 (금)',
  '16': '9월 27일 (금) 밤',
  '17': '9월 28일 (토)',
  '18': '9월 29일 (일)',
  '19': '9월 30일 (월)',
  '20': '10월 1일 (화)',
  '21': '10월 2일 (수)',
  '22': '10월 3일 (목)',
  '23': '열 달 뒤, 여름',
}

export const storyDate = (slug: string) => STORY_DATES[slug] ?? ''
