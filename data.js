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

  /* 회차 영상 경로 도우미.
     video("background-error", 1) -> assets/videos/background-error/001.mp4
     회차에 video 가 있으면 뷰어 위쪽에 「영상으로 보기 / 컷 이미지로 보기」 전환이 생깁니다. */
  function video(workId, ep) {
    var epDir = String(ep).padStart(3, "0");
    return "assets/videos/" + workId + "/" + epDir + ".mp4";
  }

  window.WEBTOON_DATA = {
    /* 사이트 이름 (목록 화면 제목, 브라우저 탭 제목에 쓰입니다) */
    siteTitle: "세상창작 웹툰",
    siteDesc: "작품 목록",

    /* 작품 목록. 작품이 늘면 이 배열에 객체를 하나 더 추가하세요. */
    works: [
      {
        id: "cheori",
        title: "어쩌다 보니",
        desc: "삼겹살 2인분, 치킨 두 마리, 우유 하나. 엉뚱하게 꼬이는 생활 개그.",
        thumb: "assets/thumbs/cheori.jpg",
        updated: "2027-01-02",
        notice: "이 만화의 그림은 AI로 만들었습니다.",
        episodes: [
          /* 1화는 포스타입에 올린 최종본(3장, 원본 폭 그대로)입니다.
             dims 는 각 이미지의 실제 가로×세로(불러오기 전 자리 잡기용)입니다. */
          {
            n: 1,
            title: "1화 · 우유 하나",
            date: "2026-12-24",
            images: cuts("cheori", 1, 3, "png"),
            dims: [[651, 2048], [740, 2028], [557, 2048]]
          },
          /* 2화는 《헬스장》·《미용실》·《면접》 3편을 하나로 합친 합본입니다. */
          {
            n: 2,
            title: "2화 · 헬스장 · 미용실 · 면접",
            date: "2026-12-26",
            images: cuts("cheori", 2, 3, "jpg"),
            dims: [[800, 2620], [800, 2664], [800, 2664]]
          },
          /* 3화는 《치킨 두 마리, 내일 먹을 몫이 사라졌습니다》 원본(1000×11695)을
             컷 사이 빈 여백에서 4장 무손실 PNG(원본 폭 1000 그대로)로 나눈 것입니다. */
          {
            n: 3,
            title: "3화 · 치킨 두 마리, 내일 먹을 몫이 사라졌습니다",
            date: "2026-12-27",
            images: cuts("cheori", 3, 4, "png"),
            dims: [[1000, 3090], [1000, 2820], [1000, 2460], [1000, 3325]]
          },
          /* 4화는 《2인분부터입니다》 원본(1536×11564)을 컷 사이 빈 여백에서
             5장 무손실 PNG(원본 폭 1536 그대로)로 나눈 것입니다.
             회차 목록 썸네일은 9번 컷(「무서운 건 2인분이 아니라… 사장님의 정」)입니다. */
          {
            n: 4,
            title: "4화 · 2인분부터입니다",
            date: "2026-12-28",
            thumb: "assets/thumbs/cheori-004.jpg",
            images: cuts("cheori", 4, 5, "png"),
            dims: [[1536, 2520], [1536, 2220], [1536, 2220], [1536, 2220], [1536, 2384]]
          },
          /* 5화는 《김 서린 안경》 원본(800×10969: 타이틀바 + 10컷 + 푸터)을
             컷 사이 10px 흰 여백에서 5장(800폭, 두 컷씩)으로 나눈 것입니다.
             회차 목록 썸네일은 3번 컷(안경 김 서림 · 「…앞이 안 보여.」)입니다. */
          {
            n: 5,
            title: "5화 · 김 서린 안경",
            date: "2026-12-30",
            thumb: "assets/thumbs/cheori-005.jpg",
            images: cuts("cheori", 5, 5, "jpg"),
            dims: [[800, 2300], [800, 2154], [800, 2154], [800, 2154], [800, 2207]]
          },
          /* 6화는 《하루 종일 꼬인 날》 원본(800×10995: 타이틀바 + 10컷 + 푸터)을
             컷 사이 10px 흰 여백에서 5장(800폭, 두 컷씩)으로 나눈 것입니다.
             회차 목록 썸네일은 2번 컷(한정판 티셔츠에 휴지 눈가루 · 「아야악!」)입니다. */
          {
            n: 6,
            title: "6화 · 하루 종일 꼬인 날",
            date: "2027-01-01",
            thumb: "assets/thumbs/cheori-006.jpg",
            images: cuts("cheori", 6, 5, "jpg"),
            dims: [[800, 2300], [800, 2154], [800, 2154], [800, 2154], [800, 2233]]
          },
          /* 7화는 독립 4컷 3편(① 시식의 정석 ② 보안 배송 ③ 지하철 명당)입니다.
             각 편 원본(800×4533: 타이틀바 + 4컷 + 푸터)을 2번 컷과 3번 컷 사이
             흰 여백에서 2장씩(800폭) 나눠 모두 6장으로 이어 읽힙니다.
             회차 목록 썸네일은 1편 마지막 컷(「같이 건강해져요.」 직원 놀란 표정)입니다. */
          {
            n: 7,
            title: "7화 · 시식의 정석 · 보안 배송 · 지하철 명당",
            date: "2027-01-02",
            thumb: "assets/thumbs/cheori-007.jpg",
            images: cuts("cheori", 7, 6, "jpg"),
            dims: [[800, 2295], [800, 2238], [800, 2295], [800, 2238], [800, 2295], [800, 2238]]
          }
        ]
      },
      {
        /* 《몽상가》 시리즈 1화. 공개 주소(viewer.html?work=broken-moon 등)를 지키려고 id 는 그대로 둡니다. */
        id: "broken-moon",
        title: "몽상가",
        desc: "연재 중 · 매주 금 — 인스팅트의 감성 연재. 1화 「깨진 달」: 비 온 밤, 웅덩이에 비친 달을 만지려던 소녀와 고양이의 이야기.",
        thumb: "assets/thumbs/broken-moon.jpg",
        updated: "2026-12-26",
        notice: "이 만화의 그림은 AI로 만들었습니다.",
        episodes: [
          /* 《몽상가》 1화 「깨진 달」. 포스타입에 올린 최종본과 같은 1장(800×3259)입니다. */
          {
            n: 1,
            title: "1화 · 깨진 달",
            date: "2026-12-26",
            images: cuts("broken-moon", 1, 1, "jpg"),
            dims: [[800, 3259]]
          }
        ]
      },
      {
        id: "yeonhyang",
        title: "시온의 문턱에서 — 잔향",
        desc: "휴전 칠 년째, 비 오는 도시. 모든 것은 정상이다. 강수량도, 낙하 속도도, 7번 구역도. 그런데 빗방울 하나가 아주 잠깐 멈춘다. 이 이야기는 그 한 방울에서 시작된다.",
        thumb: "assets/thumbs/yeonhyang.jpg",
        updated: "2026-12-22",
        notice: "그림은 AI 이미지 생성 기술로 제작했습니다.",
        episodes: [
          { n: 1, title: "1화 · 오후 네 시 십칠 분", date: "2026-12-14", images: cuts("yeonhyang", 1, 27, "jpg") },
          { n: 2, title: "2화 · 혼자만의 순찰", date: "2026-12-17", images: cuts("yeonhyang", 2, 28, "jpg") },
          { n: 3, title: "3화 · 보고하지 않는 선택", date: "2026-12-21", images: cuts("yeonhyang", 3, 28, "jpg") },
          { n: 4, title: "4화 · 정화의 시간", date: "2026-12-21", images: cuts("yeonhyang", 4, 31, "jpg") },
          { n: 5, title: "5화 · 아래로 이어지는 길", date: "2026-12-22", images: cuts("yeonhyang", 5, 34, "jpg") },
          { n: 6, title: "6화 · 금기된 통로", date: "2026-12-22", images: cuts("yeonhyang", 6, 46, "jpg") },
          /* 7화는 첫 컷이 어두운 제목 카드라서 회차 목록 썸네일만 2번째 컷으로 지정합니다(thumb). */
          { n: 7, title: "7화 · 시온의 문턱 (완결)", date: "2026-12-22", thumb: "assets/cuts/yeonhyang/007/002.jpg", images: cuts("yeonhyang", 7, 56, "jpg") }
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
