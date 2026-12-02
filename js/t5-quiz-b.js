/* Tema 5 · Preguntes: blocs 4-5 */
window.T5_QUIZ_B = [
  // ---------- BLOC 4 ----------
  { b:4, q:"Quin és el motor per defecte de MySQL 8?", o:["MyISAM","InnoDB","MEMORY","NDB"], a:1, w:"InnoDB és el motor per defecte: suporta claus foranes i transaccions." },

  { b:4, q:"Quin problema té MyISAM respecte a InnoDB?", o:[
    "No suporta text",
    "No comprova les claus foranes",
    "No permet crear taules",
    "Ocupa més espai"
  ], a:1, w:"MyISAM no comprova les claus foranes; InnoDB sí." },

  { b:4, q:"Amb quina clàusula s'indica el motor d'una taula?", o:["COLLATE = InnoDB","ENGINE = InnoDB","CHARSET = InnoDB","MOTOR = InnoDB"], a:1, w:"A MySQL: ) ENGINE = InnoDB;" },

  { b:4, q:"Quan cal definir una restricció de taula en lloc de columna?", o:[
    "Quan afecta diverses columnes o volem posar-li nom",
    "Sempre, és obligatori",
    "Només quan la taula és buida",
    "Només per a les claus foranes"
  ], a:0, w:"La versió de taula permet restriccions compostes i noms propis per modificar-les després." },

  { b:4, q:"Quina és la convenció de nom per a una clau primària?", o:["pk_taula","fk_taula","uq_taula","chk_taula"], a:0, w:"pk_taula · fk_taula_referenciada · uq_taula_camp · chk_taula_camp." },

  { b:4, q:"Per què la contrasenya es guarda en VARCHAR(255)?", o:[
    "Perquè es guarda en text pla i és llarga",
    "Perquè es guarda xifrada (hash) i el hash és llarg",
    "Perquè MySQL no admet VARCHAR més curt",
    "Perquè ha de ser única"
  ], a:1, w:"Les contrasenyes es guarden xifrades (hash), mai en clar; el hash ocupa molt." },

  { b:4, q:"Què aconsegueix COLLATE utf8mb4_bin a la columna usuari?", o:[
    "Que no admet accents",
    "Que distingeix majúscules: 'Anna' ≠ 'anna'",
    "Que ordena alfabèticament",
    "Que permet emojis"
  ], a:1, w:"La collation binària compara byte a byte, així que distingeix majúscules i accents." },

  { b:4, q:"Quin valor pren data_reg si no s'indica a l'INSERT?", o:[
    "NULL",
    "La data zero",
    "El moment de l'alta (CURRENT_TIMESTAMP)",
    "Dona error"
  ], a:2, w:"DEFAULT CURRENT_TIMESTAMP omple el camp amb el moment de la inserció." },

  { b:4, q:"Quin és l'equivalent de AUTO_INCREMENT a T-SQL?", o:["IDENTITY(1,1)","SEQUENCE(1,1)","ROWVERSION","SERIAL"], a:0, w:"T-SQL fa servir IDENTITY(inici, increment), per exemple IDENTITY(1,1)." },

  { b:4, q:"Quin tipus de T-SQL substitueix DATETIME per a dates i hores?", o:["TIMESTAMP","DATETIME2","DATE2","SMALLDATETIME"], a:1, w:"A SQL Server cal DATETIME2; TIMESTAMP és un comptador binari (ROWVERSION)." },

  { b:4, q:"Com s'escriu un text llarg a T-SQL?", o:["TEXT","LONGTEXT","VARCHAR(MAX)","CLOB"], a:2, w:"T-SQL fa servir VARCHAR(MAX), fins a 2 GB. TEXT és de MySQL." },

  { b:4, q:"Com es fa Unicode a T-SQL?", o:["Amb utf8mb4","Amb NVARCHAR","Amb CHAR","Amb BLOB"], a:1, w:"A SQL Server cal NCHAR/NVARCHAR per a Unicode; MySQL 8 amb utf8mb4 ja en té." },

  { b:4, q:"A T-SQL, IF NOT EXISTS a CREATE TABLE…", o:[
    "Funciona igual que a MySQL",
    "No existeix: cal comprovar OBJECT_ID abans",
    "Crea la taula sempre",
    "Esborra la taula si existeix"
  ], a:1, w:"A SQL Server cal comprovar-ho abans: IF OBJECT_ID('registre') IS NULL CREATE TABLE …" },

  { b:4, q:"Què fa NOT NULL?", o:[
    "Assigna el valor 0",
    "Fa el camp obligatori",
    "Impedeix valors duplicats",
    "Crea un índex"
  ], a:1, w:"NOT NULL obliga a donar un valor: el camp no pot quedar buit (NULL)." },

  { b:4, q:"Què vol dir NULL en una columna?", o:[
    "Que el valor és 0",
    "Que el valor és una cadena buida",
    "Que el valor és desconegut",
    "Que la columna no existeix"
  ], a:2, w:"NULL és «valor desconegut»: no és 0 ni ''. És una cosa diferent." },

  { b:4, q:"Quin error dona inserir sense un camp NOT NULL i sense DEFAULT?", o:[
    "ERROR 1007",
    "ERROR 1265",
    "ERROR 1364: Field doesn't have a default value",
    "ERROR 3819"
  ], a:2, w:"ERROR 1364: Field 'nom' doesn't have a default value." },

  { b:4, q:"Quantes columnes AUTO_INCREMENT pot tenir una taula?", o:["Cap","Una","Dues","Tantes com vulguis"], a:1, w:"Només una per taula, ha de ser clau i de tipus enter." },

  { b:4, q:"Després d'esborrar la fila amb id 1002, quin serà el següent AUTO_INCREMENT?", o:["1002","1003","1","Depèn del DEFAULT"], a:1, w:"Els números no es reutilitzen: el comptador continua pel 1003." },

  { b:4, q:"Si posem AUTO_INCREMENT = 10 però MAX(id) = 1002, quin serà el pròxim id?", o:["10","11","1003","1"], a:2, w:"MySQL ajusta el valor a MAX(id) + 1: no pot generar un id que ja existeix." },

  { b:4, q:"Quina ordre reinicia el comptador AUTO_INCREMENT?", o:["DELETE","TRUNCATE TABLE","DROP TABLE","UPDATE"], a:1, w:"TRUNCATE reinicia el comptador a 1; DELETE no el reinicia." },

  { b:4, q:"Quina funció retorna l'últim id generat?", o:["LAST_INSERT_ID()","MAX_ID()","CURRENT_ID()","AUTO_ID()"], a:0, w:"LAST_INSERT_ID() retorna l'últim valor AUTO_INCREMENT creat a la sessió." },

  { b:4, q:"Quants valors NULL admet una PRIMARY KEY?", o:["Cap","Un","Diversos","Depèn del SGBD"], a:0, w:"La PK no admet NULL mai. UNIQUE sí que n'admet (diversos a MySQL)." },

  { b:4, q:"Quantes claus PRIMARY KEY pot tenir una taula?", o:["Cap","Una","Dues","Tantes com columnes"], a:1, w:"Només una PK per taula; en canvi, hi pot haver diverses UNIQUE." },

  { b:4, q:"Quin error dona un CHECK incomplert?", o:["ERROR 1364","ERROR 1451","ERROR 3819: Check constraint is violated","ERROR 3105"], a:2, w:"ERROR 3819: Check constraint 'nom' is violated." },

  { b:4, q:"Des de quina versió de MySQL es comprova realment el CHECK?", o:["5.7","8.0.16","8.0.19","8.0.13"], a:1, w:"Abans de 8.0.16 s'acceptava però no es comprovava." },

  { b:4, q:"Quin és el tercer paràmetre de REGEXP_LIKE que el fa sensible a majúscules?", o:["'i'","'c'","'m'","'s'"], a:1, w:"El mode 'c' fa la comparació case-sensitive; per defecte no distingeix majúscules." },

  { b:4, q:"Per què cal posar ^ i $ en un patró de validació?", o:[
    "Perquè és obligatori a MySQL",
    "Perquè si no, el patró pot coincidir en qualsevol posició",
    "Per accelerar la consulta",
    "Per admetre accents"
  ], a:1, w:"Sense àncores, REGEXP_LIKE('A12345', '[0-9]{5}') és cert. Amb ^…$ validem el camp sencer." },

  { b:4, q:"Quin patró valida un codi postal de 5 dígits?", o:[
    "'[0-9]{5}'",
    "'^[0-9]{5}$'",
    "'^[A-Z]{5}$'",
    "'[0-9]+'"
  ], a:1, w:"^ inici, 5 dígits i $ final: valida exactament cinc dígits." },

  { b:4, q:"Quin patró valida un DNI de 8 dígits i una lletra majúscula?", o:[
    "'^[0-9]{8}[A-Z]$'",
    "'^[A-Z]{8}[0-9]$'",
    "'[0-9]{8}[a-z]'",
    "'^[0-9]{9}$'"
  ], a:0, w:"8 dígits seguits d'una lletra majúscula, amb àncores d'inici i final." },

  { b:4, q:"Quin tipus és adequat per al salari en l'exemple empleat?", o:[
    "FLOAT",
    "DECIMAL(8,2)",
    "INT",
    "VARCHAR(10)"
  ], a:1, w:"Imports exactes: DECIMAL(8,2) amb DEFAULT 1200.00 i CHECK (salari > 0)." },

  { b:4, q:"A l'exemple empleat, per què id és INT UNSIGNED?", o:[
    "Perquè admeti decimals",
    "Perquè és un identificador positiu i no cal signe",
    "Perquè és més lent",
    "Perquè ho exigeix InnoDB"
  ], a:1, w:"Un id AUTO_INCREMENT mai és negatiu: UNSIGNED aprofita tot el rang positiu." },

  // ---------- BLOC 5 ----------
  { b:5, q:"Què és una columna generada?", o:[
    "Una columna que es calcula a partir d'altres columnes de la mateixa fila",
    "Una columna que s'omple amb un valor aleatori",
    "Una columna que ve d'una altra taula",
    "Un àlies temporal del SELECT"
  ], a:0, w:"El càlcul forma part de l'estructura de la taula i el SGBD en garanteix la coherència." },

  { b:5, q:"Quin tipus de columna generada guarda el valor físicament al disc?", o:["VIRTUAL","STORED","DEFAULT","GENERATED"], a:1, w:"STORED desa el resultat; VIRTUAL només desa la fórmula." },

  { b:5, q:"Quina és l'opció per defecte si no s'indica STORED ni VIRTUAL?", o:["STORED","VIRTUAL","Cap de les dues","Depèn del tipus"], a:1, w:"MySQL crea VIRTUAL per defecte." },

  { b:5, q:"Què passa si intentem inserir un valor a la columna generada total?", o:[
    "S'accepta i se sobreescriu",
    "ERROR 3105: el valor no està permès",
    "Es guarda com a NULL",
    "Es recalcula automàticament"
  ], a:1, w:"ERROR 3105: The value specified for generated column is not allowed." },

  { b:5, q:"Com podem omitir la columna generada en un INSERT?", o:[
    "No es pot",
    "Ometent-la de la llista o posant DEFAULT",
    "Posant NULL",
    "Posant 0"
  ], a:1, w:"Es pot ometre la columna o usar DEFAULT; MySQL calcula el valor." },

  { b:5, q:"Quin avantatge té STORED respecte a VIRTUAL?", o:[
    "No ocupa espai",
    "Permet indexar la columna i la lectura és més ràpida",
    "Es calcula a cada consulta",
    "No cal recalcular mai"
  ], a:1, w:"STORED ja té el valor calculat i es pot indexar; a canvi, ocupa espai i es recalcula en escriure." },

  { b:5, q:"Quin cost té una columna VIRTUAL?", o:[
    "Ocupa molt espai en disc",
    "Es calcula a cada consulta",
    "Alenteix totes les escriptures",
    "No es pot actualitzar"
  ], a:1, w:"VIRTUAL no ocupa espai però el càlcul es fa en cada lectura." },

  { b:5, q:"Quina d'aquestes expressions NO es pot usar en una columna generada?", o:[
    "preu * quantitat",
    "CONCAT(nom, ' ', cognom)",
    "NOW()",
    "ROUND(preu, 2)"
  ], a:2, w:"NOW() no és determinista: el resultat canvia. Tampoc s'hi permeten subconsultes, RAND() o UUID()." },

  { b:5, q:"Es pot fer servir una subconsulta dins l'expressió d'una columna generada?", o:[
    "Sí, sempre",
    "Sí, si retorna una sola fila",
    "No",
    "Només amb STORED"
  ], a:2, w:"No s'hi permeten subconsultes, variables, paràmetres ni funcions emmagatzemades." },

  { b:5, q:"Com s'afegeix una columna generada a una taula que ja existeix?", o:[
    "CREATE TABLE",
    "ALTER TABLE … ADD COLUMN",
    "UPDATE TABLE",
    "INSERT INTO"
  ], a:1, w:"ALTER TABLE vendes ADD COLUMN total … GENERATED ALWAYS AS (…) STORED;" },

  { b:5, q:"Amb STORED, què passa amb les files que ja existien en afegir la columna?", o:[
    "Queden amb NULL",
    "MySQL calcula el valor de totes les files existents",
    "Dona error",
    "S'han d'actualitzar a mà"
  ], a:1, w:"MySQL omple totes les files; pot trigar en taules grans. Amb VIRTUAL no cal recalcular res." },

  { b:5, q:"Què diferencia un camp calculat al SELECT d'una columna generada?", o:[
    "El del SELECT es guarda a la taula",
    "El del SELECT només existeix al resultat i cal repetir el càlcul",
    "El del SELECT es pot indexar",
    "No hi ha cap diferència"
  ], a:1, w:"El camp del SELECT és un àlies temporal: no modifica la taula ni es pot indexar." },

  { b:5, q:"Quina columna generada es pot indexar?", o:[
    "Només la VIRTUAL",
    "Només la STORED",
    "Totes dues",
    "Cap"
  ], a:1, w:"STORED es pot indexar perquè el valor està desat; la VIRTUAL no." },

  { b:5, q:"En l'exemple total = preu × quantitat, què passa si actualitzem la quantitat?", o:[
    "El total queda igual",
    "El total es recalcula automàticament",
    "Dona error",
    "Cal actualitzar el total a mà"
  ], a:1, w:"La columna generada es recalcula quan canvien les columnes de les quals depèn." }
];
