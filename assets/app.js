/* =============================================================
   세상창작 웹툰 — 화면 스크립트
   data.js 의 window.WEBTOON_DATA 를 읽어 목록/뷰어를 그립니다.
   외부 라이브러리 없음. 파일만 있으면 오프라인에서도 동작합니다.
   ============================================================= */
(function () {
  "use strict";

  var DATA = window.WEBTOON_DATA || { siteTitle: "웹툰", siteDesc: "", works: [] };
  var works = Array.isArray(DATA.works) ? DATA.works : [];

  /* ------------------------------ 도우미 ------------------------------ */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function formatDate(value) {
    if (!value) return "";
    return String(value).replace(/-/g, ".");
  }

  function sortedEpisodes(work) {
    return (work.episodes || []).slice().sort(function (a, b) { return a.n - b.n; });
  }

  function latestEpisode(work) {
    var eps = sortedEpisodes(work);
    return eps.length ? eps[eps.length - 1] : null;
  }

  function viewerUrl(workId, epNo, mode) {
    var url = "viewer.html?work=" + encodeURIComponent(workId) + "&ep=" + encodeURIComponent(epNo);
    if (mode === "cuts") url += "&view=cuts";
    return url;
  }

  function workUrl(workId) {
    return "work.html?work=" + encodeURIComponent(workId);
  }

  /* data.js 회차 제목 앞의 "1화 · " 꼬리표를 떼고 제목만 남깁니다. */
  function cleanEpisodeName(title) {
    return String(title || "").replace(/^\s*\d+\s*화\s*(?:[·:\-–—]\s*)?/, "").trim();
  }

  /* 이미지를 못 불러오면 깨진 아이콘 대신 안내 상자로 바꿉니다. */
  function withFallback(img, label, path) {
    img.addEventListener("error", function () {
      var box = el("div", "cut--missing");
      box.appendChild(el("strong", null, label + " 이미지를 찾을 수 없습니다"));
      box.appendChild(el("span", null, path));
      if (img.parentNode) img.parentNode.replaceChild(box, img);
    });
    return img;
  }

  /* ------------------------------ 목록 화면 ------------------------------ */

  function renderList() {
    var list = document.getElementById("work-list");
    if (!list) return;

    var siteTitle = document.getElementById("site-title");
    var siteDesc = document.getElementById("site-desc");
    var footer = document.getElementById("footer-text");

    if (siteTitle) siteTitle.textContent = DATA.siteTitle || "웹툰";
    if (siteDesc) siteDesc.textContent = DATA.siteDesc || "작품 목록";
    if (footer) footer.textContent = (DATA.siteTitle || "웹툰") + " · " + works.length + "개 작품";
    document.title = "작품 목록 · " + (DATA.siteTitle || "웹툰");

    if (!works.length) {
      var empty = document.getElementById("empty-state");
      if (empty) empty.hidden = false;
      return;
    }

    works.forEach(function (work) {
      var eps = sortedEpisodes(work);
      var first = eps.length ? eps[0] : null;
      var latest = eps.length ? eps[eps.length - 1] : null;
      var count = eps.length;

      var item = el("li");
      var card = el("article", "work-card");

      /* 썸네일 */
      var thumbBox = el("div", "work-card__thumb");
      var thumb = document.createElement("img");
      thumb.src = work.thumb || "";
      thumb.alt = "";
      thumb.width = 400;
      thumb.height = 400;
      thumb.loading = "lazy";
      thumb.decoding = "async";
      thumbBox.appendChild(thumb);
      card.appendChild(thumbBox);

      /* 글 영역 */
      var body = el("div", "work-card__body");

      /* 제목 링크 = 카드 전체를 덮는 링크(style.css 의 ::after).
         카드의 어디를 눌러도 작품 소개·회차 목록 화면이 열립니다.
         바로 1화로 가는 버튼은 아래 「1화부터 보기」 입니다. */
      var title = el("a", "work-card__title", work.title || work.id);
      title.href = workUrl(work.id);
      title.setAttribute("aria-label", (work.title || work.id) + ", 작품 소개와 회차 목록 보기");
      body.appendChild(title);

      var meta = el("span", "work-card__meta");
      meta.appendChild(el("span", "badge", "총 " + count + "화"));

      /* 영상판이 있는 회차가 있으면 배지로 알립니다. */
      var videoCount = (work.episodes || []).filter(function (e) { return !!e.video; }).length;
      if (videoCount) meta.appendChild(el("span", "badge badge--video", "🎬 영상 " + videoCount + "편"));

      if (latest) meta.appendChild(el("span", null, formatDate(work.updated || latest.date) + " 업데이트"));
      body.appendChild(meta);

      /* 최신 회차로 바로 가는 보조 링크 (몇 화인지·무슨 제목인지도 보이게) */
      if (latest) {
        var latestName = String(latest.title || "").replace(/^\s*\d+\s*화\s*·\s*/, "").trim();
        var latestLink = el(
          "a",
          "work-card__latest",
          "최신 " + latest.n + "화" + (latestName ? " · " + latestName : "")
        );
        latestLink.href = viewerUrl(work.id, latest.n);
        latestLink.setAttribute("aria-label", "최신 " + latest.n + "화 보기");
        body.appendChild(latestLink);
      }

      if (work.desc) body.appendChild(el("span", "work-card__desc", work.desc));
      if (work.notice) body.appendChild(el("span", "work-card__notice", work.notice));

      /* 버튼 두 개: 「1화부터 보기」는 바로 1화로, 「회차 목록」은 작품의 회차 목록으로 */
      var actions = el("div", "work-card__actions");
      if (first) {
        var start = el("a", "work-card__start", first.n + "화부터 보기");
        start.href = viewerUrl(work.id, first.n);
        start.setAttribute("aria-label", (work.title || work.id) + " " + first.n + "화부터 보기");
        actions.appendChild(start);
      }
      var toList = el("a", "work-card__list", "회차 목록");
      toList.href = workUrl(work.id);
      toList.setAttribute("aria-label", (work.title || work.id) + " 회차 목록 보기");
      actions.appendChild(toList);
      body.appendChild(actions);

      card.appendChild(body);
      item.appendChild(card);
      list.appendChild(item);
    });
  }

  /* ------------------------------ 뷰어 화면 ------------------------------ */

  function renderViewer() {
    var cutsBox = document.getElementById("cuts");
    if (!cutsBox) return;

    if (!works.length) {
      showViewerError("등록된 작품이 없습니다.", "data.js 에 작품을 추가해 주세요.");
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var workId = params.get("work");
    var epParam = params.get("ep");

    var work = null;
    for (var i = 0; i < works.length; i += 1) {
      if (String(works[i].id) === String(workId)) { work = works[i]; break; }
    }
    if (!work) work = works[0];

    var eps = sortedEpisodes(work);
    if (!eps.length) {
      showViewerError("아직 올라온 회차가 없습니다.", "data.js 의 episodes 에 회차를 추가해 주세요.");
      return;
    }

    var index = eps.length - 1; /* 회차 지정이 없으면 최신 화 */
    if (epParam) {
      for (var j = 0; j < eps.length; j += 1) {
        if (String(eps[j].n) === String(epParam)) { index = j; break; }
      }
    }
    var ep = eps[index];

    /* 헤더 · 문서 제목 */
    var workTitle = document.getElementById("work-title");
    var epLabel = document.getElementById("ep-label");
    if (workTitle) workTitle.textContent = work.title || work.id;
    if (epLabel) {
      /* data.js 의 회차 제목에서 앞의 "1화 · " 꼬리표를 떼고 화수 뒤에 붙입니다. */
      var epName = cleanEpisodeName(ep.title);
      epLabel.textContent = ep.n + "화" +
        (epName ? " · " + epName : "") +
        (ep.date ? " · " + formatDate(ep.date) : "");
    }
    document.title = (work.title || work.id) + " " + ep.n + "화 · " + (DATA.siteTitle || "웹툰");

    var back = document.getElementById("back-link");
    if (back) {
      back.href = workUrl(work.id);
      back.textContent = "← 회차 목록";
      back.setAttribute("aria-label", (work.title || work.id) + " 회차 목록으로 돌아가기");
    }

    /* AI 이미지 고지 (작품이 notice 를 가지면 표시) */
    var notice = document.getElementById("ai-notice");
    if (notice) {
      if (work.notice) {
        notice.textContent = work.notice;
        notice.hidden = false;
      } else {
        notice.hidden = true;
      }
    }

    /* 보기 방식 — 영상이 있는 회차면 「영상 / 컷 이미지」 전환을 붙입니다.
       기본은 영상 보기이고, 주소끝에 &view=cuts 를 붙이면 컷 이미지로 열립니다. */
    var hasVideo = typeof ep.video === "string" && ep.video.length > 0;
    var mode = hasVideo && params.get("view") === "cuts" ? "cuts" : (hasVideo ? "video" : "cuts");

    /* 컷 그리기: 폭 100%, 간격 없이 세로로 이어 붙임 */
    var images = Array.isArray(ep.images) ? ep.images : [];
    images.forEach(function (path, k) {
      var img = document.createElement("img");
      img.className = "cut";
      img.src = path;
      img.alt = ep.n + "화 " + (k + 1) + "번째 컷";
      /* 컷 규격 800 × 1200: 불러오기 전에도 자리를 잡아 둡니다.
         data.js 의 회차에 dims([[가로,세로], ...]) 가 있으면 그 실제 크기를 씁니다. */
      var dim = Array.isArray(ep.dims) && Array.isArray(ep.dims[k]) ? ep.dims[k] : null;
      img.width = dim ? dim[0] : 800;
      img.height = dim ? dim[1] : 1200;
      img.decoding = "async";
      img.loading = k < 2 ? "eager" : "lazy";
      if (k === 0) img.fetchPriority = "high";
      withFallback(img, (k + 1) + "번째 컷", path);
      cutsBox.appendChild(img);
    });

    if (hasVideo) setupVideo(ep, cutsBox, mode, images);

    renderEpisodeEnd(work, eps, index, mode);
    setupProgress();
    setupKeyNavigation(eps, index, work);
  }

  /* ------------------------------ 영상 보기 / 컷 이미지 보기 ------------------------------ */

  function setupVideo(ep, cutsBox, initialMode, images) {
    var switchBox = document.getElementById("view-switch");
    var section = document.getElementById("video-player");
    var videoEl = document.getElementById("ep-video");
    var caption = document.getElementById("video-caption");
    var btnVideo = document.getElementById("tab-video");
    var btnCuts = document.getElementById("tab-cuts");
    if (!switchBox || !section || !videoEl) return;

    /* 컷 이미지가 없는 영상 전용 회차: 전환할 것이 없으니 전환 버튼을 감추고
       처음부터 영상으로 엽니다. */
    var hasImages = Array.isArray(images) && images.length > 0;
    if (hasImages) {
      switchBox.hidden = false;
    } else {
      switchBox.hidden = true;
      initialMode = "video";
    }

    /* 영상이 시작되기 전에 보여 줄 그림 — 영상과 같은 이름의 .jpg 가 있으면 그것,
       없으면 회차 첫 컷을 씁니다. */
    var posterSrc = typeof ep.poster === "string" && ep.poster
      ? ep.poster
      : (typeof ep.video === "string" ? ep.video.replace(/\.mp4$/i, ".jpg") : "");
    if (posterSrc) {
      videoEl.setAttribute("poster", posterSrc);
      var probe = new Image();
      probe.onerror = function () {
        if (images && images.length) videoEl.setAttribute("poster", images[0]);
        else videoEl.removeAttribute("poster");
      };
      probe.src = posterSrc;
    }
    if (caption && !caption.textContent) {
      caption.textContent = hasImages
        ? "같은 이야기를 영상으로 옮긴 판본입니다. 그림체는 컷 이미지판과 다릅니다."
        : "이번 화는 영상으로만 공개합니다.";
    }

    function setModeOnLinks(mode) {
      var box = document.getElementById("ep-end");
      if (!box) return;
      var links = box.querySelectorAll('a[href^="viewer.html"]');
      for (var i = 0; i < links.length; i += 1) {
        var href = links[i].getAttribute("href").replace(/&view=[a-z]+/, "");
        if (mode === "cuts") href += "&view=cuts";
        links[i].setAttribute("href", href);
      }
    }

    function rememberMode(mode) {
      try {
        var params = new URLSearchParams(window.location.search);
        if (mode === "cuts") params.set("view", "cuts");
        else params.delete("view");
        var query = params.toString();
        window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : ""));
      } catch (e) { /* 주소 변경이 안 되는 환경에서는 그냥 넘어감 */ }
    }

    function applyMode(mode) {
      if (!hasImages) mode = "video";
      var isVideo = mode === "video";
      cutsBox.hidden = isVideo;
      section.hidden = !isVideo;

      if (btnVideo) {
        btnVideo.classList.toggle("is-active", isVideo);
        btnVideo.setAttribute("aria-selected", isVideo ? "true" : "false");
      }
      if (btnCuts) {
        btnCuts.classList.toggle("is-active", !isVideo);
        btnCuts.setAttribute("aria-selected", isVideo ? "false" : "true");
      }

      if (isVideo) {
        /* 영상 모드로 들어올 때만 주소를 답니다(메타데이터만 먼저 받아 옵니다). */
        if (!videoEl.getAttribute("src")) videoEl.setAttribute("src", ep.video);
      } else if (typeof videoEl.pause === "function") {
        videoEl.pause();
      }

      setModeOnLinks(mode);
      rememberMode(mode);
    }

    if (btnVideo) btnVideo.addEventListener("click", function () { applyMode("video"); });
    if (btnCuts) btnCuts.addEventListener("click", function () { applyMode("cuts"); });

    applyMode(initialMode);
  }

  function renderEpisodeEnd(work, eps, index, mode) {
    var box = document.getElementById("ep-end");
    if (!box) return;

    var ep = eps[index];
    box.hidden = false;
    box.appendChild(el("p", "ep-end__hint", work.title + " · " + ep.n + "화 끝"));

    var nav = el("div", "ep-nav");

    /* 이전 화 */
    if (index > 0) {
      var prev = el("a", "btn", "← 이전 화");
      prev.href = viewerUrl(work.id, eps[index - 1].n, mode);
      prev.setAttribute("aria-label", eps[index - 1].n + "화 보기");
      nav.appendChild(prev);
    } else {
      var prevOff = el("button", "btn", "← 이전 화");
      prevOff.type = "button";
      prevOff.disabled = true;
      nav.appendChild(prevOff);
    }

    /* 다음 화 / 마지막 화 안내 */
    if (index < eps.length - 1) {
      var next = el("a", "btn btn--primary", "다음 화 →");
      next.href = viewerUrl(work.id, eps[index + 1].n, mode);
      next.setAttribute("aria-label", eps[index + 1].n + "화 보기");
      nav.appendChild(next);
    } else {
      nav.appendChild(el("p", "ep-nav__notice", "다음 화 준비 중"));
    }

    box.appendChild(nav);

    var toWork = el("a", "btn btn--ghost", "회차 목록으로");
    toWork.href = workUrl(work.id);
    box.appendChild(toWork);

    var toList = el("a", "btn btn--ghost", "작품 목록으로");
    toList.href = "index.html";
    box.appendChild(toList);
  }

  function showViewerError(title, hint) {
    var cutsBox = document.getElementById("cuts");
    var box = el("div", "cut--missing");
    box.appendChild(el("strong", null, title));
    box.appendChild(el("span", null, hint));
    cutsBox.appendChild(box);

    var epEnd = document.getElementById("ep-end");
    if (epEnd) {
      epEnd.hidden = false;
      var back = el("a", "btn btn--ghost", "목록으로");
      back.href = "index.html";
      epEnd.appendChild(back);
    }
  }

  /* ------------------------------ 진행률 · 단축키 ------------------------------ */

  function setupProgress() {
    var bar = document.getElementById("progress-bar");
    var wrap = document.getElementById("progress");
    if (!bar) return;

    var ticking = false;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - window.innerHeight;
      var ratio = scrollable > 0 ? window.scrollY / scrollable : 1;
      ratio = Math.max(0, Math.min(1, ratio));
      var percent = Math.round(ratio * 100);
      bar.style.width = percent + "%";
      if (wrap) wrap.setAttribute("aria-valuenow", String(percent));
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });

    window.addEventListener("resize", update, { passive: true });
    update();
  }

  function setupKeyNavigation(eps, index, work) {
    document.addEventListener("keydown", function (event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      var target = event.target;
      if (target && /^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(target.tagName)) return;

      if (event.key === "ArrowRight" && index < eps.length - 1) {
        window.location.href = viewerUrl(work.id, eps[index + 1].n);
      } else if (event.key === "ArrowLeft" && index > 0) {
        window.location.href = viewerUrl(work.id, eps[index - 1].n);
      }
    });
  }

  /* ------------------------------ 작품 상세 · 회차 목록 화면 ------------------------------ */

  function renderWork() {
    var listBox = document.getElementById("ep-list");
    if (!listBox) return;

    var footer = document.getElementById("work-footer");
    var brand = document.getElementById("work-site-title");
    if (brand) brand.textContent = DATA.siteTitle || "웹툰";
    if (footer) footer.textContent = DATA.siteTitle || "웹툰";

    if (!works.length) {
      showWorkError("등록된 작품이 없습니다.", "data.js 에 작품을 추가해 주세요.");
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var workId = params.get("work");
    var work = null;
    for (var i = 0; i < works.length; i += 1) {
      if (String(works[i].id) === String(workId)) { work = works[i]; break; }
    }
    if (!work) {
      showWorkError("작품을 찾을 수 없습니다.", "주소를 확인하거나 작품 목록으로 돌아가 주세요.");
      return;
    }

    var eps = sortedEpisodes(work);
    var first = eps.length ? eps[0] : null;
    var latest = eps.length ? eps[eps.length - 1] : null;

    document.title = (work.title || work.id) + " · " + (DATA.siteTitle || "웹툰");
    if (footer) footer.textContent = (DATA.siteTitle || "웹툰") + " · " + works.length + "개 작품";

    /* 표지 · 제목 · 화수 · 최신 갱신일 */
    var cover = document.getElementById("work-cover");
    if (cover) {
      cover.src = work.thumb || "";
      cover.alt = (work.title || work.id) + " 표지";
    }
    var titleEl = document.getElementById("work-title");
    if (titleEl) titleEl.textContent = work.title || work.id;

    var meta = document.getElementById("work-meta");
    if (meta) {
      meta.textContent = "";
      meta.appendChild(el("span", "badge badge--count", "총 " + eps.length + "화"));
      var updatedValue = work.updated || (latest && latest.date) || "";
      if (updatedValue) meta.appendChild(el("span", "work-hero__updated", "최신 갱신 " + formatDate(updatedValue)));
    }

    /* 작품 소개 · AI 그림 고지 */
    var descEl = document.getElementById("work-desc");
    if (descEl) {
      if (work.desc) descEl.textContent = work.desc;
      else descEl.hidden = true;
    }
    var notice = document.getElementById("work-notice");
    if (notice) {
      if (work.notice) { notice.textContent = work.notice; notice.hidden = false; }
      else notice.hidden = true;
    }

    /* 첫 화 보기 (대표 버튼) · 최신 화 보기 (2화 이상일 때만) */
    var firstBtn = document.getElementById("work-first");
    var latestBtn = document.getElementById("work-latest");
    var actions = document.getElementById("work-actions");
    if (first) {
      if (firstBtn) {
        firstBtn.href = viewerUrl(work.id, first.n);
        firstBtn.textContent = "첫 화 보기";
        firstBtn.setAttribute("aria-label", (work.title || work.id) + " 첫 화 보기");
      }
      if (latestBtn) {
        if (latest.n !== first.n) {
          latestBtn.href = viewerUrl(work.id, latest.n);
          latestBtn.textContent = "최신 " + latest.n + "화 보기";
          latestBtn.hidden = false;
        } else {
          latestBtn.hidden = true;
        }
      }
    } else if (actions) {
      actions.hidden = true;
    }

    var countEl = document.getElementById("ep-count");
    if (countEl) countEl.textContent = "전체 " + eps.length + "화";

    var sort = "asc";
    var ascBtn = document.getElementById("sort-asc");
    var descBtn = document.getElementById("sort-desc");

    function renderEpisodes() {
      listBox.textContent = "";
      var ordered = sort === "desc" ? eps.slice().reverse() : eps;
      ordered.forEach(function (ep) {
        var name = cleanEpisodeName(ep.title);
        var li = el("li", "ep-item");
        var row = el("a", "ep-row");
        row.href = viewerUrl(work.id, ep.n);
        row.setAttribute("aria-label", "제" + ep.n + "화" + (name ? " " + name : "") + " 보기");

        /* 썸네일: 회차에 thumb 가 있으면 그것, 없으면 첫 컷, 그것도 없으면 작품 표지 */
        var thumbBox = el("span", "ep-row__thumb");
        var src = (typeof ep.thumb === "string" && ep.thumb)
          ? ep.thumb
          : ((Array.isArray(ep.images) && ep.images.length) ? ep.images[0] : (work.thumb || ""));
        if (src) {
          var img = document.createElement("img");
          img.src = src;
          img.alt = "";
          img.loading = "lazy";
          img.decoding = "async";
          img.width = 150;
          img.height = 98;
          thumbBox.appendChild(img);
        }
        row.appendChild(thumbBox);

        var body = el("span", "ep-row__body");
        body.appendChild(el("span", "ep-row__title", "제" + ep.n + "화" + (name ? " · " + name : "")));
        if (ep.date) body.appendChild(el("span", "ep-row__date", formatDate(ep.date)));
        row.appendChild(body);

        row.appendChild(el("span", "ep-row__badge", "무료"));
        li.appendChild(row);
        listBox.appendChild(li);
      });
    }

    function setSort(next) {
      sort = next === "desc" ? "desc" : "asc";
      if (ascBtn) {
        ascBtn.classList.toggle("is-active", sort === "asc");
        ascBtn.setAttribute("aria-pressed", sort === "asc" ? "true" : "false");
      }
      if (descBtn) {
        descBtn.classList.toggle("is-active", sort === "desc");
        descBtn.setAttribute("aria-pressed", sort === "desc" ? "true" : "false");
      }
      renderEpisodes();
    }

    if (ascBtn) ascBtn.addEventListener("click", function () { setSort("asc"); });
    if (descBtn) descBtn.addEventListener("click", function () { setSort("desc"); });

    /* 기본은 1화부터 (처음 보는 독자가 1화를 먼저 보도록) */
    setSort("asc");
  }

  function showWorkError(title, hint) {
    var content = document.getElementById("work-content");
    var box = document.getElementById("work-error");
    if (content) content.hidden = true;
    if (!box) return;
    box.hidden = false;
    var titleEl = box.querySelector("strong");
    var hintEl = box.querySelector(".work-error__hint");
    if (titleEl) titleEl.textContent = title;
    if (hintEl) hintEl.textContent = hint;
  }

  /* ------------------------------ 시작 ------------------------------ */

  function start() {
    renderList();
    renderWork();
    renderViewer();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
