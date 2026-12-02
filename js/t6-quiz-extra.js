/* Tema 6 · Preguntes addicionals per completar el banc. */
window.QUIZ_EXTRA = [
  // ---------- BLOC 1 ----------
  { bloc: 1, q: "Què comprova la fase PARSE d'una consulta SQL?", o: [
    "Que la sintaxi sigui correcta i que les taules i columnes existeixin",
    "Quin índex s'ha de fer servir",
    "El temps real d'execució",
    "Les estadístiques de la taula"
  ], a: 0, w: "PARSE valida la sintaxi i l'existència dels objectes; encara no decideix com s'executarà." },

  { bloc: 1, q: "Què genera la fase OPTIMIZE?", o: [
    "El fitxer SQL net",
    "El pla d'execució",
    "Una còpia de seguretat",
    "L'índex primari"
  ], a: 1, w: "L'optimitzador produeix el pla d'execució: ordre dels JOIN, accés per índex o taula sencera, etc." },

  { bloc: 1, q: "Amb 1.000.000 de files, quants nivells sol tenir un arbre B+?", o: [
    "1 o 2",
    "3 o 4",
    "10 o 12",
    "Tants com files"
  ], a: 1, w: "Un arbre B+ equilibrat té molt pocs nivells: passem d'un milió de lectures a unes poques." },

  { bloc: 1, q: "Què conté cada entrada d'un índex?", o: [
    "Només el valor indexat",
    "El valor indexat i la referència a la fila (punter o PK)",
    "Una còpia completa de la taula",
    "El pla d'execució"
  ], a: 1, w: "L'índex desa el valor ordenat i la manera d'arribar a la fila corresponent." },

  { bloc: 1, q: "Per què les files d'una ciutat poden quedar escampades si la taula s'ordena per la PK?", o: [
    "Perquè l'ordre físic segueix la PK, no la ciutat",
    "Perquè MySQL desordena les files",
    "Perquè la ciutat sempre és NULL",
    "Perquè no hi ha índex de ciutat"
  ], a: 0, w: "Si l'ordre físic és el de la PK, les files d'una mateixa ciutat queden repartides; un índex sobre ciutat les agrupa." },

  { bloc: 1, q: "Quin cost afegit té mantenir un índex?", o: [
    "Cap",
    "Cal actualitzar-lo a cada INSERT, UPDATE i DELETE",
    "Cal recrear la taula cada dia",
    "No es pot fer servir en consultes"
  ], a: 1, w: "Cada escriptura obliga a mantenir tots els índexs al dia; per això no s'indexa «per si de cas»." },

  { bloc: 1, q: "Què és un índex respecte de la taula?", o: [
    "Una còpia exacta de la taula",
    "Una estructura auxiliar separada i ordenada",
    "Una vista temporal",
    "Una restricció de tipus"
  ], a: 1, w: "És una estructura auxiliar ordenada per una o més columnes, amb referències a les files reals." },

  // ---------- BLOC 2 ----------
  { bloc: 2, q: "Les classificacions naturalesa, unicitat i nombre de columnes són…", o: [
    "Excloents: només se'n pot complir una",
    "Independents: un índex pot combinar-les",
    "Obligatòries les tres alhora",
    "Específiques de MySQL"
  ], a: 1, w: "Un mateix índex pot ser, per exemple, no clusteritzat + únic + compost." },

  { bloc: 2, q: "Què tenen en comú totes les fulles d'un arbre B+?", o: [
    "Estan a la mateixa profunditat",
    "Guarden només la clau primària",
    "Tenen sempre dues entrades",
    "No estan enllaçades"
  ], a: 0, w: "L'arbre és equilibrat: totes les fulles queden al mateix nivell, cosa que garanteix un nombre de lectures similar." },

  { bloc: 2, q: "Per què són útils les fulles enllaçades d'un arbre B+?", o: [
    "Permeten recórrer rangs i fer ORDER BY sense reordenar",
    "Permeten inserir sense actualitzar l'índex",
    "Eliminen els valors duplicats",
    "Comprimeixen la taula"
  ], a: 0, w: "En estar enllaçades i ordenades, es poden recórrer seqüencialment per a BETWEEN, >, < i ORDER BY." },

  { bloc: 2, q: "A SQL Server, quin índex és clusteritzat per defecte?", o: [
    "El de cada clau forana",
    "El de la clau primària",
    "Cap",
    "El primer índex creat"
  ], a: 1, w: "A SQL Server la PK és clusteritzada per defecte, tret que s'indiqui NONCLUSTERED." },

  { bloc: 2, q: "PostgreSQL manté algun índex clusteritzat?", o: [
    "Sí, un per taula",
    "Sí, un per columna",
    "No; CLUSTER només ordena la taula un cop",
    "Només a les taules grans"
  ], a: 2, w: "PostgreSQL no manté l'ordre física de manera permanent: CLUSTER reordena la taula una vegada." },

  { bloc: 2, q: "A SQL Server, quants valors NULL admet un índex UNIQUE?", o: ["Cap", "Un", "Diversos", "Depèn del tipus"], a: 1, w: "SQL Server només n'admet un; MySQL, PostgreSQL i Oracle n'admeten diversos." },

  { bloc: 2, q: "En un índex compost, quina columna convé posar primer?", o: [
    "La que tingui més NULL",
    "La més selectiva i la que aparegui a més consultes",
    "La de tipus text més llarg",
    "L'última creada a la taula"
  ], a: 1, w: "El prefix esquerre és el que més s'aprofita: posa primer la columna més selectiva i freqüent als filtres." },

  { bloc: 2, q: "Amb un índex (a, b), una consulta que només filtra per b…", o: [
    "Usa l'índex complet",
    "No pot usar l'índex per la regla del prefix esquerre",
    "Usa la meitat de l'índex",
    "Dona error"
  ], a: 1, w: "Cal començar per la primera columna de l'índex; si falta a, l'índex (a, b) no serveix per filtrar només per b." },

  { bloc: 2, q: "Què indica Using index a la columna Extra d'EXPLAIN?", o: [
    "Que l'índex és invisible",
    "Que l'índex cobreix la consulta i no cal llegir la taula",
    "Que s'ha creat un índex temporal",
    "Que la consulta no usa cap índex"
  ], a: 1, w: "És un índex cobert: el SGBD respon només amb l'índex." },

  { bloc: 2, q: "Una selectivitat de 0,02 què implica?", o: [
    "Molts valors diferents i un índex molt útil",
    "Pocs valors diferents: l'índex sovint no compensa",
    "Que la columna és única",
    "Que no hi ha files"
  ], a: 1, w: "Selectivitat baixa = molts valors repetits. L'optimitzador sovint preferirà llegir la taula sencera." },

  // ---------- BLOC 3 ----------
  { bloc: 3, q: "Per què convé una clau primària curta a InnoDB?", o: [
    "Perquè els índexs secundaris la guarden a cada entrada",
    "Perquè la PK no es pot indexar",
    "Perquè així no cal mantenir-la",
    "Perquè InnoDB no admet PK llargues"
  ], a: 0, w: "A InnoDB cada índex secundari inclou la PK; si és curta, tots els índexs ocupen menys." },

  { bloc: 3, q: "Quina ordre llista els índexs d'una taula?", o: [
    "SHOW INDEX FROM taula;",
    "LIST INDEX taula;",
    "SELECT INDEXES;",
    "DESCRIBE INDEX taula;"
  ], a: 0, w: "SHOW INDEX FROM (o SHOW KEYS FROM) mostra els índexs d'una taula." },

  { bloc: 3, q: "Es pot canviar el nom d'un índex a MySQL 8?", o: [
    "No, cal eliminar-lo i crear-lo",
    "Sí, amb ALTER TABLE … RENAME INDEX",
    "Només si és UNIQUE",
    "Només amb DROP INDEX"
  ], a: 1, w: "ALTER TABLE taula RENAME INDEX nom_antic TO nom_nou; canvia el nom sense recrear l'índex." },

  { bloc: 3, q: "Per què un índex de prefix no pot ser cobert?", o: [
    "Perquè només indexa una part del valor i cal llegir la fila per comprovar la resta",
    "Perquè ocupa massa espai",
    "Perquè no admet ORDER BY",
    "Perquè només funciona amb números"
  ], a: 0, w: "L'índex només guarda els primers N caràcters; per validar el valor complet, MySQL ha de llegir la fila." },

  { bloc: 3, q: "Com es pot triar la longitud N d'un índex de prefix?", o: [
    "Sempre 255",
    "Comparant la selectivitat de COUNT(DISTINCT LEFT(...)) per a diverses N",
    "Amb EXPLAIN ANALYZE",
    "No es pot triar"
  ], a: 1, w: "Es prova quanta selectivitat s'aconsegueix amb cada prefix i es tria el N més petit que ja sigui prou selectiu." },

  { bloc: 3, q: "Què passava amb els índexs DESC abans de MySQL 8?", o: [
    "Donaven error",
    "S'ignorava l'ordre i es creava ascendent",
    "No es podien crear",
    "Eren sempre invisibles"
  ], a: 1, w: "Abans de MySQL 8, DESC s'acceptava però s'ignorava. Ara accelera ORDER BY DESC i ordres mixtos." },

  { bloc: 3, q: "Què és un índex invisible?", o: [
    "Un índex que no es guarda al disc",
    "Un índex que l'optimitzador ignora però que es continua mantenint",
    "Un índex sense nom",
    "Un índex només per a columnes NULL"
  ], a: 1, w: "Serveix per provar si es pot prescindir d'un índex sense eliminar-lo; es continua actualitzant a cada escriptura." },

  { bloc: 3, q: "Què significa key = NULL en un EXPLAIN?", o: [
    "Que la consulta no usa cap índex",
    "Que l'índex està corrupte",
    "Que la taula és buida",
    "Que s'usa la clau primària"
  ], a: 0, w: "key indica l'índex escollit; NULL vol dir que l'optimitzador no n'ha fet servir cap." },

  { bloc: 3, q: "Què indica la columna rows d'EXPLAIN?", o: [
    "Les files reals retornades",
    "Les files que l'optimitzador estima que haurà de llegir",
    "El nombre d'índexs",
    "El temps en mil·lisegons"
  ], a: 1, w: "rows és una estimació basada en les estadístiques, no el resultat exacte." },

  { bloc: 3, q: "Què fa OPTIMIZE TABLE?", o: [
    "Recalcular només la cardinalitat",
    "Reconstruir la taula i els índexs i alliberar espai fragmentat",
    "Crear un índex automàtic",
    "Esborrar les files duplicades"
  ], a: 1, w: "És una operació costosa que bloqueja: millor fer-la fora d'hores punta." },

  { bloc: 3, q: "Quina vista del sistema llista els índexs que no s'han fet servir?", o: [
    "sys.schema_unused_indexes",
    "sys.schema_redundant_indexes",
    "information_schema.tables",
    "performance_schema.users"
  ], a: 0, w: "schema_unused_indexes mostra candidats a eliminar; schema_redundant_indexes detecta duplicats." },

  { bloc: 3, q: "Si existeix l'índex (a, b), quin és redundant?", o: [
    "(a, b, c)",
    "(a)",
    "(b, a)",
    "Cap"
  ], a: 1, w: "Un índex (a) queda cobert pel prefix esquerre de (a, b): és redundant." },

  { bloc: 3, q: "Quin tipus d'índex és adequat per a rangs i ORDER BY?", o: [
    "HASH",
    "BTREE (arbre B+)",
    "FULLTEXT",
    "Bitmap"
  ], a: 1, w: "BTREE suporta =, <, >, BETWEEN, LIKE 'abc%' i ORDER BY; HASH només igualtat." },

  // ---------- BLOC 4 ----------
  { bloc: 4, q: "Quin és el primer pas lògic d'una SELECT?", o: [
    "SELECT",
    "FROM / JOIN",
    "ORDER BY",
    "LIMIT"
  ], a: 1, w: "L'ordre lògic comença per FROM/JOIN, després WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY i LIMIT." },

  { bloc: 4, q: "Per què un àlies del SELECT no es pot usar al WHERE?", o: [
    "Perquè el WHERE s'avalua abans del SELECT",
    "Perquè els àlies són sempre numèrics",
    "Perquè MySQL no admet àlies",
    "Perquè el WHERE només accepta columnes indexades"
  ], a: 0, w: "El WHERE es processa abans que el SELECT defineixi l'àlies; en canvi, l'ORDER BY sí que el pot usar." },

  { bloc: 4, q: "Quina clàusula s'ha de fer servir per a condicions sobre agregats?", o: [
    "WHERE",
    "HAVING",
    "ON",
    "LIMIT"
  ], a: 1, w: "WHERE filtra files abans d'agrupar; HAVING filtra grups, per exemple HAVING COUNT(*) > 5." },

  { bloc: 4, q: "Sovint, què és més eficient que una subconsulta innecessària?", o: [
    "Un JOIN",
    "Un SELECT *",
    "Un ORDER BY sense índex",
    "Un TRUNCATE"
  ], a: 0, w: "Moltes subconsultes es poden reescriure com un JOIN, que l'optimitzador aprofita millor." },

  { bloc: 4, q: "Quin és l'equivalent de LIMIT a T-SQL?", o: ["TOP", "ROWNUM", "FETCH ALL", "OFFSET"], a: 0, w: "A SQL Server es fa servir TOP (o OFFSET/FETCH a les versions modernes)." },

  { bloc: 4, q: "Per què serveix el slow query log?", o: [
    "Per registrar les consultes que superen un llindar de temps",
    "Per bloquejar els usuaris lents",
    "Per crear índexs automàticament",
    "Per comprimir la base de dades"
  ], a: 0, w: "És una eina de monitorització per detectar consultes lentes i analitzar-les amb EXPLAIN." }
];
