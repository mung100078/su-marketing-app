/* 펄스보드 예시 데이터
 *
 * sample: 가상 그룹 GMG의 연습용 데이터 (실제가 아님)
 *   - 우리 그룹이라는 가정이라 유튜브 스튜디오에서 볼 수 있는 공유 수까지 넣었어요.
 *   - 측정일(mdate)은 '게시 후 7일째'에 맞췄고, 최근 3개는 아직 7일이 안 된 상태예요.
 * real: 공개 지표를 확인한 실제 유튜브 영상 = 참고 데이터
 *   - 출처는 socialcounts.org(유튜브 공개 API 기반), 유튜브는 공유 수를 공개하지 않아 공유는 0.
 *   - 측정 시점과 공유 수가 달라 기본 화면에서는 숨기고, '참고 데이터 함께 보기'를 켜야 보여요.
 *
 * 예시를 바꾸면 version 값을 바꾸세요. 앱을 열 때 예시 데이터가 새 버전으로 한 번 교체돼요
 * (직접 입력한 콘텐츠는 그대로 남아요).
 */
window.PP_DATA = {
  version: '2026-12-18-5',
  checkedAt: '2026-12-18',
  sample: [
    { name: '티저 영상', grp: 'GMG', ch: '유튜브', fmt: '티저', camp: '겨울 컴백', date: '2026-11-18', mdate: '2026-11-25', v: 210000, l: 11800, c: 1650, s: 2300 },
    { name: '컴백 D-7 단체 콘셉트 포토', grp: 'GMG', ch: '인스타그램', fmt: '포토', camp: '겨울 컴백', date: '2026-11-20', mdate: '2026-11-27', v: 72000, l: 8600, c: 420, s: 510 },
    { name: '포인트 안무 챌린지', grp: 'GMG', ch: '틱톡', fmt: '숏폼', camp: '겨울 컴백', date: '2026-11-22', mdate: '2026-11-29', v: 268000, l: 21400, c: 1100, s: 7900 },
    { name: '녹음실 비하인드', grp: 'GMG', ch: '유튜브', fmt: '비하인드', camp: '겨울 컴백', date: '2026-11-24', mdate: '2026-12-01', v: 54000, l: 3600, c: 720, s: 240 },
    { name: '트랙리스트 공개', grp: 'GMG', ch: 'X', fmt: '공지', camp: '겨울 컴백', date: '2026-11-25', mdate: '2026-12-02', v: 41000, l: 3200, c: 210, s: 1880 },
    { name: '팬사인회 응모 공지', grp: 'GMG', ch: '인스타그램', fmt: '공지', camp: '팬 이벤트', date: '2026-11-27', mdate: '2026-12-04', v: 25000, l: 1500, c: 610, s: 110 },
    { name: '솔로 커버 릴스', grp: 'GMG 하린', ch: '인스타그램', fmt: '숏폼', camp: '겨울 컴백', date: '2026-11-28', mdate: '2026-12-05', v: 58000, l: 6100, c: 480, s: 900 },
    { name: '컴백 라이브 다시보기', grp: 'GMG', ch: '유튜브', fmt: '라이브', camp: '겨울 컴백', date: '2026-11-29', mdate: '2026-12-06', v: 120000, l: 4100, c: 980, s: 150 },
    { name: '쇼케이스 라이브 하이라이트', grp: 'GMG', ch: '틱톡', fmt: '라이브', camp: '겨울 컴백', date: '2026-11-30', mdate: '2026-12-07', v: 103000, l: 5600, c: 300, s: 950 },
    { name: '멤버 릴레이 챌린지', grp: 'GMG', ch: '틱톡', fmt: '숏폼', camp: '겨울 컴백', date: '2026-12-01', mdate: '2026-12-08', v: 142000, l: 9800, c: 410, s: 2600 },
    { name: '무대 비하인드 릴스', grp: 'GMG', ch: '인스타그램', fmt: '숏폼', camp: '겨울 컴백', date: '2026-12-02', mdate: '2026-12-09', v: 61000, l: 5200, c: 260, s: 640 },
    { name: '표정 연기 챌린지', grp: 'GMG 하린', ch: '틱톡', fmt: '숏폼', camp: '겨울 컴백', date: '2026-12-03', mdate: '2026-12-10', v: 36000, l: 4300, c: 260, s: 1100 },
    { name: 'MV 메이킹 필름', grp: 'GMG', ch: '유튜브', fmt: '비하인드', camp: '겨울 컴백', date: '2026-12-04', mdate: '2026-12-11', v: 82000, l: 3700, c: 540, s: 210 },
    { name: '연말 시상식 단체 사진', grp: 'GMG', ch: '인스타그램', fmt: '포토', camp: '연말 시상식', date: '2026-12-06', mdate: '2026-12-13', v: 88000, l: 10400, c: 520, s: 380 },
    { name: '연말 무대 단체 직캠', grp: 'GMG', ch: '유튜브', fmt: '직캠', camp: '연말 시상식', date: '2026-12-07', mdate: '2026-12-14', v: 150000, l: 7200, c: 540, s: 620 },
    { name: '팬 커버 듀엣 이벤트', grp: 'GMG', ch: '틱톡', fmt: '숏폼', camp: '팬 이벤트', date: '2026-12-08', mdate: '2026-12-15', v: 54000, l: 2100, c: 680, s: 300 },
    { name: '응원법 챌린지', grp: 'GMG', ch: '틱톡', fmt: '숏폼', camp: '겨울 컴백', date: '2026-12-10', mdate: '2026-12-17', v: 88000, l: 7600, c: 330, s: 1400 },
    { name: '하린 직캠', grp: 'GMG 하린', ch: '유튜브', fmt: '직캠', camp: '겨울 컴백', date: '2026-12-11', mdate: '2026-12-18', v: 95000, l: 6300, c: 410, s: 520 },
    { name: '컴백 쇼츠 하이라이트', grp: 'GMG', ch: '유튜브', fmt: '숏폼', camp: '연말 시상식', date: '2026-12-15', mdate: '2026-12-18', v: 320000, l: 14800, c: 520, s: 3100 },
    { name: '포토부스 릴스', grp: 'GMG', ch: '인스타그램', fmt: '숏폼', camp: '연말 시상식', date: '2026-12-16', mdate: '2026-12-18', v: 47000, l: 4700, c: 190, s: 820 },
    { name: '팬미팅 일정 공개', grp: 'GMG', ch: 'X', fmt: '공지', camp: '팬 이벤트', date: '2026-12-17', mdate: '2026-12-18', v: 33000, l: 1900, c: 160, s: 1200 }
  ],
  real: [
    { name: 'Sunday Morning 공식 MV', grp: '아일릿', ch: '유튜브', fmt: 'MV', camp: '참고', date: '2026-01-13', mdate: '2026-12-17', v: 22278515, l: 319929, c: 12110, s: 0, src: 'https://socialcounts.org/youtube-video-analytics/-01oDwXKSuE' },
    { name: '희승 MPD직캠 Big Girls Don\'t Cry', grp: '엔하이픈', ch: '유튜브', fmt: '직캠', camp: '참고', date: '2026-01-22', mdate: '2026-12-18', v: 71192, l: 5234, c: 261, s: 0, src: 'https://socialcounts.org/youtube-video-analytics/-0I2jJRguT4' },
    { name: '코퍼 MPD직캠 So Blue', grp: 'BUS', ch: '유튜브', fmt: '직캠', camp: '참고', date: '2026-02-05', mdate: '2026-12-18', v: 123017, l: 8883, c: 566, s: 0, src: 'https://socialcounts.org/youtube-video-analytics/-1tPDWU29OA' },
    { name: '상원 MPD직캠 BORN DIRE', grp: '알파드라이브원', ch: '유튜브', fmt: '직캠', camp: '참고', date: '2026-09-03', mdate: '2026-12-18', v: 106639, l: 1419, c: 131, s: 0, src: 'https://socialcounts.org/youtube-video-analytics/o3RJbxdqkng' },
    { name: '쿤 MPD직캠 Vision Wings', grp: 'WayV', ch: '유튜브', fmt: '직캠', camp: '참고', date: '2026-08-20', mdate: '2026-12-18', v: 5026, l: 261, c: 29, s: 0, src: 'https://socialcounts.org/youtube-video-analytics/-0f1ok5E7K0' }
  ]
};
