/* =============================================================
   웹툰 데이터 (작품 · 회차 정보)
   - 이 파일 한 곳만 고치면 목록과 뷰어가 함께 바뀝니다.
   - 이미지는 assets/ 아래에 넣고, 아래 works 배열에 한 줄씩 추가하세요.
   - 자세한 방법은 README-운영.md 를 보세요.
   ============================================================= */
(function () {
  "use strict";

  /* 회차 이미지 경로 도우미.
     cuts("sample", 3, 6)  ->  assets/cuts/sample/003/001.svg ~ 006.svg
     cuts("sample", 3, 6, "jpg") -> 확장자만 jpg 로 바뀝니다. */
  function cuts(workId, ep, count, ext) {
    var epDir = String(ep).padStart(3, "0");
    var list = [];
    for (var i = 1; i <= count; i += 1) {
      list.push(
        "assets/cuts/" + workId + "/" + epDir + "/" + String(i).padStart(3, "0") + "." + (ext || "svg")
      );
    }
    return list;
  }

  window.WEBTOON_DATA = {
    /* 사이트 이름 (목록 화면 제목, 브라우저 탭 제목에 쓰입니다) */
    siteTitle: "세상창작 웹툰",
    siteDesc: "작품 목록",

    /* 작품 목록. 작품이 늘면 이 배열에 객체를 하나 더 추가하세요. */
    works: [
      {
        id: "background-error",
        title: "백그라운드 에러",
        desc: "SF 액션 스릴러 · 시스템의 삭제 담당 0호 '제로'. 단 하나의 명령을 거부한 순간, 그의 눈에 '자유 의지'가 뜬다.",
        thumb: "assets/thumbs/background-error.jpg",
        notice: "그림은 AI 이미지 생성 기술로 제작했습니다.",
        episodes: [
          { n: 1, title: "1화 · 명령 불이행", date: "2026-12-09", images: cuts("background-error", 1, 12, "jpg") },
          { n: 2, title: "2화 · 여백", date: "2026-12-09", images: cuts("background-error", 2, 11, "jpg") },
          { n: 3, title: "3화 · 재부팅 7일 전", date: "2026-12-09", images: cuts("background-error", 3, 11, "jpg") }
        ]
      },
      {
        id: "cheese",                                   // 폴더 이름과 같게 (영문·숫자)
        title: "물건의 역사",                            // 작품 제목
        desc: "평범한 물건들이 태어난 순간. 대부분은 실수였습니다.",
        thumb: "assets/thumbs/cheese.jpg",
        episodes: [
          { n: 1, title: "1화 · 치즈는 실수였을까", date: "2026-12-08", images: cuts("cheese", 1, 6, "jpg") },
          { n: 2, title: "2화 · 지퍼는 이름이 나중에 붙었다", date: "2026-12-09", images: cuts("cheese", 2, 6, "jpg") },
          { n: 3, title: "3화 · 붙지 않는 풀이 붙었다", date: "2026-12-09", images: cuts("cheese", 3, 6, "jpg") },
          { n: 4, title: "4화 · 연필심은 납이 아니다", date: "2026-12-09", images: cuts("cheese", 4, 6, "jpg") }
        ]
      }
    ]
  };
})();
