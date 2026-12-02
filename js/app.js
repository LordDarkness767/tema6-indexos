/* Lògica de la interfície: navegació de diapositives, selector de presentació i motor del test. */
(function () {
  "use strict";

  const DECKS = window.DECKS || {};
  const ORDER = window.DECK_ORDER || Object.keys(DECKS);
  const QUIZ_ALL = window.QUIZ_ALL || [];
  const LETTERS = ["A", "B", "C", "D"];

  const $ = (id) => document.getElementById(id);

  const state = {
    view: "slides",
    deck: ORDER[0] || "tema5",
    quizDeck: "tots",
    index: {}
  };
  ORDER.forEach((id) => { state.index[id] = 0; });

  /* ---------------------------------------------------------
     Vistes (pestanyes)
     --------------------------------------------------------- */
  const tabs = Array.from(document.querySelectorAll(".tab"));
  const views = {
    slides: $("view-slides"),
    quiz: $("view-quiz")
  };

  function syncHash() {
    if (state.view === "quiz") {
      history.replaceState(null, "", "#test/" + state.quizDeck);
    } else {
      const idx = state.index[state.deck] || 0;
      history.replaceState(null, "", "#" + state.deck + "/slide-" + (idx + 1));
    }
  }

  function showView(name, opts) {
    if (!views[name]) return;
    state.view = name;
    Object.entries(views).forEach(([k, el]) => el.classList.toggle("is-active", k === name));
    tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.view === name));
    if (!opts || !opts.skipHash) syncHash();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => showView(tab.dataset.view));
  });

  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (!go) return;
    e.preventDefault();
    if (go.dataset.go === "quiz") {
      setQuizDeck(state.deck);
    }
    showView(go.dataset.go);
  });

  /* ---------------------------------------------------------
     Selector de presentació
     --------------------------------------------------------- */
  const deckSwitchEl = $("deck-switch");

  function renderDeckSwitch() {
    deckSwitchEl.innerHTML = "";
    ORDER.forEach((id) => {
      const d = DECKS[id];
      if (!d) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "deck-pill" + (state.deck === id ? " is-active" : "");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", state.deck === id ? "true" : "false");
      b.innerHTML =
        '<span class="pill-code">' + d.code + "</span>" +
        '<span class="pill-txt"><strong>' + d.name + "</strong>" +
        "<small>" + d.slides.length + " diapositives</small></span>";
      b.addEventListener("click", () => {
        setDeck(id);
        syncHash();
      });
      deckSwitchEl.appendChild(b);
    });
  }

  function setDeck(id) {
    if (!DECKS[id]) return;
    state.deck = id;
    document.documentElement.dataset.deck = id;
    renderDeckSwitch();
    renderDots();
    renderSlide();
  }

  /* ---------------------------------------------------------
     Diapositives
     --------------------------------------------------------- */
  const slideEl = $("slide");
  const badgeEl = $("slide-bloc");
  const counterEl = $("slide-counter");
  const barEl = $("progress-bar");
  const dotsEl = $("dots");
  const prevBtn = $("prev");
  const nextBtn = $("next");

  function currentDeck() {
    return DECKS[state.deck] || { slides: [], blocks: {} };
  }

  function renderDots() {
    const { slides } = currentDeck();
    dotsEl.innerHTML = "";
    slides.forEach((s, i) => {
      const b = document.createElement("button");
      b.className = "dot" + (s.kind === "bloc" ? " is-bloc" : "");
      b.type = "button";
      b.title = "Diapositiva " + (i + 1) + " · " + (s.title || "");
      b.addEventListener("click", () => goToSlide(i));
      dotsEl.appendChild(b);
    });
  }

  function renderSlide() {
    const deck = currentDeck();
    const slides = deck.slides;
    if (!slides.length) return;

    const i = Math.max(0, Math.min(slides.length - 1, state.index[state.deck] || 0));
    state.index[state.deck] = i;
    const s = slides[i];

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

    badgeEl.textContent = deck.blocks[s.bloc] || deck.full;
    counterEl.textContent = i + 1 + " / " + slides.length;
    barEl.style.width = ((i + 1) / slides.length) * 100 + "%";

    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === slides.length - 1;

    Array.from(dotsEl.children).forEach((d, k) => {
      d.classList.toggle("is-current", k === i);
    });

    if (state.view === "slides") syncHash();
  }

  function goToSlide(i) {
    const total = currentDeck().slides.length;
    state.index[state.deck] = Math.max(0, Math.min(total - 1, i));
    renderSlide();
  }

  prevBtn.addEventListener("click", () => goToSlide((state.index[state.deck] || 0) - 1));
  nextBtn.addEventListener("click", () => goToSlide((state.index[state.deck] || 0) + 1));

  document.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

    if (state.view === "slides") {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToSlide((state.index[state.deck] || 0) - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToSlide((state.index[state.deck] || 0) + 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToSlide(currentDeck().slides.length - 1);
      }
      return;
    }

    // Dreceres durant el test
    if (playPanel.hidden) return;
    const options = Array.from(optionsEl.children);
    if (/^[1-4]$/.test(e.key)) {
      const opt = options[Number(e.key) - 1];
      if (opt && !opt.disabled) opt.click();
    } else if (/^[a-dA-D]$/.test(e.key)) {
      const opt = options[LETTERS.indexOf(e.key.toUpperCase())];
      if (opt && !opt.disabled) opt.click();
    } else if (e.key === "Enter" && !nextBtnQuiz.hidden) {
      e.preventDefault();
      nextBtnQuiz.click();
    }
  });

  /* ---------------------------------------------------------
     Test: selector de deck
     --------------------------------------------------------- */
  const startPanel = $("quiz-start");
  const playPanel = $("quiz-play");
  const resultPanel = $("quiz-result");
  const beginBtn = $("quiz-begin");
  const shuffleBox = $("shuffle");
  const countSelect = $("quiz-count");
  const progressText = $("quiz-progress-text");
  const scoreEl = $("quiz-score");
  const quizBar = $("quiz-bar");
  const deckEl = $("quiz-deck");
  const blocEl = $("quiz-bloc");
  const questionEl = $("quiz-q");
  const optionsEl = $("quiz-options");
  const feedbackEl = $("quiz-feedback");
  const feedbackTitle = $("quiz-feedback-title");
  const feedbackWhy = $("quiz-feedback-why");
  const nextBtnQuiz = $("quiz-next");
  const restartBtn = $("quiz-restart");
  const quizDecksEl = $("quiz-decks");

  $("quiz-total-start").textContent = QUIZ_ALL.length;

  function quizPool() {
    if (state.quizDeck === "tots") return QUIZ_ALL;
    return DECKS[state.quizDeck] ? DECKS[state.quizDeck].quiz : [];
  }

  function quizDeckLabel() {
    if (state.quizDeck === "tots") return "Tots dos temes";
    return DECKS[state.quizDeck] ? DECKS[state.quizDeck].full : "Test";
  }

  function renderQuizDecks() {
    quizDecksEl.innerHTML = "";

    const options = ORDER.map((id) => ({
      id,
      title: "Tema " + (id === "tema5" ? "5" : "6") + " · " + DECKS[id].name,
      count: DECKS[id].quiz.length,
      desc: DECKS[id].desc
    }));
    options.push({
      id: "tots",
      title: "Tots dos temes",
      count: QUIZ_ALL.length,
      desc: "Barreja preguntes de Taules i d'Índexs en un sol test."
    });

    options.forEach((opt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "choice" + (state.quizDeck === opt.id ? " is-active" : "");
      b.setAttribute("aria-pressed", state.quizDeck === opt.id ? "true" : "false");
      b.innerHTML =
        '<span class="choice-top"><strong>' + opt.title + "</strong>" +
        "<em>" + opt.count + " preguntes</em></span>" +
        '<span class="choice-desc">' + opt.desc + "</span>";
      b.addEventListener("click", () => setQuizDeck(opt.id));
      quizDecksEl.appendChild(b);
    });

    $("quiz-meta-deck").textContent = quizDeckLabel();
    renderCountOptions();
  }

  function renderCountOptions() {
    const total = quizPool().length;
    const previous = countSelect.value || "all";
    const values = [10, 25, 50].filter((n) => n < total);
    values.push("all");

    countSelect.innerHTML = values
      .map((v) => {
        const label = v === "all" ? "Totes (" + total + ")" : v + " preguntes";
        return '<option value="' + v + '">' + label + "</option>";
      })
      .join("");

    countSelect.value = values.map(String).includes(previous)
      ? previous
      : "all";
  }

  function setQuizDeck(id) {
    if (id !== "tots" && !DECKS[id]) return;
    state.quizDeck = id;
    Array.from(quizDecksEl.children).forEach((b, i) => {
      const ids = ORDER.concat("tots");
      const active = ids[i] === id;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
    $("quiz-meta-deck").textContent = quizDeckLabel();
    renderCountOptions();
    if (state.view === "quiz") syncHash();
  }

  /* ---------------------------------------------------------
     Test: motor
     --------------------------------------------------------- */
  let session = null;

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function startQuiz() {
    const pool = quizPool().slice();
    if (!pool.length) return;
    if (shuffleBox.checked) shuffleArray(pool);

    const wanted = countSelect.value;
    const questions = wanted === "all" ? pool : pool.slice(0, Number(wanted));

    session = { questions, pos: 0, score: 0, wrong: [], answered: false };

    startPanel.hidden = true;
    resultPanel.hidden = true;
    playPanel.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderQuestion();
  }

  function renderQuestion() {
    const q = session.questions[session.pos];
    session.answered = false;

    progressText.textContent = "Pregunta " + (session.pos + 1) + " de " + session.questions.length;
    scoreEl.textContent = session.score + (session.score === 1 ? " encert" : " encerts");
    quizBar.style.width = (session.pos / session.questions.length) * 100 + "%";

    const deck = DECKS[q.deck];
    deckEl.textContent = deck ? deck.full : "";
    blocEl.textContent = (deck && deck.blocks[q.bloc]) || "Pregunta";
    questionEl.textContent = q.q;

    optionsEl.innerHTML = "";
    q.options.forEach((text, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option";
      const key = document.createElement("span");
      key.className = "key";
      key.textContent = LETTERS[i];
      const label = document.createElement("span");
      label.textContent = text;
      btn.append(key, label);
      btn.addEventListener("click", () => answer(i, q));
      optionsEl.appendChild(btn);
    });

    feedbackEl.hidden = true;
    feedbackEl.className = "feedback";
    nextBtnQuiz.hidden = true;
    nextBtnQuiz.textContent =
      session.pos === session.questions.length - 1 ? "Veure resultat →" : "Següent →";
  }

  function answer(choice, q) {
    if (session.answered) return;
    session.answered = true;

    const buttons = Array.from(optionsEl.children);
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.correct) b.classList.add("is-correct");
      if (i === choice && choice !== q.correct) b.classList.add("is-wrong");
    });

    const ok = choice === q.correct;
    if (ok) {
      session.score += 1;
      scoreEl.textContent = session.score + (session.score === 1 ? " encert" : " encerts");
      feedbackEl.className = "feedback is-ok";
      feedbackTitle.textContent = "Correcte!";
    } else {
      session.wrong.push({ q, choice });
      feedbackEl.className = "feedback is-no";
      feedbackTitle.textContent = "Incorrecte. La resposta és " + LETTERS[q.correct] + ".";
    }

    feedbackWhy.textContent = q.why;
    feedbackEl.hidden = false;
    nextBtnQuiz.hidden = false;
    nextBtnQuiz.focus({ preventScroll: true });
  }

  nextBtnQuiz.addEventListener("click", () => {
    if (!session || !session.answered) return;
    session.pos += 1;
    if (session.pos >= session.questions.length) {
      showResult();
    } else {
      renderQuestion();
      questionEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  function showResult() {
    playPanel.hidden = true;
    resultPanel.hidden = false;

    const total = session.questions.length;
    const pct = total ? Math.round((session.score / total) * 100) : 0;

    $("result-score").textContent = session.score;
    $("result-total").textContent = "/ " + total;
    document.querySelector(".score-ring").style.setProperty("--pct", pct + "%");

    let title, msg;
    if (pct >= 90) {
      title = "Excel·lent!";
      msg = "Domines el temari. Fes una passada ràpida pels errors i prova l'altre tema.";
    } else if (pct >= 75) {
      title = "Molt bé!";
      msg = "Tens la base clara. Revisa les preguntes fallades i repeteix el test.";
    } else if (pct >= 50) {
      title = "Vas pel bon camí";
      msg = "Torna a les diapositives dels blocs on has fallat i prova-ho de nou.";
    } else {
      title = "Cal repassar";
      msg = "Llegeix amb calma les diapositives i fes el test per blocs més petits.";
    }
    $("result-title").textContent = title;
    $("result-msg").textContent = msg + " (" + pct + "% d'encerts)";

    const review = $("result-review");
    review.innerHTML = "";
    if (session.wrong.length === 0) {
      review.innerHTML =
        '<div class="review-item is-perfect"><p class="rq">Cap error. Enhorabona!</p></div>';
    } else {
      session.wrong.forEach(({ q }) => {
        const deck = DECKS[q.deck];
        const label = deck
          ? deck.code + " · " + ((deck.blocks && deck.blocks[q.bloc]) || "")
          : "";
        const div = document.createElement("div");
        div.className = "review-item";

        const deckLine = document.createElement("p");
        deckLine.className = "review-deck";
        deckLine.textContent = label;

        const question = document.createElement("p");
        question.className = "rq";
        question.textContent = q.q;

        const answer = document.createElement("p");
        answer.className = "ra";
        answer.append(document.createTextNode("Resposta correcta: "));
        const strong = document.createElement("b");
        strong.textContent = q.options[q.correct];
        answer.append(strong, document.createElement("br"), document.createTextNode(q.why));

        div.append(deckLine, question, answer);
        review.appendChild(div);
      });
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  beginBtn.addEventListener("click", startQuiz);
  restartBtn.addEventListener("click", () => {
    resultPanel.hidden = true;
    startPanel.hidden = false;
    renderQuizDecks();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------------------------------------------------------
     Hash routing
     --------------------------------------------------------- */
  function clampIndex(deckId, n) {
    const total = DECKS[deckId] ? DECKS[deckId].slides.length : 0;
    return Math.max(0, Math.min(Math.max(total - 1, 0), n));
  }

  function readHash() {
    const h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (!h) return;

    if (h === "test") {
      state.view = "quiz";
      state.quizDeck = "tots";
      return;
    }
    if (h.indexOf("test/") === 0) {
      const id = h.slice(5);
      if (id === "tots" || DECKS[id]) {
        state.view = "quiz";
        state.quizDeck = id;
      }
      return;
    }

    let m = h.match(/^([a-z0-9]+)\/slide-(\d+)$/);
    if (m && DECKS[m[1]]) {
      state.view = "slides";
      state.deck = m[1];
      state.index[m[1]] = clampIndex(m[1], parseInt(m[2], 10) - 1);
      return;
    }

    // Compatibilitat amb els enllaços antics (#slide-12, sense tema).
    m = h.match(/^slide-(\d+)$/);
    if (m) {
      state.view = "slides";
      state.deck = DECKS.tema6 ? "tema6" : state.deck;
      state.index[state.deck] = clampIndex(state.deck, parseInt(m[1], 10) - 1);
    }
  }

  window.addEventListener("hashchange", () => {
    readHash();
    document.documentElement.dataset.deck = state.deck;
    renderDeckSwitch();
    renderDots();
    renderSlide();
    if (state.view === "quiz") {
      // Un enllaç directe al test sempre comença a la pantalla inicial.
      session = null;
      playPanel.hidden = true;
      resultPanel.hidden = true;
      startPanel.hidden = false;
      showView("quiz", { skipHash: true });
      setQuizDeck(state.quizDeck);
    } else {
      showView("slides", { skipHash: true });
    }
  });

  /* ---------------------------------------------------------
     Arrencada
     --------------------------------------------------------- */
  readHash();
  document.documentElement.dataset.deck = state.deck;

  renderDeckSwitch();
  renderQuizDecks();
  renderDots();
  renderSlide();

  showView(state.view, { skipHash: true });
  syncHash();
})();
