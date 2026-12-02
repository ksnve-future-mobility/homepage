// 구글시트 대신 코드에 직접 적어 두는 공지 본문 추가분.
// 시트의 본문(content) 끝에 빈 줄 하나를 두고 이어 붙인다.
//
// 키는 시트의 공지 "제목"과 글자 하나까지 똑같아야 한다. 시트에서 제목을 바꾸면
// 여기도 같이 바꿔야 연결이 유지된다. (시트에 id 열이 없어 공지 번호는 행 순서라,
// 행을 끼워 넣으면 번호가 바뀌므로 번호 대신 제목으로 찾는다.)
//
// 본문에서 쓸 수 있는 표기: [링크 문구](https://주소), **굵게**, 줄바꿈
export const noticeAppendix: Record<string, string> = {
  "INTER-NOISE 2027 Future Mobility Acoustics 세션 안내": `■ 초록 제출 및 참가 지원
영문 초록(2,000자 이내)은 2027년 2월 28일까지 [Microsoft CMT](https://cmt3.research.microsoft.com/INTERNOISE2027/Submission/Index)에서 제출해 주십시오. 제출 시 S2.04.03 Future Mobility Acoustics를 선택해 주십시오. S2.03.04 Automotive Acoustics와는 별도 세션입니다. [공식 모집 안내](https://internoise2027.org/authors/call-for-papers/)
자격을 갖춘 학생과 초기경력 연구자·엔지니어는 **€700의 I-INCE 지원금(등록비 포함)**을 신청할 수 있습니다. 초록 제출 후 발급받은 초록 번호로 2월 28일까지 별도 신청해 주십시오. [지원 자격 및 신청 방법](https://internoise2027.org/students-young-pros/yp-grant-program/)`,
};
