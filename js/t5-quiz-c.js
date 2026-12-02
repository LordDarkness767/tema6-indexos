/* Tema 5 · Preguntes: blocs 6-8 */
window.T5_QUIZ_C = [
  // ---------- BLOC 6 ----------
  { b:6, q:"Què mostra DESCRIBE empleat;?", o:[
    "Les dades de la taula",
    "L'estructura de la taula: camps, tipus, claus i valors per defecte",
    "El pla d'execució d'una consulta",
    "Els usuaris amb permisos"
  ], a:1, w:"DESCRIBE (o DESC, SHOW COLUMNS FROM, EXPLAIN) mostra l'estructura de la taula." },

  { b:6, q:"Quina ordre mostra el CREATE TABLE complet amb els noms de les restriccions?", o:[
    "SHOW TABLES;",
    "DESCRIBE taula;",
    "SHOW CREATE TABLE taula;",
    "SELECT * FROM taula;"
  ], a:2, w:"SHOW CREATE TABLE mostra el CREATE TABLE sencer, amb els noms de les restriccions." },

  { b:6, q:"Quin és l'equivalent de DESCRIBE a T-SQL?", o:[
    "EXEC sp_help 'taula';",
    "SHOW COLUMNS;",
    "DESC TABLE;",
    "SELECT STRUCTURE;"
  ], a:0, w:"A SQL Server: EXEC sp_help 'empleat';" },

  { b:6, q:"ALTER TABLE, què fa amb les dades existents?", o:[
    "Les esborra",
    "Les conserva mentre modifica l'estructura",
    "Les duplica",
    "Les exporta"
  ], a:1, w:"ALTER TABLE modifica l'estructura sense perdre les dades (excepte si eliminem una columna)." },

  { b:6, q:"On afegeix una columna nova ALTER TABLE … ADD COLUMN si no s'indica res?", o:[
    "A la primera posició",
    "Al final de la taula",
    "Després de la PK",
    "A la posició alfabètica"
  ], a:1, w:"Per defecte va al final; FIRST la posa primera i AFTER columna, després d'una altra." },

  { b:6, q:"Què fa ADD COLUMN telefon CHAR(9) AFTER nom?", o:[
    "Afegeix la columna al final",
    "Afegeix la columna just després de nom",
    "Afegeix la columna abans de nom",
    "Reanomena nom"
  ], a:1, w:"AFTER nom col·loca la columna nova immediatament després de nom." },

  { b:6, q:"Què passa amb una columna NOT NULL sense DEFAULT afegida a una taula amb files?", o:[
    "Dona error i no s'afegeix",
    "MySQL hi posa el valor implícit del tipus (0 o cadena buida)",
    "Es deixa NULL",
    "S'esborren les files"
  ], a:1, w:"MySQL omple amb el valor implícit: 0 per als números, cadena buida per als textos." },

  { b:6, q:"Què passa en fer DROP COLUMN?", o:[
    "Només s'oculta la columna",
    "Les dades de la columna es perden per sempre",
    "Es pot desfer amb ROLLBACK",
    "Es converteix en NULL"
  ], a:1, w:"DROP COLUMN elimina la columna i les seves dades de forma permanent." },

  { b:6, q:"Quina clàusula canvia el nom I el tipus d'una columna?", o:["MODIFY COLUMN","CHANGE COLUMN","RENAME COLUMN","ALTER COLUMN"], a:1, w:"CHANGE canvia nom i tipus; MODIFY només el tipus; RENAME només el nom." },

  { b:6, q:"Quina clàusula només canvia el nom, sense repetir el tipus?", o:["MODIFY COLUMN","CHANGE COLUMN","RENAME COLUMN","ADD COLUMN"], a:2, w:"RENAME COLUMN és l'opció més segura per canviar només el nom (MySQL 8.0+)." },

  { b:6, q:"Quin risc té fer MODIFY nom VARCHAR(60) sobre una columna NOT NULL DEFAULT 'Anònim'?", o:[
    "Cap",
    "Que es perden NOT NULL i DEFAULT si no els repetim",
    "Que s'esborren les dades",
    "Que canvia el nom"
  ], a:1, w:"MODIFY reescriu tota la definició: cal repetir NOT NULL, DEFAULT i la resta de propietats." },

  { b:6, q:"Quin error dona reduir VARCHAR(60) a VARCHAR(5) amb valors massa llargs?", o:[
    "ERROR 1364",
    "ERROR 1265: Data truncated",
    "ERROR 3819",
    "ERROR 1451"
  ], a:1, w:"ERROR 1265 Data truncated: els valors existents no caben al tipus nou." },

  { b:6, q:"ALTER COLUMN curs SET DEFAULT 1 afecta…", o:[
    "Totes les files existents",
    "Només les files noves",
    "La clau primària",
    "El tipus de la columna"
  ], a:1, w:"El canvi de DEFAULT només s'aplica a les files noves; les existents no canvien." },

  { b:6, q:"Què cal fer abans de DROP PRIMARY KEY si la PK té AUTO_INCREMENT?", o:[
    "Res, es pot fer directament",
    "Treure l'AUTO_INCREMENT amb MODIFY id INT",
    "Esborrar la taula",
    "Crear un índex UNIQUE"
  ], a:1, w:"Primer cal treure AUTO_INCREMENT (MODIFY id INT) i després eliminar la clau." },

  { b:6, q:"Com s'elimina una clau forana?", o:[
    "DROP FOREIGN KEY nom_fk",
    "DROP CHECK nom_fk",
    "MODIFY FOREIGN KEY nom_fk",
    "DELETE FOREIGN KEY nom_fk"
  ], a:0, w:"Cal saber el nom de la FK. No existeix MODIFY FOREIGN KEY: s'elimina i es torna a crear." },

  { b:6, q:"Què passa si en un sol ALTER TABLE amb diverses operacions una és errònia?", o:[
    "S'apliquen les correctes",
    "No s'aplica cap",
    "S'atura a mitges",
    "S'aplica la meitat"
  ], a:1, w:"Es fan totes de cop: si n'hi ha una d'errònia, no s'aplica cap." },

  { b:6, q:"Quina diferència hi ha entre TRUNCATE i DELETE?", o:[
    "TRUNCATE és DML i DELETE és DDL",
    "TRUNCATE buida tot i reinicia l'AUTO_INCREMENT; DELETE pot filtrar i desfer-se",
    "Són exactament iguals",
    "DELETE esborra l'estructura"
  ], a:1, w:"TRUNCATE (DDL) buida tot i reinicia el comptador; DELETE (DML) filtra i es pot desfer amb ROLLBACK." },

  { b:6, q:"Quina ordre elimina l'estructura i les dades d'una taula?", o:["TRUNCATE TABLE","DELETE FROM","DROP TABLE","ALTER TABLE"], a:2, w:"DROP TABLE elimina estructura i dades. TRUNCATE només buida les files." },

  { b:6, q:"Es pot fer DROP o TRUNCATE d'una taula referenciada per una FK?", o:[
    "Sí, sempre",
    "No: primer cal eliminar les taules filles",
    "Sí, amb IF EXISTS",
    "Només si té poques files"
  ], a:1, w:"Cal eliminar primer les taules filles que la referencien." },

  // ---------- BLOC 7 ----------
  { b:7, q:"Què garanteix la integritat referencial?", o:[
    "Que les dades siguin úniques",
    "Que les relacions entre taules siguin coherents",
    "Que les consultes siguin ràpides",
    "Que no hi hagi NULL"
  ], a:1, w:"Una FK només pot contenir valors que existeixin a la PK referenciada, o NULL." },

  { b:7, q:"Quina condició han de complir la FK i la PK referenciada?", o:[
    "Tenir el mateix nom",
    "Tenir exactament el mateix tipus de dada",
    "Estar a la mateixa taula",
    "Admetre NULL totes dues"
  ], a:1, w:"Consistència de tipus: CHAR(9) referencia CHAR(9), INT referencia INT." },

  { b:7, q:"Què passa si creem la taula filla abans que la pare?", o:[
    "MySQL ho arregla sol",
    "ERROR 1824: Failed to open the referenced table",
    "Es crea sense FK",
    "Es crea la pare automàticament"
  ], a:1, w:"L'ordre importa: primer les taules referenciades (pares), després les filles." },

  { b:7, q:"Quins valors pot contenir una clau forana?", o:[
    "Qualsevol valor",
    "Només 0",
    "Valors existents a la PK referenciada o NULL",
    "Només NULL"
  ], a:2, w:"La FK referencia una PK existent o bé és NULL si la columna ho admet." },

  { b:7, q:"Si la participació és total, com ha de ser la FK?", o:["NULL","NOT NULL","UNIQUE","AUTO_INCREMENT"], a:1, w:"Participació total → tot registre ha de referenciar un pare → NOT NULL. Parcial → admet NULL." },

  { b:7, q:"Què és la pèrdua semàntica?", o:[
    "Que es perd una clau forana",
    "Que el DDL no pot garantir relacions totals com «tot gènere té almenys un llibre»",
    "Que les dades es corrompen",
    "Que falta una PK"
  ], a:1, w:"El model físic no pot garantir-ho amb DDL; caldria un trigger." },

  { b:7, q:"Amb què es podria garantir que tot gènere tingui almenys un llibre?", o:[
    "Amb una PK",
    "Amb un índex UNIQUE",
    "Amb un trigger",
    "Amb un CHECK"
  ], a:2, w:"La pèrdua semàntica es resol programant un trigger que ho comprovi." },

  { b:7, q:"Què fa ON DELETE CASCADE?", o:[
    "Impedeix esborrar el pare",
    "Esborra també les files filles que el referencien",
    "Posa NULL a les files filles",
    "Posa el valor per defecte"
  ], a:1, w:"Propaga l'esborrat a les files filles." },

  { b:7, q:"Quin és el comportament per defecte si no s'indica ON DELETE ni ON UPDATE?", o:["CASCADE","SET NULL","NO ACTION / RESTRICT","SET DEFAULT"], a:2, w:"Per defecte, NO ACTION: no deixa esborrar ni modificar un pare que té fills." },

  { b:7, q:"Quin error apareix en intentar esborrar un pare amb fills?", o:[
    "ERROR 1364",
    "ERROR 1451: Cannot delete or update a parent row",
    "ERROR 3819",
    "ERROR 1824"
  ], a:1, w:"ERROR 1451: a foreign key constraint fails." },

  { b:7, q:"Quina acció posa NULL a la FK de les files filles?", o:["CASCADE","SET NULL","SET DEFAULT","RESTRICT"], a:1, w:"SET NULL; cal que la columna FK admeti NULL." },

  { b:7, q:"Quina acció referencial NO suporta InnoDB?", o:["CASCADE","RESTRICT","SET NULL","SET DEFAULT"], a:3, w:"SET DEFAULT només el suporta SQL Server; MySQL (InnoDB) no." },

  { b:7, q:"A MySQL InnoDB, RESTRICT i NO ACTION…", o:[
    "Són diferents: NO ACTION s'ajorna",
    "Són equivalents: la comprovació és immediata",
    "NO ACTION no existeix",
    "RESTRICT esborra en cascada"
  ], a:1, w:"A InnoDB són equivalents. En altres SGBD, NO ACTION pot ajornar la comprovació." },

  { b:7, q:"Amb ON UPDATE CASCADE, què passa en canviar el DNI d'un client?", o:[
    "Les factures queden igual",
    "Les factures relacionades s'actualitzen amb el DNI nou",
    "S'esborren les factures",
    "Dona error"
  ], a:1, w:"El canvi es propaga automàticament a totes les files filles." },

  { b:7, q:"Amb ON UPDATE SET NULL, què passa amb les factures en canviar el DNI?", o:[
    "Passen a tenir clientDNI = NULL",
    "S'esborren",
    "Es queden amb el DNI antic",
    "Dona error"
  ], a:0, w:"Les factures es mantenen però la FK queda a NULL; la columna ha d'admetre NULL." },

  { b:7, q:"Quina combinació és típica per a dades crítiques?", o:[
    "ON UPDATE CASCADE + ON DELETE RESTRICT",
    "ON UPDATE SET NULL + ON DELETE CASCADE",
    "ON DELETE SET DEFAULT + ON UPDATE SET DEFAULT",
    "Sense accions"
  ], a:0, w:"Si canvia una PK es propaga, però no es pot esborrar un pare que té fills." },

  { b:7, q:"Quan és adequat ON DELETE CASCADE?", o:[
    "En dades crítiques",
    "En entitats dèbils i línies de factura",
    "Sempre",
    "Mai"
  ], a:1, w:"CASCADE encaixa amb entitats dèbils: si desapareix el pare, les línies no tenen sentit." },

  // ---------- BLOC 8 ----------
  { b:8, q:"Quantes opcions hi ha per crear una FK?", o:[
    "Una: dins del CREATE TABLE",
    "Dues: dins del CREATE TABLE o amb ALTER TABLE després",
    "Tres: CREATE, ALTER i UPDATE",
    "Cap"
  ], a:1, w:"Opció 1: dins del CREATE TABLE (pares primer). Opció 2: ALTER TABLE al final (ordre lliure)." },

  { b:8, q:"Amb la FK dins del CREATE TABLE, quin ordre de creació cal?", o:[
    "Primer les filles",
    "Primer les taules pare",
    "Qualsevol ordre",
    "Alfabètic"
  ], a:1, w:"Primer les taules referenciades (pares), després les que contenen la FK (filles)." },

  { b:8, q:"Quin avantatge té afegir les FK amb ALTER TABLE al final?", o:[
    "Ocupa menys espai",
    "No cal pensar l'ordre de creació de les taules",
    "No cal posar noms",
    "És més ràpid"
  ], a:1, w:"Ideal en esquemes grans o amb relacions circulars." },

  { b:8, q:"Què fa MySQL en afegir una FK a taules que ja tenen dades?", o:[
    "No comprova res",
    "Comprova que tots els valors tinguin parella a la taula pare",
    "Esborra les files sense parella",
    "Posa NULL a totes"
  ], a:1, w:"Si algun valor no té parella, l'ALTER TABLE dona error." },

  { b:8, q:"En l'esquema genere → llibre → prestec, quin és l'ordre d'eliminació?", o:[
    "genere, llibre, prestec",
    "prestec, llibre, genere",
    "llibre, genere, prestec",
    "Qualsevol"
  ], a:1, w:"L'eliminació va en ordre invers al de creació: primer les filles." },

  { b:8, q:"Què vol dir que un script DDL és idempotent?", o:[
    "Que s'executa molt ràpid",
    "Que es pot executar diverses vegades i sempre dona el mateix resultat",
    "Que no té comentaris",
    "Que només funciona un cop"
  ], a:1, w:"S'aconsegueix amb DROP … IF EXISTS i CREATE … IF NOT EXISTS." },

  { b:8, q:"Quina és la convenció de noms recomanada per a taules?", o:[
    "Majúscules i espais",
    "Minúscules, snake_case, sense accents i en singular",
    "CamelCase i en plural",
    "Amb accents per llegir-ho millor"
  ], a:1, w:"Per exemple: client, linia_factura. Sense accents ni espais." },

  { b:8, q:"Què ha d'incloure sempre una FK segons les bones pràctiques?", o:[
    "ON DELETE i ON UPDATE explícits",
    "Un índex FULLTEXT",
    "Un CHECK",
    "Un trigger"
  ], a:0, w:"Escriure sempre les accions referencials fa el codi més clar i evita sorpreses." },

  { b:8, q:"Com es fa reexecutable un script que crea una base de dades?", o:[
    "Amb CREATE DATABASE sempre",
    "Amb DROP DATABASE IF EXISTS i CREATE DATABASE",
    "Amb DELETE DATABASE",
    "Amb TRUNCATE DATABASE"
  ], a:1, w:"DROP … IF EXISTS i CREATE … IF NOT EXISTS fan l'script idempotent." },

  { b:8, q:"Quina ordre deixa una taula buida però conserva l'estructura?", o:["DROP TABLE","DELETE TABLE","TRUNCATE TABLE","ALTER TABLE"], a:2, w:"TRUNCATE buida les files i reinicia l'AUTO_INCREMENT, però manté l'estructura." }
];
