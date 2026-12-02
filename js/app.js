/* Lògica de la interfície: navegació de diapositives i motor del test. */
(function () {
  "use strict";

  const SLIDES = window.SLIDES || [];
  const QUIZ = window.QUIZ || [];
  const BLOCS = {
    1: "Bloc 1 · Per què necessitem índexs",
    2: "Bloc 2 · Índexs en general",
    3: "Bloc 3 · Índexs a MySQL 8",
    4: "Bloc 4 · Optimització de consultes"
  };

  /* ---------------------------------------------------------
     Vistes (pestanyes)
     --------------------------------------------------------- */
  const tabs = Array.from(document.querySelectorAll(".tab"));
  const views = {
    slides: document.getElementById("view-slides"),
    quiz: document.getElementById("view-quiz")
  };

  function showView(name) {
    Object.entries(views).forEach(([k, el]) => el.classList.toggle("is-active", k === name));
    tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.view === name));
    if (name === "slides") {
      history.replaceState(null, "", "#slide-" + (slideIndex + 1));
    } else {
      history.replaceState(null, "", "#test");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => showView(tab.dataset.view));
  });

  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) {
      e.preventDefault();
      showView(go.dataset.go);
    }
  });

  /* ---------------------------------------------------------
     Diapositives
     --------------------------------------------------------- */
  const slideEl = document.getElementById("slide");
  const badgeEl = document.getElementById("slide-bloc");
  const counterEl = document.getElementById("slide-counter");
  const barEl = document.getElementById("progress-bar");
  const dotsEl = document.getElementById("dots");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");

  let slideIndex = 0;

  // Dots
  SLIDES.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = "dot" + (s.kind === "bloc" ? " is-bloc" : "");
    b.type = "button";
    b.title = "Diapositiva " + (i + 1) + " · " + (s.title || "");
    b.addEventListener("click", () => goToSlide(i));
    dotsEl.appendChild(b);
  });

  function renderSlide() {
    const s = SLIDES[slideIndex];
    if (!s) return;

    let cls = "slide";
    if (s.kind === "cover") cls += " cover";
    if (s.kind === "bloc") cls += " bloc";
    slideEl.className = cls;

    if (s.kind === "bloc") {
      slideEl.innerHTML =
        '<div class="bloc-num">' + s.blocNum + "</div>" +
        "<h2>" + s.title + "</h2>" +
        s.html;
    } else {
      slideEl.innerHTML = s.html;
    }

    badgeEl.textContent = BLOCS[s.bloc] || "Tema 6 · Índexos";
    counterEl.textContent = slideIndex + 1 + " / " + SLIDES.length;
    barEl.style.width = ((slideIndex + 1) / SLIDES.length) * 100 + "%";

    prevBtn.disabled = slideIndex === 0;
    nextBtn.disabled = slideIndex === SLIDES.length - 1;

    Array.from(dotsEl.children).forEach((d, i) => {
      d.classList.toggle("is-current", i === slideIndex);
    });

    history.replaceState(null, "", "#slide-" + (slideIndex + 1));
  }
  function goToSlide(i) {
    slideIndex = Math.max(0, Math.min(SLIDES.length - 1, i));
    renderSlide();
  }

  prevBtn.addEventListener("click", () => goToSlide(slideIndex - 1));
  nextBtn.addEventListener("click", () => goToSlide(slideIndex + 1));

  document.addEventListener("keydown", (e) => {
    if (!views.slides.classList.contains("is-active")) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(slideIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(slideIndex + 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goToSlide(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goToSlide(SLIDES.length - 1);
    }
  });

  /* ---------------------------------------------------------
     Test
     --------------------------------------------------------- */
  const startPanel = document.getElementById("quiz-start");
  const playPanel = document.getElementById("quiz-play");
  const resultPanel = document.getElementById("quiz-result");
  const beginBtn = document.getElementById("quiz-begin");
  const shuffleBox = document.getElementById("shuffle");
  const progressText = document.getElementById("quiz-progress-text");
  const scoreEl = document.getElementById("quiz-score");
  const quizBar = document.getElementById("quiz-bar");
  const blocEl = document.getElementById("quiz-bloc");
  const questionEl = document.getElementById("quiz-q");
  const optionsEl = document.getElementById("quiz-options");
  const feedbackEl = document.getElementById("quiz-feedback");
  const feedbackTitle = document.getElementById("quiz-feedback-title");
  const feedbackWhy = document.getElementById("quiz-feedback-why");
  const nextBtnQuiz = document.getElementById("quiz-next");
  const restartBtn = document.getElementById("quiz-restart");

  document.getElementById("quiz-total-start").textContent = QUIZ.length;

  const LETTERS = ["A", "B", "C", "D"];

  let order = [];
  let pos = 0;
  let score = 0;
  let answered = false;
  let wrong = [];

  function startQuiz() {
    order = QUIZ.map((_, i) => i);
    if (shuffleBox.checked) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    }
    pos = 0;
    score = 0;
    wrong = [];
    startPanel.hidden = true;
    resultPanel.hidden = true;
    playPanel.hidden = false;
    renderQuestion();
  }

  function renderQuestion() {
    const q = QUIZ[order[pos]];
    answered = false;

    progressText.textContent = "Pregunta " + (pos + 1) + " de " + order.length;
    scoreEl.textContent = score + (score === 1 ? " encert" : " encerts");
    quizBar.style.width = (pos / order.length) * 100 + "%";
    blocEl.textContent = "Bloc " + q.bloc;
    questionEl.textContent = q.q;

    optionsEl.innerHTML = "";
    q.options.forEach((text, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option";
      btn.innerHTML = '<span class="key">' + LETTERS[i] + "</span><span>" + text + "</span>";
      btn.addEventListener("click", () => answer(i, q));
      optionsEl.appendChild(btn);
    });

    feedbackEl.hidden = true;
    feedbackEl.className = "feedback";
    nextBtnQuiz.hidden = true;
    nextBtnQuiz.textContent = pos === order.length - 1 ? "Veure resultat →" : "Següent →";
  }

  function answer(choice, q) {
    if (answered) return;
    answered = true;

    const buttons = Array.from(optionsEl.children);
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.correct) b.classList.add("is-correct");
      if (i === choice && choice !== q.correct) b.classList.add("is-wrong");
    });

    const ok = choice === q.correct;
    if (ok) {
      score += 1;
      scoreEl.textContent = score + (score === 1 ? " encert" : " encerts");
      feedbackEl.className = "feedback is-ok";
      feedbackTitle.textContent = "Correcte!";
    } else {
      wrong.push({ q, choice });
      feedbackEl.className = "feedback is-no";
      feedbackTitle.textContent = "Incorrecte. La resposta és " + LETTERS[q.correct] + ".";
    }

    feedbackWhy.textContent = q.why;
    feedbackEl.hidden = false;
    nextBtnQuiz.hidden = false;
  }

  nextBtnQuiz.addEventListener("click", () => {
    if (!answered) return;
    pos += 1;
    if (pos >= order.length) {
      showResult();
    } else {
      renderQuestion();
    }
  });

  function showResult() {
    playPanel.hidden = true;
    resultPanel.hidden = false;

    const total = order.length;
    const pct = Math.round((score / total) * 100);

    document.getElementById("result-score").textContent = score;
    document.getElementById("result-total").textContent = "/ " + total;

    const ring = document.querySelector(".score-ring");
    ring.style.setProperty("--pct", pct + "%");

    let title, msg;
    if (pct >= 90) {
      title = "Excel·lent!";
      msg = "Domines el tema. Repassa igualment els casos on l'índex no s'usa.";
    } else if (pct >= 75) {
      title = "Molt bé!";
      msg = "Tens la base clara. Revisa les preguntes fallades i fes una segona passada.";
    } else if (pct >= 50) {
      title = "Vas pel bon camí";
      msg = "Repassa el bloc 2 (tipus i selectivitat) i el bloc 3 (EXPLAIN i InnoDB).";
    } else {
      title = "Cal repassar";
      msg = "Torna a les diapositives, especialment la regla del prefix esquerre i els casos on l'índex no serveix.";
    }
    document.getElementById("result-title").textContent = title;
    document.getElementById("result-msg").textContent = msg + " (" + pct + "% d'encerts)";

    const review = document.getElementById("result-review");
    review.innerHTML = "";
    if (wrong.length === 0) {
      review.innerHTML = '<div class="review-item" style="border-left-color:var(--green);background:var(--green-bg)"><p class="rq">Cap error. Enhorabona!</p></div>';
    } else {
      wrong.forEach(({ q }) => {
        const div = document.createElement("div");
        div.className = "review-item";
        div.innerHTML =
          '<p class="rq">' + q.q + "</p>" +
          '<p class="ra">Resposta correcta: <b>' + q.options[q.correct] + "</b><br>" + q.why + "</p>";
        review.appendChild(div);
      });
    }
  }

  beginBtn.addEventListener("click", startQuiz);
  restartBtn.addEventListener("click", () => {
    resultPanel.hidden = true;
    startPanel.hidden = false;
  });

  /* ---------------------------------------------------------
     Arrencada
     --------------------------------------------------------- */
  const hash = location.hash || "";
  if (hash === "#test") {
    showView("quiz");
  } else {
    const m = hash.match(/^#slide-(\d+)$/);
    if (m) slideIndex = Math.max(0, Math.min(SLIDES.length - 1, parseInt(m[1], 10) - 1));
    showView("slides");
    renderSlide();
  }
})();
