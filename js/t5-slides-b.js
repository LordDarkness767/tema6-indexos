/* Tema 5 · Diapositives 23-47 */
window.T5_SLIDES_B = [
  {
    n: 23, kind: "bloc", bloc: 4, blocNum: "Bloc 4",
    title: "Creació de taules",
    html: `<p>CREATE TABLE, restriccions i propietats dels camps.</p>`
  },
  {
    n: 24, kind: "content", bloc: 4, title: "CREATE TABLE: sintaxi",
    html: `
      <p class="kicker">Bloc 4 · Estructura</p>
      <h2>CREATE TABLE: sintaxi</h2>
      <pre class="code"><code>CREATE TABLE [IF NOT EXISTS] nom_taula (
  columna1 tipus [restriccions],
  columna2 tipus [restriccions],
  ...
  [restriccions de taula]
) [ENGINE = InnoDB];</code></pre>
      <ul>
        <li><strong>nom_taula</strong>: únic dins la base de dades.</li>
        <li><strong>columna tipus</strong>: cada columna amb el seu tipus de dades.</li>
        <li><strong>restriccions</strong>: NOT NULL, DEFAULT, UNIQUE, CHECK, PRIMARY KEY…</li>
        <li><strong>ENGINE</strong>: motor d'emmagatzematge (MySQL).</li>
      </ul>
      <div class="note"><strong>InnoDB</strong> és el motor per defecte de MySQL 8: suporta claus foranes i transaccions. L'antic <strong>MyISAM</strong> no comprova les claus foranes.</div>
    `
  },
  {
    n: 25, kind: "content", bloc: 4, title: "Restriccions de columna i de taula",
    html: `
      <p class="kicker">Bloc 4 · Restriccions</p>
      <h2>Restriccions de columna i de taula</h2>
      <p>Una restricció es pot escriure al costat de la columna o al final de la taula, on li podem posar nom.</p>
      <div class="grid-2">
        <div class="card"><h3>De columna</h3><pre class="code"><code>CREATE TABLE soci (
  dni   CHAR(9) PRIMARY KEY,
  email VARCHAR(100) UNIQUE,
  edat  TINYINT CHECK (edat &gt;= 16)
);</code></pre></div>
        <div class="card"><h3>De taula (amb nom)</h3><pre class="code"><code>CREATE TABLE soci (
  dni   CHAR(9),
  email VARCHAR(100),
  edat  TINYINT,
  CONSTRAINT pk_soci PRIMARY KEY (dni),
  CONSTRAINT uq_soci_email UNIQUE (email),
  CONSTRAINT chk_soci_edat CHECK (edat &gt;= 16)
);</code></pre></div>
      </div>
      <p><strong>Quan cal la versió de taula?</strong> Si afecta diverses columnes (<code class="inline">PRIMARY KEY (soci, llibre, data)</code>) o si volem posar-hi nom per modificar-la o eliminar-la després.</p>
      <div class="note">Convenció: <code class="inline">pk_taula</code> · <code class="inline">fk_taula_referenciada</code> · <code class="inline">uq_taula_camp</code> · <code class="inline">chk_taula_camp</code>.</div>
    `
  },
  {
    n: 26, kind: "content", bloc: 4, title: "Exemple: taula registre",
    html: `
      <p class="kicker">Bloc 4 · Cas pràctic</p>
      <h2>Exemple: taula registre</h2>
      <pre class="code"><code>CREATE TABLE IF NOT EXISTS registre (
  usuari   VARCHAR(20) COLLATE utf8mb4_bin,
  pass     VARCHAR(255) NOT NULL,       -- hash, mai en clar
  email    VARCHAR(100) UNIQUE,         -- sense duplicats
  data_reg DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  punts    INT DEFAULT 0,
  PRIMARY KEY (usuari)
) ENGINE = InnoDB;</code></pre>
      <ul>
        <li><strong>COLLATE utf8mb4_bin</strong>: l'usuari distingeix majúscules: «Anna» ≠ «anna».</li>
        <li><strong>VARCHAR(255)</strong>: les contrasenyes es guarden xifrades (hash), que són llargues.</li>
        <li><strong>UNIQUE</strong>: no hi pot haver dos registres amb el mateix email.</li>
        <li><strong>DEFAULT CURRENT_TIMESTAMP</strong>: si no s'indica, es guarda el moment de l'alta.</li>
      </ul>
    `
  },
  {
    n: 27, kind: "content", bloc: 4, title: "El mateix exemple a T-SQL",
    html: `
      <p class="kicker">Bloc 4 · Comparativa</p>
      <h2>El mateix exemple a T-SQL</h2>
      <pre class="code"><code>CREATE TABLE registre (
  usuari   VARCHAR(20)
           COLLATE Latin1_General_100_CS_AS,
  pass     VARCHAR(255) NOT NULL,
  email    VARCHAR(100) UNIQUE,
  data_reg DATETIME2 NOT NULL DEFAULT GETDATE(),
  punts    INT DEFAULT 0,
  PRIMARY KEY (usuari)
);</code></pre>
      <div class="table-wrap"><table>
        <thead><tr><th>Concepte</th><th>MySQL</th><th>T-SQL</th></tr></thead>
        <tbody>
          <tr><td>Autonumèric</td><td>AUTO_INCREMENT</td><td>IDENTITY(1,1)</td></tr>
          <tr><td>Booleà</td><td>BOOLEAN</td><td>BIT</td></tr>
          <tr><td>Data i hora</td><td>DATETIME</td><td>DATETIME2</td></tr>
          <tr><td>Text llarg</td><td>TEXT</td><td>VARCHAR(MAX)</td></tr>
          <tr><td>Unicode</td><td>utf8mb4</td><td>NVARCHAR</td></tr>
          <tr><td>Sense signe</td><td>UNSIGNED</td><td>—</td></tr>
          <tr><td>Motor</td><td>ENGINE=…</td><td>—</td></tr>
          <tr><td>IF NOT EXISTS</td><td>Sí</td><td>No (cal comprovar OBJECT_ID)</td></tr>
        </tbody>
      </table></div>
      <div class="warn">A T-SQL, <code class="inline">TIMESTAMP</code> no és una data: guarda un comptador binari. Per a dates cal <code class="inline">DATETIME2</code>.</div>
    `
  },
  {
    n: 28, kind: "content", bloc: 4, title: "Propietats dels camps",
    html: `
      <p class="kicker">Bloc 4 · Propietats</p>
      <h2>Propietats dels camps</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Propietat</th><th>Què fa</th><th>Exemple</th></tr></thead>
        <tbody>
          <tr><td>NOT NULL</td><td>El camp és obligatori</td><td>nom VARCHAR(50) NOT NULL</td></tr>
          <tr><td>DEFAULT</td><td>Valor si no se n'indica cap</td><td>punts INT DEFAULT 0</td></tr>
          <tr><td>AUTO_INCREMENT</td><td>Número automàtic consecutiu</td><td>id INT AUTO_INCREMENT</td></tr>
          <tr><td>UNIQUE</td><td>No es poden repetir valors</td><td>email VARCHAR(100) UNIQUE</td></tr>
          <tr><td>CHECK</td><td>Condició que han de complir els valors</td><td>CHECK (edat &gt;= 18)</td></tr>
          <tr><td>PRIMARY KEY</td><td>Identifica cada fila (única i no nul·la)</td><td>PRIMARY KEY (dni)</td></tr>
          <tr><td>UNSIGNED</td><td>Només valors positius (MySQL)</td><td>edat TINYINT UNSIGNED</td></tr>
          <tr><td>COMMENT</td><td>Documenta la columna</td><td>COMMENT 'en euros'</td></tr>
        </tbody>
      </table></div>
      <p class="muted">Per veure els comentaris: <code class="inline">SHOW FULL COLUMNS FROM taula;</code>. <strong>ZEROFILL</strong> està obsolet des de MySQL 8.0.17: millor <code class="inline">LPAD()</code> a la consulta.</p>
    `
  },
  {
    n: 29, kind: "content", bloc: 4, title: "NOT NULL i DEFAULT",
    html: `
      <p class="kicker">Bloc 4 · Valors per defecte</p>
      <h2>NOT NULL i DEFAULT</h2>
      <pre class="code"><code>CREATE TABLE producte (
  codi  INT PRIMARY KEY,
  nom   VARCHAR(50) NOT NULL,
  estoc INT NOT NULL DEFAULT 0,
  alta  DATE DEFAULT (CURRENT_DATE)
);

INSERT INTO producte (codi, nom) VALUES (1, 'Ratolí');</code></pre>
      <div class="ok">Resultat: <code class="inline">1 · Ratolí · 0 · 2025-10-01</code>. Els camps amb DEFAULT s'han omplert sols.</div>
      <div class="warn">Si falta un NOT NULL sense DEFAULT: <strong>ERROR 1364</strong>: Field 'nom' doesn't have a default value.</div>
      <p><strong>NULL</strong> vol dir «valor desconegut»: no és 0 ni cadena buida.</p>
      <p class="muted">Una expressió com a valor per defecte (<code class="inline">CURRENT_DATE</code>, <code class="inline">UUID()</code>…) va entre parèntesis a MySQL 8.0.13+. <code class="inline">CURRENT_TIMESTAMP</code> és una excepció: no en necessita.</p>
    `
  },
  {
    n: 30, kind: "content", bloc: 4, title: "AUTO_INCREMENT",
    html: `
      <p class="kicker">Bloc 4 · Autonumèrics</p>
      <h2>AUTO_INCREMENT</h2>
      <pre class="code"><code>CREATE TABLE client (
  id  INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL
) AUTO_INCREMENT = 1000;

INSERT INTO client (nom) VALUES ('Marta'), ('Joan'), ('Arnau');</code></pre>
      <div class="ok">Resultat: <strong>1000 Marta · 1001 Joan · 1002 Arnau</strong>. Si esborrem el 1002, el següent serà el 1003: els números <strong>no es reutilitzen</strong>.</div>
      <ul>
        <li>Només n'hi pot haver <strong>un per taula</strong> i ha de ser clau.</li>
        <li>Només en columnes <strong>enteres</strong>.</li>
        <li>Comença per 1 i suma 1 (si no s'indica el contrari).</li>
        <li>A T-SQL: <code class="inline">IDENTITY(1000, 1)</code> (inici, increment).</li>
      </ul>
    `
  },
  {
    n: 31, kind: "content", bloc: 4, title: "Modificar l'AUTO_INCREMENT",
    html: `
      <p class="kicker">Bloc 4 · Comptador</p>
      <h2>Modificar l'AUTO_INCREMENT</h2>
      <pre class="code"><code>-- Fixar el valor del pròxim id
ALTER TABLE client AUTO_INCREMENT = 5000;
-- Treure l'atribut i tornar-lo a posar
ALTER TABLE client MODIFY id INT;
ALTER TABLE client MODIFY id INT AUTO_INCREMENT;
SELECT LAST_INSERT_ID();          -- últim id creat
SHOW TABLE STATUS LIKE 'client';</code></pre>
      <div class="table-wrap"><table>
        <thead><tr><th>Situació</th><th>Pròxim id</th></tr></thead>
        <tbody>
          <tr><td>INSERT amb un id explícit = 2000</td><td>2001</td></tr>
          <tr><td>AUTO_INCREMENT = 10 amb MAX(id) = 1002</td><td>1003</td></tr>
          <tr><td>TRUNCATE TABLE client</td><td>1</td></tr>
        </tbody>
      </table></div>
      <p class="muted">No es pot posar un valor inferior al màxim: MySQL l'ajusta a MAX(id)+1. Amb DELETE el comptador <strong>no</strong> es reinicia; amb TRUNCATE, sí. MODIFY reescriu tota la columna: repeteix NOT NULL, UNSIGNED… si els tenia.</p>
    `
  },
  {
    n: 32, kind: "content", bloc: 4, title: "UNIQUE vs PRIMARY KEY",
    html: `
      <p class="kicker">Bloc 4 · Claus</p>
      <h2>UNIQUE vs PRIMARY KEY</h2>
      <div class="table-wrap"><table>
        <thead><tr><th></th><th>PRIMARY KEY</th><th>UNIQUE</th></tr></thead>
        <tbody>
          <tr><td>Quantes per taula</td><td>Només una</td><td>Tantes com calgui</td></tr>
          <tr><td>Valors repetits</td><td>No</td><td>No</td></tr>
          <tr><td>Admet NULL</td><td>Mai</td><td>Sí (diversos NULL a MySQL)</td></tr>
          <tr><td>Funció</td><td>Identificar cada fila</td><td>Claus alternatives</td></tr>
          <tr><td>Referenciable per FK</td><td>Sí (habitual)</td><td>Sí (menys habitual)</td></tr>
        </tbody>
      </table></div>
      <pre class="code"><code>CREATE TABLE alumne (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  dni   CHAR(9) NOT NULL UNIQUE,
  email VARCHAR(100) UNIQUE
);</code></pre>
      <p class="muted"><strong>Clau candidata alternativa:</strong> dni podria ser la PK, però triem un id. Amb UNIQUE + NOT NULL el dni continua sent únic i obligatori.</p>
    `
  },
  {
    n: 33, kind: "content", bloc: 4, title: "CHECK: validar les dades",
    html: `
      <p class="kicker">Bloc 4 · Validació</p>
      <h2>CHECK: validar les dades</h2>
      <p>CHECK defineix una condició que han de complir els valors en inserir o modificar una fila.</p>
      <pre class="code"><code>CREATE TABLE persona (
  dni     CHAR(9) PRIMARY KEY,
  cognoms VARCHAR(40) NOT NULL,
  nom     VARCHAR(20),
  edat    INT,
  ciutat  VARCHAR(20),
  CONSTRAINT chk_persona_edat CHECK (edat &gt;= 18),
  CONSTRAINT chk_persona_ciutat
    CHECK (ciutat IN ('Barcelona', 'Granollers'))
);</code></pre>
      <div class="warn">Valor no permès: <strong>ERROR 3819</strong>: Check constraint 'chk_persona_edat' is violated.</div>
      <p>Condicions habituals: <code class="inline">preu &gt; 0</code> · <code class="inline">nota BETWEEN 0 AND 10</code> · <code class="inline">torn IN ('M','T')</code> · <code class="inline">data_fi &gt;= data_inici</code>.</p>
      <p class="muted">Abans de MySQL 8.0.16, CHECK s'acceptava però <strong>no es comprovava</strong>.</p>
    `
  },
  {
    n: 34, kind: "content", bloc: 4, title: "CHECK amb REGEXP_LIKE",
    html: `
      <p class="kicker">Bloc 4 · Expressions regulars</p>
      <h2>CHECK amb REGEXP_LIKE</h2>
      <p><code class="inline">REGEXP_LIKE(text, patró [, mode])</code> retorna cert si el text segueix el patró. Dins d'un CHECK, MySQL rebutja els valors amb format incorrecte.</p>
      <pre class="code"><code>CREATE TABLE client (
  dni CHAR(9) PRIMARY KEY,
  cp  CHAR(5),
  CONSTRAINT chk_client_dni
    CHECK (REGEXP_LIKE(dni, '^[0-9]{8}[A-Z]$', 'c')),
  CONSTRAINT chk_client_cp
    CHECK (REGEXP_LIKE(cp, '^[0-9]{5}$'))
);</code></pre>
      <div class="warn">'12345678a' falla: la lletra ha de ser majúscula (mode <code class="inline">'c'</code>).</div>
      <p><strong>Patrons habituals:</strong> codi postal <code class="inline">'^[0-9]{5}$'</code> · mòbil <code class="inline">'^[67][0-9]{8}$'</code> · matrícula <code class="inline">'^[0-9]{4}[A-Z]{3}$'</code> · email <code class="inline">'^.+@.+\..+$'</code>.</p>
      <p class="muted">Amb la collation per defecte (utf8mb4_0900_ai_ci), REGEXP_LIKE no distingeix majúscules; el 3r paràmetre 'c' el fa sensible.</p>
    `
  },
  {
    n: 35, kind: "content", bloc: 4, title: "Expressions regulars: sintaxi bàsica",
    html: `
      <p class="kicker">Bloc 4 · Regex</p>
      <h2>Expressions regulars: sintaxi bàsica</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Símbol</th><th>Significat</th><th>Exemple</th></tr></thead>
        <tbody>
          <tr><td><code class="inline">^</code></td><td>Inici del text</td><td>'^A' → comença per A</td></tr>
          <tr><td><code class="inline">$</code></td><td>Final del text</td><td>'a$' → acaba en a</td></tr>
          <tr><td><code class="inline">[abc]</code></td><td>Un caràcter de la llista</td><td>'^[MTN]$' → M, T o N</td></tr>
          <tr><td><code class="inline">[0-9]</code> <code class="inline">[A-Z]</code></td><td>Un caràcter dins d'un rang</td><td>'[0-9]' → un dígit</td></tr>
          <tr><td><code class="inline">{n}</code> <code class="inline">{n,m}</code></td><td>Es repeteix n vegades / entre n i m</td><td>'^[0-9]{5}$' → 5 dígits</td></tr>
          <tr><td><code class="inline">+ * ?</code></td><td>1 o més · 0 o més · 0 o 1</td><td>'^[a-z]+$' → només minúscules</td></tr>
          <tr><td><code class="inline">.</code></td><td>Qualsevol caràcter</td><td>'^.{3}$' → 3 caràcters</td></tr>
          <tr><td><code class="inline">\\.</code></td><td>Un punt literal (cal escapar-lo)</td><td>'\\.cat$' → acaba en .cat</td></tr>
          <tr><td><code class="inline">a|b</code></td><td>Una opció o l'altra</td><td>'^(BCN|GIR)$' → BCN o GIR</td></tr>
        </tbody>
      </table></div>
      <div class="warn">Sense <code class="inline">^</code> i <code class="inline">$</code> el patró pot aparèixer en qualsevol posició: <code class="inline">REGEXP_LIKE('A12345', '[0-9]{5}')</code> és cert. Per validar el camp sencer, posa sempre <code class="inline">^ … $</code>.</div>
    `
  },
  {
    n: 36, kind: "content", bloc: 4, title: "Exemple complet: taula empleat",
    html: `
      <p class="kicker">Bloc 4 · Síntesi</p>
      <h2>Exemple complet: taula empleat</h2>
      <pre class="code"><code>CREATE TABLE IF NOT EXISTS empleat (
  id        INT UNSIGNED AUTO_INCREMENT,   -- 1
  dni       CHAR(9)      NOT NULL,         -- 2
  nom       VARCHAR(50)  NOT NULL,
  email     VARCHAR(100),
  salari    DECIMAL(8,2) NOT NULL DEFAULT 1200.00,  -- 3
  data_alta DATE NOT NULL DEFAULT (CURRENT_DATE),
  actiu     BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT pk_empleat PRIMARY KEY (id),           -- 4
  CONSTRAINT uq_empleat_dni UNIQUE (dni),
  CONSTRAINT uq_empleat_email UNIQUE (email),
  CONSTRAINT chk_empleat_salari CHECK (salari &gt; 0) -- 5
) ENGINE = InnoDB;</code></pre>
      <ol>
        <li>Identificador automàtic i sense negatius.</li>
        <li>DNI obligatori; únic gràcies a <code class="inline">uq_empleat_dni</code>.</li>
        <li>Imports exactes amb DECIMAL i valor per defecte.</li>
        <li>Restriccions de taula amb nom propi.</li>
        <li>El salari ha de ser positiu.</li>
      </ol>
    `
  },
  {
    n: 37, kind: "bloc", bloc: 5, blocNum: "Bloc 5",
    title: "Camps calculats",
    html: `<p>Columnes generades STORED i VIRTUAL, i la diferència amb un càlcul al SELECT.</p>`
  },
  {
    n: 38, kind: "content", bloc: 5, title: "Què és un camp calculat?",
    html: `
      <p class="kicker">Bloc 5 · Concepte</p>
      <h2>Què és un camp calculat?</h2>
      <p>Un camp calculat és un valor que es pot obtenir a partir d'altres columnes de la <strong>mateixa fila</strong>. Exemple: <code class="inline">total = preu × quantitat</code>.</p>
      <div class="grid-2">
        <div class="card"><h3>T · Columna generada</h3><ul><li>El càlcul forma part de l'<strong>estructura</strong> de la taula.</li><li>Es defineix amb <code class="inline">CREATE TABLE</code> o <code class="inline">ALTER TABLE</code>.</li></ul></div>
        <div class="card"><h3>Q · Camp calculat al SELECT</h3><ul><li>El càlcul només existeix en el <strong>resultat</strong> de la consulta.</li><li>No modifica la taula: és un àlies temporal.</li></ul></div>
      </div>
      <div class="note">Al model E/R els atributs derivats no es transformen en columnes normals. Si cal guardar-los, la solució correcta és una <strong>columna generada</strong>: el SGBD en garanteix la coherència.</div>
    `
  },
  {
    n: 39, kind: "content", bloc: 5, title: "Crear una columna generada amb CREATE TABLE",
    html: `
      <p class="kicker">Bloc 5 · Sintaxi</p>
      <h2>Crear una columna generada amb CREATE TABLE</h2>
      <pre class="code"><code>CREATE TABLE vendes (
  id        INT PRIMARY KEY,
  preu      DECIMAL(10,2),
  quantitat INT,
  total     DECIMAL(10,2)
            GENERATED ALWAYS AS (preu * quantitat) STORED
);</code></pre>
      <div class="grid-2">
        <div class="card"><h3>total DECIMAL(10,2)</h3><p>Nom i tipus de la columna.</p></div>
        <div class="card"><h3>GENERATED ALWAYS AS</h3><p>Indica que el valor el calcula MySQL.</p></div>
        <div class="card"><h3>(preu * quantitat)</h3><p>Expressió amb columnes de la mateixa fila.</p></div>
        <div class="card"><h3>STORED</h3><p>Com es guarda: STORED o VIRTUAL.</p></div>
      </div>
    `
  },
  {
    n: 40, kind: "content", bloc: 5, title: "Inserir dades: el total es calcula sol",
    html: `
      <p class="kicker">Bloc 5 · Automatisme</p>
      <h2>Inserir dades: el total es calcula sol</h2>
      <pre class="code"><code>INSERT INTO vendes (id, preu, quantitat)
VALUES (1, 10.50, 3);</code></pre>
      <p>No indiquem el total: MySQL l'omple automàticament amb el resultat de <code class="inline">preu × quantitat</code>.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>id</th><th>preu</th><th>quantitat</th><th>total</th></tr></thead>
        <tbody><tr><td>1</td><td>10.50</td><td>3</td><td><strong>31.50</strong></td></tr></tbody>
      </table></div>
      <div class="ok">El valor depèn sempre de les columnes de la mateixa fila: no hi pot haver incoherències. En fer <code class="inline">UPDATE vendes SET quantitat = 5</code>, el total passa a 52.50.</div>
    `
  },
  {
    n: 41, kind: "content", bloc: 5, title: "No es pot introduir el valor directament",
    html: `
      <p class="kicker">Bloc 5 · Protecció</p>
      <h2>No es pot introduir el valor directament</h2>
      <pre class="code"><code>INSERT INTO vendes (id, preu, quantitat, total)
VALUES (2, 10.50, 3, 50);</code></pre>
      <div class="warn"><strong>ERROR 3105</strong>: The value specified for generated column 'total' in table 'vendes' is not allowed.</div>
      <p>Si deixéssim escriure 50, la dada seria incoherent (10.50 × 3 = 31.50).</p>
      <div class="ok"><strong>Què sí que podem fer:</strong> ometre la columna o usar <code class="inline">DEFAULT</code>:
      <code class="inline">INSERT INTO vendes VALUES (2, 10.50, 3, DEFAULT);</code></div>
    `
  },
  {
    n: 42, kind: "content", bloc: 5, title: "STORED vs VIRTUAL",
    html: `
      <p class="kicker">Bloc 5 · Emmagatzematge</p>
      <h2>STORED vs VIRTUAL</h2>
      <div class="grid-2">
        <div class="card"><h3>STORED</h3><ul>
          <li>El valor calculat <strong>es guarda físicament</strong> al disc.</li>
          <li>Es recalcula quan canvien les columnes de les quals depèn.</li>
          <li>Lectura ràpida: útil si es consulta molt o si s'hi vol posar un <strong>índex</strong>.</li>
          <li>Ocupa espai d'emmagatzematge.</li>
        </ul></div>
        <div class="card"><h3>VIRTUAL</h3><ul>
          <li>El valor <strong>no es guarda</strong>: només es desa la fórmula.</li>
          <li>Es calcula cada vegada que es consulta.</li>
          <li>No ocupa espai, però el càlcul es fa en cada lectura.</li>
          <li>És l'opció <strong>per defecte</strong> si no s'indica res.</li>
        </ul></div>
      </div>
    `
  },
  {
    n: 43, kind: "content", bloc: 5, title: "VIRTUAL és l'opció per defecte",
    html: `
      <p class="kicker">Bloc 5 · Tria</p>
      <h2>VIRTUAL és l'opció per defecte</h2>
      <p>Si no escrivim STORED ni VIRTUAL, MySQL crea una columna VIRTUAL. També es pot ometre <code class="inline">GENERATED ALWAYS</code>:</p>
      <pre class="code"><code>total DECIMAL(10,2) AS (preu * quantitat)
-- equival a
total DECIMAL(10,2) GENERATED ALWAYS AS (preu * quantitat) VIRTUAL</code></pre>
      <div class="table-wrap"><table>
        <thead><tr><th>Criteri</th><th>STORED</th><th>VIRTUAL</th></tr></thead>
        <tbody>
          <tr><td>Espai en disc</td><td>Ocupa espai</td><td>No ocupa espai</td></tr>
          <tr><td>Cost en llegir</td><td>Cap (ja està calculat)</td><td>Es calcula a cada consulta</td></tr>
          <tr><td>Cost en escriure</td><td>Es recalcula en INSERT/UPDATE</td><td>Cap</td></tr>
          <tr><td>Recomanat quan…</td><td>Es consulta molt o es vol indexar</td><td>Càlcul senzill o poc consultat</td></tr>
        </tbody>
      </table></div>
    `
  },
  {
    n: 44, kind: "content", bloc: 5, title: "Afegir-la a una taula existent",
    html: `
      <p class="kicker">Bloc 5 · ALTER TABLE</p>
      <h2>Afegir-la a una taula existent</h2>
      <pre class="code"><code>ALTER TABLE vendes
ADD COLUMN total DECIMAL(10,2)
GENERATED ALWAYS AS (preu * quantitat) STORED;</code></pre>
      <div class="grid-2">
        <div class="card"><h3>Abans</h3><p>id · preu · quantitat<br>1 · 10.50 · 3<br>2 · 4.00 · 5</p></div>
        <div class="card"><h3>Després</h3><p>id · preu · quantitat · total<br>1 · 10.50 · 3 · 31.50<br>2 · 4.00 · 5 · 20.00</p></div>
      </div>
      <div class="note">Amb <strong>STORED</strong>, MySQL calcula el valor de totes les files existents (pot trigar en taules grans). Amb <strong>VIRTUAL</strong>, no cal recalcular res.</div>
    `
  },
  {
    n: 45, kind: "content", bloc: 5, title: "Què es pot posar a l'expressió?",
    html: `
      <p class="kicker">Bloc 5 · Límits</p>
      <h2>Què es pot posar a l'expressió?</h2>
      <div class="grid-2">
        <div class="card"><h3 class="tag-ok">Permès</h3><ul>
          <li>Columnes de la mateixa fila.</li>
          <li>Operadors: + − * /, CONCAT, ROUND…</li>
          <li>Funcions <strong>deterministes</strong> (sempre el mateix resultat).</li>
          <li>Altres columnes generades definides abans.</li>
        </ul></div>
        <div class="card"><h3 class="tag-no">No permès</h3><ul>
          <li>Subconsultes (SELECT dins l'expressió).</li>
          <li>No deterministes: NOW(), RAND(), UUID().</li>
          <li>Variables, paràmetres i funcions emmagatzemades.</li>
          <li>Columnes AUTO_INCREMENT.</li>
        </ul></div>
      </div>
      <pre class="code"><code>-- Correcte
nom_complet VARCHAR(100) AS (CONCAT(nom, ' ', cognom))
-- Error: NOW() no és determinista
edat INT AS (YEAR(NOW()) - YEAR(data_naix))</code></pre>
    `
  },
  {
    n: 46, kind: "content", bloc: 5, title: "Camp calculat en un SELECT",
    html: `
      <p class="kicker">Bloc 5 · Sense crear res</p>
      <h2>Camp calculat en un SELECT</h2>
      <p>Si no volem crear cap columna, podem fer el càlcul només a la consulta:</p>
      <pre class="code"><code>SELECT preu,
       quantitat,
       preu * quantitat AS total
FROM vendes;</code></pre>
      <div class="table-wrap"><table>
        <thead><tr><th>preu</th><th>quantitat</th><th>total</th></tr></thead>
        <tbody><tr><td>10.50</td><td>3</td><td>31.50</td></tr><tr><td>4.00</td><td>5</td><td>20.00</td></tr></tbody>
      </table></div>
      <p class="muted"><code class="inline">total</code> no existeix a la taula: és un àlies (<code class="inline">AS</code>) calculat únicament per a aquesta consulta. Cada vegada que el necessitem, hem de tornar a escriure el càlcul.</p>
    `
  },
  {
    n: 47, kind: "content", bloc: 5, title: "Columna generada vs camp calculat al SELECT",
    html: `
      <p class="kicker">Bloc 5 · Comparativa</p>
      <h2>Columna generada vs camp calculat al SELECT</h2>
      <div class="table-wrap"><table>
        <thead><tr><th></th><th>Columna generada</th><th>Camp calculat al SELECT</th></tr></thead>
        <tbody>
          <tr><td>On existeix</td><td>A l'estructura de la taula</td><td>Només al resultat de la consulta</td></tr>
          <tr><td>Com es crea</td><td>CREATE TABLE / ALTER TABLE</td><td>SELECT … AS àlies</td></tr>
          <tr><td>Es guarda?</td><td>STORED: sí · VIRTUAL: no</td><td>No</td></tr>
          <tr><td>Es pot indexar?</td><td>Sí</td><td>No</td></tr>
          <tr><td>Reutilització</td><td>Disponible a totes les consultes</td><td>Cal repetir el càlcul</td></tr>
        </tbody>
      </table></div>
      <div class="note"><strong>Idea clau:</strong> la columna generada forma part de l'estructura; el camp calculat al SELECT només existeix en el resultat de la consulta.</div>
    `
  }
];
