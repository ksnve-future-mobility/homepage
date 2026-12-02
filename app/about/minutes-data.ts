// 임원진 회의록. 회의록이 등록되면 아래 형식으로 항목을 추가하세요. (연 2~3건 정도라 시트 연동 없이 직접 관리)
// url은 구글드라이브 공유 링크를 넣으면 됩니다.
type MeetingMinute = {
  id: string;
  title: string;
  date: string;
  url: string;
};

const meetingMinutes: MeetingMinute[] = [
  {
    id: "2026-1",
    title: "2026년 1차 운영회의",
    date: "2026.09.03",
    url: "https://drive.google.com/file/d/16ImvPfeLQyl43Z6YJ-BVowewYD2YaSkA/view?usp=sharing",
  },
];

export function getMeetingMinutesList(): MeetingMinute[] {
  return meetingMinutes;
}
