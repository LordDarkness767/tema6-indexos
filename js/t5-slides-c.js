/* Tema 5 · Diapositives 48-66 */
window.T5_SLIDES_C = [
  {
    n: 48, kind: "bloc", bloc: 6, blocNum: "Bloc 6",
    title: "Modificar i eliminar taules",
    html: `<p>DESCRIBE, ALTER TABLE, DROP, TRUNCATE i DELETE.</p>`
  },
  {
    n: 49, kind: "content", bloc: 6, title: "Consultar l'estructura d'una taula",
    html: `
      <p class="kicker">Bloc 6 · Inspecció</p>
      <h2>Consultar l'estructura d'una taula</h2>
      <pre class="code"><code>DESCRIBE empleat;
-- també: DESC empleat, SHOW COLUMNS FROM empleat, EXPLAIN empleat
SHOW TABLES;
SHOW CREATE TABLE empleat;</code></pre>
      <div class="table-wrap"><table>
        <thead><tr><th>Field</th><th>Type</th><th>Null</th><th>Key</th><th>Default</th><th>Extra</th></tr></thead>
        <tbody>
          <tr><td>id</td><td>int unsigned</td><td>NO</td><td>PRI</td><td>NULL</td><td>auto_increment</td></tr>
          <tr><td>dni</td><td>char(9)</td><td>NO</td><td>UNI</td><td>NULL</td><td></td></tr>
          <tr><td>salari</td><td>decimal(8,2)</td><td>NO</td><td></td><td>1200.00</td><td></td></tr>
          <tr><td>actiu</td><td>tinyint(1)</td><td>NO</td><td></td><td>1</td><td></td></tr>
        </tbody>
      </table></div>
      <p class="muted"><code class="inline">SHOW CREATE TABLE</code> mostra el CREATE TABLE complet, amb noms de restriccions. A T-SQL: <code class="inline">EXEC sp_help 'empleat';</code> · Fes un DESCRIBE després de cada ALTER TABLE.</p>
    `
  },
  {
    n: 50, kind: "content", bloc: 6, title: "ALTER TABLE: visió general",
    html: `
      <p class="kicker">Bloc 6 · ALTER TABLE</p>
      <h2>ALTER TABLE: visió general</h2>
      <p>ALTER TABLE modifica l'estructura d'una taula que ja existeix, <strong>sense perdre les dades</strong> que conté.</p>
      <div class="grid-2">
        <div class="card"><h3>Columnes</h3><p><code class="inline">ADD COLUMN</code> · <code class="inline">DROP COLUMN</code> · <code class="inline">MODIFY COLUMN</code> · <code class="inline">CHANGE COLUMN</code> · <code class="inline">RENAME COLUMN</code></p></div>
        <div class="card"><h3>Valors per defecte</h3><p><code class="inline">ALTER COLUMN … SET DEFAULT</code><br><code class="inline">ALTER COLUMN … DROP DEFAULT</code></p></div>
        <div class="card"><h3>Restriccions</h3><p><code class="inline">ADD PRIMARY KEY</code> · <code class="inline">ADD CONSTRAINT …</code> · <code class="inline">DROP PRIMARY KEY</code> · <code class="inline">DROP FOREIGN KEY</code> · <code class="inline">DROP CHECK</code></p></div>
        <div class="card"><h3>Taula</h3><p><code class="inline">RENAME TO</code> · <code class="inline">ENGINE = …</code> · <code class="inline">AUTO_INCREMENT = …</code></p></div>
      </div>
    `
  },
  {
    n: 51, kind: "content", bloc: 6, title: "Afegir columnes: ADD COLUMN",
    html: `
      <p class="kicker">Bloc 6 · ADD COLUMN</p>
      <h2>Afegir columnes: ADD COLUMN</h2>
      <pre class="code"><code>ALTER TABLE taula
ADD [COLUMN] nom tipus [restriccions] [FIRST | AFTER columna];</code></pre>
      <div class="grid-3">
        <div class="card"><h3>Al final (per defecte)</h3><pre class="code"><code>ALTER TABLE alumne
ADD COLUMN email
VARCHAR(100);</code></pre><p class="muted">id · nom · cognom · edat · email</p></div>
        <div class="card"><h3>Després d'una columna</h3><pre class="code"><code>ALTER TABLE alumne
ADD COLUMN dni CHAR(9)
NOT NULL AFTER id;</code></pre><p class="muted">id · dni · nom · cognom · edat</p></div>
        <div class="card"><h3>A la primera posició</h3><pre class="code"><code>ALTER TABLE alumne
ADD COLUMN codi INT FIRST;</code></pre><p class="muted">codi · id · nom · cognom · edat</p></div>
      </div>
      <div class="warn">Si la taula ja té files i la nova columna és NOT NULL sense DEFAULT, MySQL hi posa el valor implícit del tipus (0 per als números, cadena buida per als textos).</div>
    `
  },
  {
    n: 52, kind: "content", bloc: 6, title: "Eliminar columnes: DROP COLUMN",
    html: `
      <p class="kicker">Bloc 6 · DROP COLUMN</p>
      <h2>Eliminar columnes: DROP COLUMN</h2>
      <pre class="code"><code>ALTER TABLE alumne DROP COLUMN edat;

-- Diverses columnes alhora
ALTER TABLE alumne
DROP COLUMN edat, DROP COLUMN cognom;</code></pre>
      <div class="warn"><strong>Compte:</strong>
        <ul>
          <li>Les dades de la columna es perden <strong>per sempre</strong>.</li>
          <li>Si la columna forma part d'una clau forana, cal eliminar abans la FK.</li>
          <li>No es pot eliminar l'única columna d'una taula.</li>
        </ul>
      </div>
      <p class="muted">A T-SQL la sintaxi és la mateixa, però si la columna té un DEFAULT primer cal eliminar aquella restricció.</p>
    `
  },
  {
    n: 53, kind: "content", bloc: 6, title: "Modificar columnes: MODIFY, CHANGE i RENAME",
    html: `
      <p class="kicker">Bloc 6 · Tres ordres</p>
      <h2>Modificar columnes: MODIFY, CHANGE i RENAME</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Clàusula</th><th>Canvia el nom?</th><th>Canvia el tipus?</th><th>Sintaxi</th></tr></thead>
        <tbody>
          <tr><td><code class="inline">MODIFY COLUMN</code></td><td>No</td><td>Sí</td><td>MODIFY col tipus_nou [restriccions]</td></tr>
          <tr><td><code class="inline">CHANGE COLUMN</code></td><td>Sí</td><td>Sí</td><td>CHANGE col_vella col_nova tipus [restr.]</td></tr>
          <tr><td><code class="inline">RENAME COLUMN</code></td><td>Sí</td><td>No</td><td>RENAME COLUMN col_vella TO col_nova</td></tr>
        </tbody>
      </table></div>
      <pre class="code"><code>ALTER TABLE alumne MODIFY nom VARCHAR(60);
ALTER TABLE alumne CHANGE cognom cognoms VARCHAR(80);
ALTER TABLE alumne RENAME COLUMN cognoms TO llinatges;</code></pre>
      <div class="ok">Amb <strong>RENAME COLUMN</strong> no cal tornar a escriure el tipus: és l'opció més segura per només canviar el nom.</div>
    `
  },
  {
    n: 54, kind: "content", bloc: 6, title: "Compte amb MODIFY: es reescriu tota la definició",
    html: `
      <p class="kicker">Bloc 6 · Risc</p>
      <h2>Compte amb MODIFY: es reescriu tota la definició</h2>
      <p>Definició actual: <code class="inline">nom VARCHAR(30) NOT NULL DEFAULT 'Anònim'</code></p>
      <div class="grid-2">
        <div class="card"><h3 class="tag-no">Incorrecte</h3><pre class="code"><code>ALTER TABLE alumne
MODIFY nom VARCHAR(60);</code></pre><p>Hem perdut NOT NULL i DEFAULT: <code class="inline">nom VARCHAR(60)</code> admet NULL i no té DEFAULT.</p></div>
        <div class="card"><h3 class="tag-ok">Correcte</h3><pre class="code"><code>ALTER TABLE alumne
MODIFY nom VARCHAR(60)
NOT NULL DEFAULT 'Anònim';</code></pre><p>Mida nova i es mantenen les propietats.</p></div>
      </div>
      <ul>
        <li><strong>Reduir la mida</strong>: VARCHAR(60) → VARCHAR(5) amb noms llargs → <strong>ERROR 1265 Data truncated</strong>.</li>
        <li><strong>Tipus incompatible</strong>: VARCHAR → INT amb valors com 'abc' → error de conversió.</li>
        <li><strong>Columnes amb FK</strong>: el tipus ha de continuar sent igual al de la columna referenciada.</li>
      </ul>
    `
  },
  {
    n: 55, kind: "content", bloc: 6, title: "Canviar el valor per defecte",
    html: `
      <p class="kicker">Bloc 6 · DEFAULT</p>
      <h2>Canviar el valor per defecte</h2>
      <div class="grid-2">
        <div class="card"><h3>Posar o canviar el DEFAULT</h3><pre class="code"><code>ALTER TABLE alumne
ALTER COLUMN curs SET DEFAULT 1;</code></pre></div>
        <div class="card"><h3>Treure el DEFAULT</h3><pre class="code"><code>ALTER TABLE alumne
ALTER COLUMN curs DROP DEFAULT;</code></pre></div>
      </div>
      <div class="ok"><strong>Avantatge:</strong> ALTER COLUMN només toca el valor per defecte: no cal repetir el tipus ni la resta de propietats (a diferència de MODIFY).</div>
      <p class="muted">A T-SQL el DEFAULT és una restricció amb nom: <code class="inline">ADD CONSTRAINT df_alumne_curs DEFAULT 1 FOR curs;</code> / <code class="inline">DROP CONSTRAINT df_alumne_curs;</code>. El canvi de DEFAULT <strong>només afecta les files noves</strong>.</p>
    `
  },
  {
    n: 56, kind: "content", bloc: 6, title: "Afegir i eliminar restriccions",
    html: `
      <p class="kicker">Bloc 6 · Restriccions</p>
      <h2>Afegir i eliminar restriccions</h2>
      <div class="table-wrap"><table>
        <thead><tr><th></th><th>Afegir</th><th>Eliminar</th></tr></thead>
        <tbody>
          <tr><td><strong>PRIMARY KEY</strong></td><td>ADD CONSTRAINT pk_alumne PRIMARY KEY (id);</td><td>DROP PRIMARY KEY;</td></tr>
          <tr><td><strong>UNIQUE</strong></td><td>ADD CONSTRAINT uq_alumne_email UNIQUE (email);</td><td>DROP CONSTRAINT uq_alumne_email;</td></tr>
          <tr><td><strong>CHECK</strong></td><td>ADD CONSTRAINT chk_alumne_edat CHECK (edat &gt;= 16);</td><td>DROP CHECK chk_alumne_edat;</td></tr>
        </tbody>
      </table></div>
      <div class="warn">Si la PK té AUTO_INCREMENT, primer cal treure'l (<code class="inline">MODIFY id INT</code>) abans de <code class="inline">DROP PRIMARY KEY</code>. <code class="inline">DROP CONSTRAINT</code> genèric: MySQL 8.0.19+.</div>
    `
  },
  {
    n: 57, kind: "content", bloc: 6, title: "Afegir i eliminar claus foranes",
    html: `
      <p class="kicker">Bloc 6 · Claus foranes</p>
      <h2>Afegir i eliminar claus foranes</h2>
      <pre class="code"><code>ALTER TABLE matricula
ADD CONSTRAINT fk_matricula_alumne
FOREIGN KEY (alumne_id) REFERENCES alumne(id)
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE matricula
DROP FOREIGN KEY fk_matricula_alumne;</code></pre>
      <div class="warn">Per eliminar una FK cal saber el seu <strong>nom</strong>: posa-n'hi sempre un! Si no el recordes: <code class="inline">SHOW CREATE TABLE matricula;</code></div>
      <p>Per canviar les accions ON DELETE / ON UPDATE no hi ha cap «MODIFY FOREIGN KEY»: s'elimina i es torna a crear.</p>
      <ol class="flow"><li>DROP FOREIGN KEY fk_…</li><li>ADD CONSTRAINT fk_… FOREIGN KEY … ON DELETE SET NULL</li></ol>
    `
  },
  {
    n: 58, kind: "content", bloc: 6, title: "Reanomenar taules i fer diversos canvis alhora",
    html: `
      <p class="kicker">Bloc 6 · RENAME</p>
      <h2>Reanomenar taules i fer diversos canvis alhora</h2>
      <div class="grid-2">
        <div class="card"><h3>Opció 1</h3><pre class="code"><code>ALTER TABLE alumne
RENAME TO estudiant;</code></pre></div>
        <div class="card"><h3>Opció 2 (MySQL)</h3><pre class="code"><code>RENAME TABLE estudiant TO alumne;</code></pre><p class="muted">A T-SQL: <code class="inline">EXEC sp_rename 'alumne', 'estudiant';</code></p></div>
      </div>
      <pre class="code"><code>ALTER TABLE alumne
ADD COLUMN telefon CHAR(9) AFTER nom,
MODIFY COLUMN nom VARCHAR(60) NOT NULL,
DROP COLUMN edat,
RENAME COLUMN cognom TO cognoms;</code></pre>
      <div class="ok">Les operacions se separen amb comes. Es fan totes de cop: és més ràpid i, si n'hi ha una d'errònia, <strong>no s'aplica cap</strong>.</div>
    `
  },
  {
    n: 59, kind: "content", bloc: 6, title: "ALTER TABLE: MySQL vs T-SQL",
    html: `
      <p class="kicker">Bloc 6 · Comparativa</p>
      <h2>ALTER TABLE: MySQL vs T-SQL</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Operació</th><th>MySQL</th><th>T-SQL</th></tr></thead>
        <tbody>
          <tr><td>Afegir columna</td><td>ADD COLUMN c tipus</td><td>ADD c tipus</td></tr>
          <tr><td>Eliminar columna</td><td>DROP COLUMN c</td><td>DROP COLUMN c</td></tr>
          <tr><td>Canviar tipus</td><td>MODIFY COLUMN c tipus</td><td>ALTER COLUMN c tipus</td></tr>
          <tr><td>Reanomenar columna</td><td>RENAME COLUMN a TO b</td><td>EXEC sp_rename 't.a', 'b', 'COLUMN'</td></tr>
          <tr><td>Reanomenar taula</td><td>RENAME TO nou</td><td>EXEC sp_rename 't', 'nou'</td></tr>
          <tr><td>Valor per defecte</td><td>ALTER COLUMN c SET DEFAULT v</td><td>ADD CONSTRAINT df DEFAULT v FOR c</td></tr>
          <tr><td>Eliminar PK</td><td>DROP PRIMARY KEY</td><td>DROP CONSTRAINT pk_nom</td></tr>
          <tr><td>Posició de la columna</td><td>FIRST / AFTER col</td><td>No es pot triar</td></tr>
        </tbody>
      </table></div>
    `
  },
  {
    n: 60, kind: "content", bloc: 6, title: "Eliminar taules: DROP, TRUNCATE i DELETE",
    html: `
      <p class="kicker">Bloc 6 · Tres maneres</p>
      <h2>Eliminar taules: DROP, TRUNCATE i DELETE</h2>
      <div class="grid-3">
        <div class="card"><h3>DROP TABLE</h3><p class="badge small">DDL</p><p>Elimina la taula: <strong>estructura i dades</strong>.</p><pre class="code"><code>DROP TABLE alumne;</code></pre></div>
        <div class="card"><h3>TRUNCATE TABLE</h3><p class="badge small">DDL</p><p>Buida totes les files i <strong>reincia l'AUTO_INCREMENT</strong>. L'estructura es manté.</p><pre class="code"><code>TRUNCATE TABLE alumne;</code></pre></div>
        <div class="card"><h3>DELETE FROM</h3><p class="badge small">DML</p><p>Esborra les files que compleixen la condició. Es pot <strong>desfer amb ROLLBACK</strong>.</p><pre class="code"><code>DELETE FROM alumne
WHERE curs = 2;</code></pre></div>
      </div>
      <div class="warn">No es pot fer DROP ni TRUNCATE d'una taula referenciada per una FK: primer s'eliminen les taules filles. Usa <code class="inline">DROP TABLE IF EXISTS</code> als scripts.</div>
    `
  },
  {
    n: 61, kind: "bloc", bloc: 7, blocNum: "Bloc 7",
    title: "Integritat referencial",
    html: `<p>Claus foranes i coherència entre taules: ON DELETE i ON UPDATE.</p>`
  },
  {
    n: 62, kind: "content", bloc: 7, title: "Integritat referencial",
    html: `
      <p class="kicker">Bloc 7 · Concepte</p>
      <h2>Integritat referencial</h2>
      <p>Garanteix que les relacions entre taules són coherents: una clau forana (FK) només pot contenir valors que existeixin a la clau primària (PK) referenciada, o bé NULL.</p>
      <div class="grid-3">
        <div class="card"><h3>Consistència de valors</h3><p>Cada <code class="inline">DNI_client</code> ha d'existir a <code class="inline">CLIENT.DNI</code> (o ser NULL si s'admet).</p></div>
        <div class="card"><h3>Consistència de tipus</h3><p>La FK i la PK referenciada han de tenir el <strong>mateix tipus</strong>: CHAR(9) i CHAR(9).</p></div>
        <div class="card"><h3>Ordre</h3><p>La taula pare ha d'existir <strong>abans</strong> de crear la FK de la taula filla.</p></div>
      </div>
      <div class="note">Exemple: cada factura pertany a un client. No hauríem de poder crear una factura per a un DNI que no és a CLIENT.</div>
    `
  },
  {
    n: 63, kind: "content", bloc: 7, title: "Integritat referencial: el codi",
    html: `
      <p class="kicker">Bloc 7 · Implementació</p>
      <h2>Integritat referencial: el codi</h2>
      <pre class="code"><code>-- 1. Primer la taula pare
CREATE TABLE IF NOT EXISTS Client (
  DNI CHAR(9),
  nom VARCHAR(50) NOT NULL,
  PRIMARY KEY (DNI)
);

-- 2. Després la taula filla amb la FK
CREATE TABLE IF NOT EXISTS Factura (
  numero    INT,
  data      DATE NOT NULL,
  clientDNI CHAR(9),
  PRIMARY KEY (numero),
  CONSTRAINT fk_factura_client FOREIGN KEY (clientDNI)
    REFERENCES Client(DNI)
);</code></pre>
      <div class="warn">Si creem factura abans que client: <strong>ERROR 1824</strong>: Failed to open the referenced table 'client'. <strong>L'ordre de creació importa!</strong></div>
    `
  },
  {
    n: 64, kind: "content", bloc: 7, title: "Integritat referencial: exemple",
    html: `
      <p class="kicker">Bloc 7 · Dades</p>
      <h2>Integritat referencial: exemple</h2>
      <div class="grid-2">
        <div class="card"><h3>CLIENT</h3><div class="table-wrap"><table>
          <thead><tr><th>DNI</th><th>Nom</th></tr></thead>
          <tbody><tr><td>12345678A</td><td>Marta</td></tr><tr><td>87654321Z</td><td>Joan</td></tr><tr><td>22233344G</td><td>Arnau</td></tr><tr><td>33344477J</td><td>Sara</td></tr></tbody>
        </table></div></div>
        <div class="card"><h3>FACTURA</h3><div class="table-wrap"><table>
          <thead><tr><th>Número</th><th>Data</th><th>ClientDNI</th></tr></thead>
          <tbody><tr><td>1001</td><td>2024-08-13</td><td>22233344G</td></tr><tr><td>1002</td><td>2024-09-02</td><td>12345678A</td></tr><tr><td>1003</td><td>2024-09-21</td><td>66666666D ✗</td></tr><tr><td>1004</td><td>2024-10-01</td><td>12345678A</td></tr></tbody>
        </table></div></div>
      </div>
      <div class="warn">La fila 1003 referencia <code class="inline">66666666D</code>, que no existeix a CLIENT: la FK ho impedeix.</div>
      <p class="muted">FACTURA no té per què referenciar tots els clients, però sí que cada <code class="inline">ClientDNI</code> ha de correspondre a un client registrat.</p>
    `
  },
  {
    n: 65, kind: "content", bloc: 7, title: "Mateix tipus de dada",
    html: `
      <p class="kicker">Bloc 7 · Tipus</p>
      <h2>Mateix tipus de dada</h2>
      <pre class="code"><code>CREATE TABLE genere (
  nom VARCHAR(20),
  PRIMARY KEY (nom)
);
CREATE TABLE llibre (
  ISBN CHAR(13),
  titol VARCHAR(100) NOT NULL,
  totalExemplars TINYINT NOT NULL DEFAULT 1,
  genereNom VARCHAR(20),
  PRIMARY KEY (ISBN),
  CONSTRAINT fk_llibre_genere FOREIGN KEY (genereNom)
    REFERENCES genere(nom)
);</code></pre>
      <div class="table-wrap"><table>
        <thead><tr><th>FK</th><th>Referencia</th><th>Tipus</th></tr></thead>
        <tbody>
          <tr><td>genereNom</td><td>genere.nom</td><td>VARCHAR(20)</td></tr>
          <tr><td>sociCodi</td><td>soci.codi</td><td>INT</td></tr>
          <tr><td>llibreISBN</td><td>llibre.ISBN</td><td>CHAR(13)</td></tr>
        </tbody>
      </table></div>
      <div class="warn">La FK i la PK referenciada han de tenir <strong>exactament el mateix tipus</strong>.</div>
    `
  },
  {
    n: 66, kind: "content", bloc: 7, title: "Propietats de la clau forana: NULL o NOT NULL",
    html: `
      <p class="kicker">Bloc 7 · Participació</p>
      <h2>Propietats de la clau forana: NULL o NOT NULL</h2>
      <p>A més del tipus, cal decidir si la FK permet <strong>valors NULL</strong> o no. Depèn de la <strong>participació</strong> de l'entitat:</p>
      <div class="grid-2">
        <div class="card"><h3>Participació total</h3><p>Tot llibre <strong>ha</strong> de tenir un gènere → FK <code class="inline">NOT NULL</code>.</p></div>
        <div class="card"><h3>Participació parcial</h3><p>Hi pot haver llibres <strong>sense</strong> gènere → FK admet <code class="inline">NULL</code>.</p></div>
      </div>
      <div class="note">Si la participació és parcial, la FK podrà permetre NULL; en cas contrari, NO. És una decisió de disseny, no una limitació de MySQL.</div>
    `
  }
];
