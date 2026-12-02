/* Preguntes del test. Cada resposta porta una explicació breu. */
window.QUIZ = [
  // ---------------- BLOC 1 ----------------
  {
    bloc: 1,
    q: "En quina fase d'execució d'una consulta SQL actuen els índexs?",
    options: ["PARSE", "OPTIMIZE", "EXECUTE", "COMMIT"],
    correct: 1,
    why: "L'optimitzador (OPTIMIZE) decideix el pla d'execució. Si hi ha un índex adequat, el pot escollir; si no n'hi ha, no té alternativa."
  },
  {
    bloc: 1,
    q: "Què fa el SGBD si filtres per una columna sense índex en una taula gran?",
    options: [
      "Llegeix tota la taula (full table scan)",
      "Fa servir sempre la clau primària",
      "Crea un índex temporal automàticament",
      "Retorna un error"
    ],
    correct: 0,
    why: "Sense índex ha de recórrer totes les files i el cost creix amb la mida de la taula."
  },
  {
    bloc: 1,
    q: "Per què un índex acelera tant una cerca?",
    options: [
      "Perquè comprimeix les files",
      "Perquè és una estructura ordenada a part que evita recórrer tota la taula",
      "Perquè desa les dades a la memòria RAM sempre",
      "Perquè elimina les files duplicades"
    ],
    correct: 1,
    why: "Un índex és una estructura auxiliar ordenada amb punters a les files: es baixa per un arbre de pocs nivells en lloc de llegir-ho tot."
  },

  // ---------------- BLOC 2 ----------------
  {
    bloc: 2,
    q: "Quina estructura fan servir per defecte la majoria de SGBD per als índexs?",
    options: ["Taula hash", "Arbre B+", "Llista enllaçada", "Fitxer pla"],
    correct: 1,
    why: "MySQL, SQL Server, PostgreSQL i Oracle fan servir arbres B+ com a estructura d'índex per defecte."
  },
  {
    bloc: 2,
    q: "Quants índexs clusteritzats pot tenir una taula?",
    options: ["Cap", "Un", "Tants com columnes", "Dos"],
    correct: 1,
    why: "El clusteritzat determina l'ordre físic de les files, i només n'hi pot haver un per taula."
  },
  {
    bloc: 2,
    q: "A PostgreSQL, quants índexs clusteritzats es mantenen?",
    options: ["Un per taula", "Tants com vulguis", "Cap", "Només la PK"],
    correct: 2,
    why: "PostgreSQL no manté cap índex clusteritzat; l'ordre CLUSTER només ordena la taula un cop."
  },
  {
    bloc: 2,
    q: "Un índex UNIQUE, admet valors NULL?",
    options: [
      "No, mai",
      "Sí; quants n'admet depèn del SGBD",
      "Només un, sempre",
      "Només si és la clau primària"
    ],
    correct: 1,
    why: "MySQL, PostgreSQL i Oracle n'admeten diversos; SQL Server només n'admet un."
  },
  {
    bloc: 2,
    q: "Amb l'índex (cognom, nom, ciutat), quina consulta NO el pot aprofitar?",
    options: [
      "WHERE cognom = 'Puig'",
      "WHERE cognom = 'Puig' AND nom = 'Anna'",
      "WHERE nom = 'Anna'",
      "WHERE cognom = 'Puig' AND nom = 'Anna' AND ciutat = 'Vic'"
    ],
    correct: 2,
    why: "Cal complir la regla del prefix esquerre: si falta la primera columna (cognom), l'índex no es pot usar."
  },
  {
    bloc: 2,
    q: "Amb l'índex (cognom, nom, ciutat), què passa amb WHERE cognom = 'Puig' AND ciutat = 'Vic'?",
    options: [
      "Usa l'índex complet",
      "No usa cap índex",
      "L'usa només parcialment (per cognom)",
      "Dona error de sintaxi"
    ],
    correct: 2,
    why: "Aprofita cognom, però no pot saltar-se nom per arribar a ciutat."
  },
  {
    bloc: 2,
    q: "Què és un índex cobert (covering index)?",
    options: [
      "Un índex que conté totes les columnes que necessita la consulta",
      "Un índex clusteritzat sobre la PK",
      "Un índex que ocupa tota la taula",
      "Un índex de text complet"
    ],
    correct: 0,
    why: "El SGBD respon només amb l'índex, sense llegir la taula; EXPLAIN ho mostra amb Using index."
  },
  {
    bloc: 2,
    q: "Com es calcula la selectivitat d'una columna?",
    options: [
      "Files ÷ cardinalitat",
      "Cardinalitat ÷ nombre de files",
      "Files × nombre de columnes",
      "Valors NULL ÷ files"
    ],
    correct: 1,
    why: "Selectivitat = cardinalitat (valors diferents) ÷ nombre de files. Va de 0 a 1."
  },
  {
    bloc: 2,
    q: "Una selectivitat propera a 1 indica…",
    options: [
      "Molts valors repetits",
      "Pocs valors diferents",
      "Molts valors diferents: l'índex és més útil",
      "Que l'índex és inútil"
    ],
    correct: 2,
    why: "Com més selectiva és la columna, menys files retorna cada valor i més rendible és l'índex."
  },
  {
    bloc: 2,
    q: "Quin és el principal inconvenient d'un índex?",
    options: [
      "Ocupa espai",
      "Alenteix INSERT, UPDATE i DELETE",
      "No serveix per ORDER BY",
      "Impedeix fer JOIN"
    ],
    correct: 1,
    why: "Cada escriptura obliga a actualitzar tots els índexs de la taula, per això no s'indexa «per si de cas»."
  },
  {
    bloc: 2,
    q: "Quin d'aquests predicats NO aprofita un índex B+ sobre la columna?",
    options: [
      "WHERE data >= '2025-01-01'",
      "WHERE nom LIKE 'Ma%'",
      "WHERE YEAR(data) = 2025",
      "WHERE preu > 100"
    ],
    correct: 2,
    why: "Una funció sobre la columna (YEAR) invalida l'índex. Alternativa: WHERE data >= '2025-01-01' AND data < '2026-01-01'."
  },

  // ---------------- BLOC 3 ----------------
  {
    bloc: 3,
    q: "A InnoDB, què guarden els índexs secundaris?",
    options: [
      "Un punter físic a la fila",
      "La clau primària (PK)",
      "Res, només la clau de l'índex",
      "Un rowid de 8 bytes"
    ],
    correct: 1,
    why: "A InnoDB les dades viuen dins de l'índex clusteritzat de la PK, i cada índex secundari guarda la PK."
  },
  {
    bloc: 3,
    q: "Si una taula InnoDB no té PK ni cap UNIQUE NOT NULL, què fa?",
    options: [
      "No deixa crear la taula",
      "Crea una clau oculta de 6 bytes",
      "Usa la primera columna com a PK",
      "Crea un índex FULLTEXT"
    ],
    correct: 1,
    why: "InnoDB genera una clau interna de 6 bytes. Per això convé definir sempre una PK curta."
  },
  {
    bloc: 3,
    q: "Quins índexs crea MySQL automàticament?",
    options: ["Només la PK", "PK, UNIQUE i FK", "Només les FK", "Cap"],
    correct: 1,
    why: "En definir PK, UNIQUE o FOREIGN KEY, MySQL crea l'índex corresponent si cal."
  },
  {
    bloc: 3,
    q: "Per indexar una columna TEXT o BLOB cal…",
    options: [
      "Un índex normal",
      "Un índex de prefix (N caràcters)",
      "Un índex HASH",
      "Un índex invisible"
    ],
    correct: 1,
    why: "TEXT i BLOB exigeixen índex de prefix, per exemple email(20). A més, un índex de prefix no pot ser cobert."
  },
  {
    bloc: 3,
    q: "Quina és la sintaxi correcta d'un índex funcional sobre YEAR(data)?",
    options: [
      "CREATE INDEX i ON t(YEAR(data));",
      "CREATE INDEX i ON t((YEAR(data)));",
      "CREATE FUNCTIONAL INDEX i ON t(data);",
      "CREATE INDEX i ON t(YEAR data);"
    ],
    correct: 1,
    why: "Els dobles parèntesis són obligatoris: ((YEAR(data)))."
  },
  {
    bloc: 3,
    q: "Es pot fer invisible una PRIMARY KEY?",
    options: [
      "Sí, amb ALTER INDEX ... INVISIBLE",
      "No",
      "Només a MySQL 8.0.13",
      "Només si és UNIQUE"
    ],
    correct: 1,
    why: "Una PRIMARY KEY no pot ser invisible. Un índex invisible, en canvi, es continua actualitzant a cada INSERT/UPDATE."
  },
  {
    bloc: 3,
    q: "FULLTEXT serveix per…",
    options: [
      "Ordenar resultats",
      "Buscar paraules dins de textos llargs",
      "Fer JOIN entre taules",
      "Comprimir la taula"
    ],
    correct: 1,
    why: "És un índex invertit per paraules; s'usa amb MATCH(...) AGAINST(...), on LIKE '%paraula%' no pot usar un B+."
  },
  {
    bloc: 3,
    q: "A InnoDB, USING HASH…",
    options: [
      "Crea un índex hash",
      "S'ignora i es crea un BTREE",
      "Dona error",
      "Només funciona en taules MEMORY"
    ],
    correct: 1,
    why: "InnoDB només fa BTREE; USING HASH s'ignora. Els HASH existeixen a taules MEMORY (i NDB)."
  },
  {
    bloc: 3,
    q: "A EXPLAIN, type = ALL significa…",
    options: ["Accés per PK", "Recorre tot l'índex", "Full table scan", "Accés per rang"],
    correct: 2,
    why: "ALL és el pitjor: llegeix tota la taula. El millor és const/eq_ref, després ref i range."
  },
  {
    bloc: 3,
    q: "Què fa EXPLAIN ANALYZE?",
    options: [
      "Només estima el cost",
      "Executa la consulta i mostra temps reals",
      "Crea l'índex",
      "Esborra les estadístiques"
    ],
    correct: 1,
    why: "EXPLAIN només estima; EXPLAIN ANALYZE executa el pla i dona temps reals."
  },
  {
    bloc: 3,
    q: "Com es canvien les columnes d'un índex a MySQL?",
    options: [
      "ALTER INDEX ... COLUMNS",
      "No es pot: cal DROP + CREATE",
      "MODIFY INDEX",
      "UPDATE INDEX"
    ],
    correct: 1,
    why: "No hi ha ALTER INDEX per canviar columnes; es fa DROP INDEX + ADD INDEX, millor en una sola sentència. ALTER INDEX només canvia la visibilitat."
  },
  {
    bloc: 3,
    q: "ANALYZE TABLE serveix per…",
    options: [
      "Esborrar índexs no usats",
      "Recalcular les estadístiques (cardinalitat)",
      "Reconstruir la taula",
      "Veure el pla d'execució"
    ],
    correct: 1,
    why: "Actualitza les estadístiques que fa servir l'optimitzador; útil després de càrregues massives."
  },

  // ---------------- BLOC 4 ----------------
  {
    bloc: 4,
    q: "Una condició de filtre sobre una columna, on ha d'anar?",
    options: [
      "A HAVING",
      "A WHERE, per filtrar abans d'agrupar",
      "És igual, el resultat és el mateix",
      "Al SELECT"
    ],
    correct: 1,
    why: "WHERE filtra abans d'agrupar i pot usar índexs; HAVING és per a condicions sobre agregats."
  },
  {
    bloc: 4,
    q: "Per què convé evitar SELECT *?",
    options: [
      "Només per estètica",
      "Permet índexs coberts i mou menys dades",
      "No es poden indexar les taules amb SELECT *",
      "Dona error si hi ha índexs"
    ],
    correct: 1,
    why: "Demanar només les columnes necessàries redueix lectura i transferència i fa possible un índex cobert."
  },
  {
    bloc: 4,
    q: "Un àlies definit al SELECT es pot usar…",
    options: ["Al WHERE", "A l'ORDER BY", "Al GROUP BY", "A l'ON"],
    correct: 1,
    why: "El WHERE s'avalua abans del SELECT, així que no veu l'àlies; l'ORDER BY sí."
  }
];
