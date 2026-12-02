/* Tema 5 · Preguntes: blocs 1-3 */
window.T5_QUIZ_A = [
  // ---------- BLOC 1 ----------
  { b:1, q:"Què vol dir que SQL és un llenguatge declaratiu?", o:[
    "Que cal indicar l'algorisme exacte d'execució",
    "Que diem què volem obtenir, no com s'ha de fer",
    "Que només serveix per crear taules",
    "Que no admet consultes complexes"
  ], a:1, w:"En SQL descrivim el resultat desitjat; el SGBD (l'optimitzador) decideix com executar-ho." },

  { b:1, q:"Quin és l'origen d'SQL?", o:[
    "SEQUEL a IBM, l'any 1974",
    "PL/SQL a Oracle, l'any 1986",
    "T-SQL a Microsoft, l'any 1987",
    "MySQL a Suècia, l'any 2023"
  ], a:0, w:"SQL va néixer com a SEQUEL a IBM el 1974. El 1986 es va estandarditzar a ANSI i el 1987 a ISO." },

  { b:1, q:"En quin any SQL es va convertir en estàndard ANSI?", o:["1974","1986","1987","2023"], a:1, w:"1986 ANSI; 1987 ISO; 2023 SQL:2023." },

  { b:1, q:"Quin d'aquests és un dialecte d'SQL?", o:["T-SQL","InnoDB","UTF-8","B-Tree"], a:0, w:"T-SQL és el dialecte de SQL Server. També ho són PL/SQL (Oracle) i PL/pgSQL (PostgreSQL)." },

  { b:1, q:"Quin d'aquests pertany al DDL?", o:["INSERT","UPDATE","CREATE","SELECT"], a:2, w:"DDL = CREATE, ALTER, DROP, TRUNCATE i RENAME. INSERT, UPDATE, DELETE i SELECT són DML." },

  { b:1, q:"A quin sublenguatge pertany TRUNCATE?", o:["DML","DCL","TCL","DDL"], a:3, w:"TRUNCATE buida una taula però forma part del DDL, igual que DROP." },

  { b:1, q:"GRANT i REVOKE serveixen per…", o:[
    "Controlar l'accés: usuaris, rols i permisos",
    "Inserir i modificar files",
    "Crear i eliminar taules",
    "Gestionar transaccions"
  ], a:0, w:"Són DCL (Data Control Language)." },

  { b:1, q:"COMMIT, ROLLBACK i SAVEPOINT pertanyen a…", o:["DDL","DML","DCL","TCL"], a:3, w:"Són TCL (Transaction Control Language): controlen les transaccions." },

  { b:1, q:"Quin sublenguatge insereix, modifica, esborra i consulta les dades?", o:["DDL","DML","DCL","TCL"], a:1, w:"DML: SELECT, INSERT, UPDATE i DELETE." },

  { b:1, q:"Què fa exactament CREATE DATABASE?", o:[
    "Crea una taula dins la base de dades",
    "Crea l'esquema que contindrà totes les taules",
    "Selecciona la base de dades de treball",
    "Elimina una base de dades existent"
  ], a:1, w:"CREATE DATABASE crea l'esquema; a MySQL, CREATE SCHEMA n'és un sinònim." },

  // ---------- BLOC 2 ----------
  { b:2, q:"Quin tipus de text ocupa sempre n caràcters?", o:["VARCHAR(n)","TEXT","CHAR(n)","ENUM"], a:2, w:"CHAR té longitud fixa: s'omple amb espais fins a n caràcters. VARCHAR és variable." },

  { b:2, q:"Quant espai ocupa CHAR(6) amb el valor 'CAT'?", o:["3 bytes","4 bytes","6 bytes","Depèn de la collation"], a:2, w:"CHAR sempre ocupa n caràcters: C, A, T i tres espais de farciment." },

  { b:2, q:"Quin és el límit d'un VARCHAR a MySQL?", o:[
    "255 caràcters sempre",
    "65.535 bytes compartits per tota la fila",
    "4 GB sense límit",
    "16 MB"
  ], a:1, w:"El límit és de 65.535 bytes i és compartit per totes les columnes VARCHAR de la fila." },

  { b:2, q:"Quina és la mida màxima d'un TEXT a MySQL?", o:["255 bytes","64 KB","16 MB","4 GB"], a:1, w:"TEXT arriba a 64 KB; LONGTEXT pot arribar fins a 4 GB." },

  { b:2, q:"Quants valors guarda un ENUM?", o:[
    "Cap, un o diversos de la llista",
    "Un sol valor de la llista",
    "Sempre exactament dos",
    "Només valors numèrics"
  ], a:1, w:"ENUM guarda un valor d'una llista tancada. SET pot guardar-ne cap, un o diversos." },

  { b:2, q:"Quants valors com a màxim pot guardar un SET?", o:["8","16","64","65.535"], a:2, w:"SET admet fins a 64 valors diferents de la mateixa llista." },

  { b:2, q:"Què passa si intentem guardar un valor fora de la llista d'un ENUM o SET?", o:[
    "Es guarda com a NULL",
    "Es converteix al primer valor",
    "ERROR 1265: Data truncated",
    "MySQL l'afegeix automàticament a la llista"
  ], a:2, w:"MySQL rebutja el valor amb ERROR 1265: Data truncated for column." },

  { b:2, q:"En un SET, què significa la cadena buida ''?", o:[
    "Un valor NULL",
    "Cap valor seleccionat",
    "El primer valor de la llista",
    "Un error de sintaxi"
  ], a:1, w:"'' representa el conjunt buit: cap dels valors de la llista." },

  { b:2, q:"Com comprovem si un SET conté el valor 'wifi'?", o:[
    "WHERE serveis = 'wifi'",
    "WHERE FIND_IN_SET('wifi', serveis)",
    "WHERE SET_CONTAINS(serveis, 'wifi')",
    "WHERE serveis IN 'wifi'"
  ], a:1, w:"FIND_IN_SET busca un element dins d'un SET guardat com a text separat per comes." },

  { b:2, q:"Quants bytes ocupa un TINYINT i quin és el seu rang UNSIGNED?", o:[
    "1 byte; 0 a 255",
    "2 bytes; 0 a 65.535",
    "4 bytes; 0 a 4.294.967.295",
    "1 byte; -128 a 127"
  ], a:0, w:"TINYINT ocupa 1 byte. Amb signe va de -128 a 127; UNSIGNED, de 0 a 255." },

  { b:2, q:"Quants bytes ocupa un INT?", o:["1","2","3","4"], a:3, w:"INT ocupa 4 bytes; amb signe arriba a ±2.147.483.648." },

  { b:2, q:"Quin tipus enter ocupa 8 bytes?", o:["SMALLINT","MEDIUMINT","INT","BIGINT"], a:3, w:"BIGINT ocupa 8 bytes i arriba a ±9,2 · 10¹⁸." },

  { b:2, q:"Quin tipus enter només existeix a MySQL i no a T-SQL?", o:["TINYINT","SMALLINT","MEDIUMINT","BIGINT"], a:2, w:"MEDIUMINT (3 bytes) només existeix a MySQL." },

  { b:2, q:"Com és el TINYINT a T-SQL?", o:[
    "Igual que a MySQL: -128 a 127",
    "De 0 a 255, sense negatius",
    "Un booleà de 0/1",
    "No existeix"
  ], a:1, w:"A T-SQL no hi ha UNSIGNED i el TINYINT va de 0 a 255." },

  { b:2, q:"Què fa UNSIGNED en un tipus numèric?", o:[
    "Permet decimals",
    "Admet només positius i dobla el rang positiu",
    "Converteix el número en text",
    "El fa més gran en bytes"
  ], a:1, w:"UNSIGNED elimina els negatius i aprofita tot el rang per als positius." },

  { b:2, q:"A DECIMAL(10,2), quants dígits enters i decimals hi ha?", o:[
    "10 enters i 2 decimals",
    "8 enters i 2 decimals",
    "2 enters i 10 decimals",
    "12 enters i 0 decimals"
  ], a:1, w:"p = total de dígits (10) i s = decimals (2): 8 enters + 2 decimals, fins a 99.999.999,99." },

  { b:2, q:"Quin tipus és adequat per guardar diners?", o:["FLOAT","DOUBLE","DECIMAL","VARCHAR"], a:2, w:"DECIMAL és exacte. FLOAT i DOUBLE són aproximats i acumulen errors en sumar imports." },

  { b:2, q:"Quants bytes i dígits aproximats té un FLOAT?", o:[
    "4 bytes i ~7 dígits",
    "8 bytes i ~15 dígits",
    "2 bytes i ~3 dígits",
    "4 bytes i ~15 dígits"
  ], a:0, w:"FLOAT: 4 bytes (~7 dígits). DOUBLE: 8 bytes (~15 dígits)." },

  { b:2, q:"Quin és el rang d'un DATE a MySQL?", o:[
    "1970 a 2038",
    "1000-01-01 a 9999-12-31",
    "1901 a 2155",
    "Sense límit"
  ], a:1, w:"DATE va de l'any 1000 al 9999. YEAR, en canvi, va de 1901 a 2155." },

  { b:2, q:"Quin tipus es desa en UTC i es converteix a la zona horària?", o:["DATE","DATETIME","TIMESTAMP","YEAR"], a:2, w:"TIMESTAMP es desa en UTC; DATETIME no canvia amb la zona horària." },

  { b:2, q:"Què és TIMESTAMP a T-SQL?", o:[
    "Una data i hora exacta",
    "Un sinònim de ROWVERSION (comptador binari)",
    "Un tipus de text",
    "El mateix que DATETIME2"
  ], a:1, w:"A SQL Server, TIMESTAMP no és una data: és un comptador binari. Per a dates cal DATETIME2." },

  { b:2, q:"BOOLEAN a MySQL és un àlies de…", o:[
    "BIT(1)",
    "TINYINT(1)",
    "CHAR(1)",
    "INT"
  ], a:1, w:"BOOLEAN/BOOL és TINYINT(1): TRUE = 1 i FALSE = 0; qualsevol valor diferent de 0 és cert." },

  { b:2, q:"Quin tipus lògic fa servir T-SQL?", o:["BOOLEAN","BOOL","BIT","TINYINT"], a:2, w:"T-SQL no té BOOLEAN: es fa servir BIT (0, 1 o NULL)." },

  { b:2, q:"A MySQL, BIT(n) serveix per…", o:[
    "Guardar un booleà",
    "Guardar un camp de n bits (1 a 64)",
    "Guardar text binari",
    "Convertir a hexadecimal"
  ], a:1, w:"BIT(n) és un camp de n bits, útil per a màscares; el booleà és TINYINT(1)." },

  { b:2, q:"Quina és la mida d'un MEDIUMBLOB?", o:["64 KB","16 MB","4 GB","255 bytes"], a:1, w:"BLOB 64 KB · MEDIUMBLOB 16 MB · LONGBLOB 4 GB." },

  { b:2, q:"Quina és la bona pràctica per guardar imatges o PDF?", o:[
    "Desar el fitxer dins un LONGBLOB",
    "Desar la ruta del fitxer en un VARCHAR",
    "Desar el fitxer en un TEXT",
    "No es poden guardar"
  ], a:1, w:"Millor guardar la ruta ('img/alumnes/123.jpg'): la BD no creix i les còpies són més ràpides." },

  { b:2, q:"Quin tipus triaries per a l'edat d'una persona?", o:[
    "BIGINT",
    "TINYINT UNSIGNED",
    "DECIMAL(10,2)",
    "VARCHAR(3)"
  ], a:1, w:"El tipus més petit possible: TINYINT UNSIGNED cobreix 0..255." },

  { b:2, q:"Quan és preferible CHAR en lloc de VARCHAR?", o:[
    "Quan el valor té sempre la mateixa longitud",
    "Quan el text és molt llarg",
    "Quan el text pot tenir accents",
    "Quan volem guardar un nombre"
  ], a:0, w:"CHAR per a longituds fixes (DNI, codi postal); VARCHAR per a longituds variables." },

  { b:2, q:"Per què és millor DATE que VARCHAR per a una data?", o:[
    "Ocupa sempre més espai",
    "Permet filtres i càlculs de dates",
    "Admet accents",
    "No es pot indexar"
  ], a:1, w:"Amb DATE es poden fer filtres i càlculs; amb VARCHAR caldria convertir el text." },

  // ---------- BLOC 3 ----------
  { b:3, q:"Què fa IF NOT EXISTS a CREATE DATABASE?", o:[
    "Esborra la base de dades si existeix",
    "Evita l'error si la base de dades ja existeix",
    "Crea una còpia de seguretat",
    "Selecciona la base de dades"
  ], a:1, w:"Sense IF NOT EXISTS, si ja existeix dona ERROR 1007: database exists." },

  { b:3, q:"Quin joc de caràcters recomana el tema?", o:["latin1","utf8 (utf8mb3)","utf8mb4","ascii"], a:2, w:"utf8mb4 suporta tots els idiomes i els emojis. «utf8» a MySQL és utf8mb3, incomplet." },

  { b:3, q:"Què defineix la collation?", o:[
    "Quins caràcters es poden guardar",
    "Com es comparen i s'ordenen els textos",
    "La mida de la base de dades",
    "El motor d'emmagatzematge"
  ], a:1, w:"CHARACTER SET defineix quins símbols es guarden; COLLATE, com es comparen i ordenen." },

  { b:3, q:"Què significa el sufix _ci en una collation?", o:[
    "Case insensitive: 'Pere' = 'pere'",
    "Case sensitive: 'Pere' ≠ 'pere'",
    "Accent insensitive",
    "Comparació binària"
  ], a:0, w:"_ci = case insensitive; _cs = case sensitive; _ai/_as = accents; _bin = byte a byte." },

  { b:3, q:"Quina és la collation per defecte a MySQL 8?", o:[
    "utf8mb4_bin",
    "latin1_swedish_ci",
    "utf8mb4_0900_ai_ci",
    "utf8mb3_general_ci"
  ], a:2, w:"utf8mb4_0900_ai_ci: insensible a majúscules i accents." },

  { b:3, q:"Quina ordre selecciona la base de dades on treballarem?", o:["SELECT DATABASE();","SHOW DATABASES;","USE nom_bd;","SHOW TABLES;"], a:2, w:"USE selecciona la BD. SELECT DATABASE() mostra quina estem fent servir." },

  { b:3, q:"Què mostra SELECT DATABASE();?", o:[
    "Totes les bases de dades del servidor",
    "La base de dades que estem fent servir ara",
    "Les taules de la BD actual",
    "L'estructura d'una taula"
  ], a:1, w:"Retorna el nom de la base de dades activa." },

  { b:3, q:"Quina ordre llista les taules de la base de dades actual?", o:["SHOW DATABASES;","SHOW TABLES;","DESCRIBE;","SELECT TABLES();"], a:1, w:"SHOW TABLES llista les taules de la BD seleccionada." },

  { b:3, q:"Què passa amb DROP DATABASE?", o:[
    "Es pot desfer amb ROLLBACK",
    "Demana confirmació abans d'esborrar",
    "És irreversible i elimina taules i dades",
    "Només esborra les taules buides"
  ], a:2, w:"DROP DATABASE no demana confirmació i no es pot desfer amb ROLLBACK." },

  { b:3, q:"Per a què serveix IF EXISTS a DROP DATABASE?", o:[
    "Per fer una còpia abans d'esborrar",
    "Per evitar l'error si la BD no existeix",
    "Per esborrar també les còpies de seguretat",
    "Per confirmar l'operació"
  ], a:1, w:"IF EXISTS fa l'script reexecutable: si no existeix, no dona error." }
];
