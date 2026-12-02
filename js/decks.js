/* Assembla les dues presentacions i els dos bancs de preguntes en una sola estructura. */
(function () {
  "use strict";

  const T5_SLIDES = [].concat(
    window.T5_SLIDES_A || [],
    window.T5_SLIDES_B || [],
    window.T5_SLIDES_C || [],
    window.T5_SLIDES_D || []
  );

  const T5_QUIZ_RAW = [].concat(
    window.T5_QUIZ_A || [],
    window.T5_QUIZ_B || [],
    window.T5_QUIZ_C || []
  );

  const T6_QUIZ_RAW = [].concat(
    window.QUIZ || [],
    window.QUIZ_EXTRA || []
  );

  const T5_BLOCS = {
    0: "Tema 5 · Taules",
    1: "Bloc 1 · Introducció a SQL",
    2: "Bloc 2 · Tipus de dades",
    3: "Bloc 3 · Bases de dades",
    4: "Bloc 4 · Creació de taules",
    5: "Bloc 5 · Camps calculats",
    6: "Bloc 6 · Modificar i eliminar",
    7: "Bloc 7 · Integritat referencial",
    8: "Bloc 8 · Scripts DDL"
  };

  const T6_BLOCS = {
    0: "Tema 6 · Índexs",
    1: "Bloc 1 · Per què necessitem índexs",
    2: "Bloc 2 · Índexs en general",
    3: "Bloc 3 · Índexs a MySQL 8",
    4: "Bloc 4 · Optimització de consultes"
  };

  // Les preguntes del Tema 5 fan servir claus curtes (b/q/o/a/w).
  function normalitzaT5(q) {
    return {
      deck: "tema5",
      bloc: q.b,
      q: q.q,
      options: q.o,
      correct: q.a,
      why: q.w
    };
  }

  // Les preguntes del Tema 6 admeten el format llarg i el curt (o/a/w).
  function normalitzaT6(q) {
    return {
      deck: "tema6",
      bloc: q.bloc,
      q: q.q,
      options: q.options || q.o,
      correct: q.correct != null ? q.correct : q.a,
      why: q.why || q.w
    };
  }

  const DECKS = {
    tema5: {
      id: "tema5",
      code: "T5",
      name: "Taules",
      full: "Tema 5 · Taules (DDL)",
      short: "Taules",
      desc: "Tipus de dades, CREATE TABLE, restriccions, camps calculats i integritat referencial.",
      slides: T5_SLIDES,
      blocks: T5_BLOCS,
      quiz: T5_QUIZ_RAW.map(normalitzaT5)
    },
    tema6: {
      id: "tema6",
      code: "T6",
      name: "Índexs",
      full: "Tema 6 · Índexs (DDL)",
      short: "Índexs",
      desc: "Arbre B+, selectivitat, índexs a InnoDB, EXPLAIN i optimització de consultes.",
      slides: window.SLIDES || [],
      blocks: T6_BLOCS,
      quiz: T6_QUIZ_RAW.map(normalitzaT6)
    }
  };

  window.DECKS = DECKS;
  window.DECK_ORDER = ["tema5", "tema6"];
  window.QUIZ_ALL = [].concat(DECKS.tema5.quiz, DECKS.tema6.quiz);
})();
