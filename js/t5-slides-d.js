/* Tema 5 · Diapositives 67-81 */
window.T5_SLIDES_D = [
  {
    n: 67, kind: "content", bloc: 7, title: "Integritat referencial: pèrdua semàntica",
    html: `
      <p class="kicker">Bloc 7 · Límits del DDL</p>
      <h2>Integritat referencial: pèrdua semàntica</h2>
      <p>El model físic <strong>no pot garantir</strong> amb instruccions DDL que es compleixi la relació total de la taula final.</p>
      <div class="warn">En l'exemple de la biblioteca, no es pot garantir que <strong>tot gènere tingui almenys un llibre</strong>. Aquest fet s'anomena <strong>pèrdua semàntica</strong>: perdem part del significat que el model E/R ens proporciona.</div>
      <p>Per solucionar-ho caldria programar un <strong>trigger</strong> que ho comprovi.</p>
    `
  },
  {
    n: 68, kind: "content", bloc: 7, title: "Restriccions referencials: ON DELETE i ON UPDATE",
    html: `
      <p class="kicker">Bloc 7 · Accions</p>
      <h2>Restriccions referencials: ON DELETE i ON UPDATE</h2>
      <p>Què ha de passar amb les files filles quan s'esborra o es modifica la fila pare que referencien?</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Acció</th><th>Què fa</th></tr></thead>
        <tbody>
          <tr><td><strong>CASCADE</strong></td><td>Propaga l'operació: esborra o actualitza també les files filles.</td></tr>
          <tr><td><strong>RESTRICT / NO ACTION</strong></td><td>Impedeix l'operació si hi ha files filles. És el comportament per defecte.</td></tr>
          <tr><td><strong>SET NULL</strong></td><td>Posa NULL a la FK de les files filles. La FK ha d'admetre NULL.</td></tr>
          <tr><td><strong>SET DEFAULT</strong></td><td>Posa el valor per defecte a la FK. <strong>No suportat per InnoDB</strong>.</td></tr>
        </tbody>
      </table></div>
      <div class="grid-2">
        <div class="card"><h3>ON DELETE</h3><p>Quan s'elimina la fila referenciada (el client).</p></div>
        <div class="card"><h3>ON UPDATE</h3><p>Quan es modifica el valor de la PK referenciada (el DNI).</p></div>
      </div>
      <pre class="code"><code>CONSTRAINT fk_factura_client FOREIGN KEY (DNI_client)
REFERENCES client(DNI)
ON DELETE RESTRICT ON UPDATE CASCADE</code></pre>
    `
  },
  {
    n: 69, kind: "content", bloc: 7, title: "Comportament per defecte",
    html: `
      <p class="kicker">Bloc 7 · Per defecte</p>
      <h2>Comportament per defecte</h2>
      <p>Si no indiquem cap acció, MySQL i SQL Server apliquen <strong>NO ACTION</strong>: no deixen esborrar ni modificar una fila pare que tingui files filles.</p>
      <div class="warn"><strong>ERROR 1451 (23000)</strong>: Cannot delete or update a parent row: a foreign key constraint fails.</div>
      <div class="note"><strong>RESTRICT vs NO ACTION:</strong> a MySQL (InnoDB) són equivalents, la comprovació es fa immediatament. En altres SGBD, NO ACTION pot ajornar la comprovació fins al final de la instrucció o la transacció.</div>
      <div class="ok"><strong>Bona pràctica:</strong> defineix sempre explícitament ON DELETE i ON UPDATE: el codi és més clar i evites sorpreses.</div>
    `
  },
  {
    n: 70, kind: "content", bloc: 7, title: "Exemples ON UPDATE",
    html: `
      <p class="kicker">Bloc 7 · ON UPDATE</p>
      <h2>Exemples ON UPDATE</h2>
      <p>Situació: canviem el DNI de Marta de <code class="inline">12345678A</code> a <code class="inline">66666666C</code>. Té les factures 1002 i 1004.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Acció</th><th>Resultat a FACTURA</th></tr></thead>
        <tbody>
          <tr><td><strong>CASCADE</strong></td><td>Les factures 1002 i 1004 passen a <code class="inline">66666666C</code>.</td></tr>
          <tr><td><strong>RESTRICT / NO ACTION</strong></td><td>L'UPDATE falla (ERROR 1451): hi ha factures que depenen del valor.</td></tr>
          <tr><td><strong>SET NULL</strong></td><td>Les factures 1002 i 1004 queden amb <code class="inline">clientDNI = NULL</code>. Cal que la columna admeti NULL.</td></tr>
          <tr><td><strong>SET DEFAULT</strong></td><td>Les factures passen al valor DEFAULT de la columna (<code class="inline">87654321Z</code>).</td></tr>
        </tbody>
      </table></div>
      <div class="warn"><strong>SET DEFAULT només a SQL Server.</strong> MySQL (InnoDB) no l'admet.</div>
    `
  },
  {
    n: 71, kind: "content", bloc: 7, title: "Exemples ON DELETE",
    html: `
      <p class="kicker">Bloc 7 · ON DELETE</p>
      <h2>Exemples ON DELETE</h2>
      <p>Situació: esborrem Marta (<code class="inline">12345678A</code>). Té les factures 1002 i 1004.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Acció</th><th>Resultat</th></tr></thead>
        <tbody>
          <tr><td><strong>CASCADE</strong></td><td>S'esborren també les factures 1002 i 1004.</td></tr>
          <tr><td><strong>RESTRICT / NO ACTION</strong></td><td>El DELETE falla: encara té factures registrades.</td></tr>
          <tr><td><strong>SET NULL</strong></td><td>Les factures es mantenen, però <code class="inline">clientDNI</code> queda a NULL.</td></tr>
          <tr><td><strong>SET DEFAULT</strong></td><td>Les factures es mantenen i passen a <code class="inline">clientDNI = 87654321Z</code>.</td></tr>
        </tbody>
      </table></div>
      <div class="warn">A MySQL, SET DEFAULT no és compatible: només SQL Server el suporta.</div>
    `
  },
  {
    n: 72, kind: "content", bloc: 7, title: "Resum de les accions referencials",
    html: `
      <p class="kicker">Bloc 7 · Resum</p>
      <h2>Resum de les accions referencials</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Acció</th><th>ON DELETE</th><th>ON UPDATE</th><th>Quan usar-la</th></tr></thead>
        <tbody>
          <tr><td><strong>CASCADE</strong></td><td>S'esborren les factures</td><td>S'actualitzen amb el DNI nou</td><td>Entitats dèbils, línies de factura</td></tr>
          <tr><td><strong>RESTRICT / NO ACTION</strong></td><td>Error si té factures</td><td>Error si té factures</td><td>Per defecte. Dades crítiques</td></tr>
          <tr><td><strong>SET NULL</strong></td><td>Les factures queden amb NULL</td><td>Les factures queden amb NULL</td><td>FK opcional (participació parcial)</td></tr>
          <tr><td><strong>SET DEFAULT</strong></td><td>Passen al client per defecte</td><td>Igual que ON DELETE</td><td>Només SQL Server</td></tr>
        </tbody>
      </table></div>
      <div class="ok"><strong>Combinació típica:</strong> <code class="inline">ON UPDATE CASCADE + ON DELETE RESTRICT</code>: si canvia una PK es propaga, però no es pot esborrar un pare que té fills.</div>
    `
  },
  {
    n: 73, kind: "bloc", bloc: 8, blocNum: "Bloc 8",
    title: "Scripts DDL",
    html: `<p>Ordre de creació, plantilla completa, bones pràctiques i resum.</p>`
  },
  {
    n: 74, kind: "content", bloc: 8, title: "Creació de relacions: sintaxi",
    html: `
      <p class="kicker">Bloc 8 · Claus foranes</p>
      <h2>Creació de relacions: sintaxi</h2>
      <pre class="code"><code>CONSTRAINT fk_taula_referenciada
FOREIGN KEY (camp_fk) REFERENCES taula_referenciada (camp_pk)
[ON DELETE acció] [ON UPDATE acció]</code></pre>
      <div class="grid-2">
        <div class="card"><h3>Opció 1 · Dins del CREATE TABLE</h3><p>La FK es defineix en crear la taula filla. Cal crear les taules en ordre: <strong>primer les pares</strong>.</p></div>
        <div class="card"><h3>Opció 2 · Amb ALTER TABLE després</h3><p>Es creen totes les taules i després s'afegeixen les FK. <strong>L'ordre de creació no importa</strong>.</p></div>
      </div>
      <p class="muted">El nom de la restricció (<code class="inline">fk_factura_client</code>) és el que farem servir per eliminar-la o modificar-la amb ALTER TABLE.</p>
    `
  },
  {
    n: 75, kind: "content", bloc: 8, title: "Opció 1: FK dins el CREATE TABLE",
    html: `
      <p class="kicker">Bloc 8 · Opció 1</p>
      <h2>Opció 1: FK dins el CREATE TABLE</h2>
      <pre class="code"><code>CREATE TABLE client (
  DNI CHAR(9),
  nom VARCHAR(40) NOT NULL,
  PRIMARY KEY (DNI)
);

CREATE TABLE factura (
  numero    INT NOT NULL,
  dataF     DATE NOT NULL,
  clientDNI CHAR(9) NOT NULL,
  PRIMARY KEY (numero),
  CONSTRAINT fk_factura_client
  FOREIGN KEY (clientDNI) REFERENCES client(DNI)
  ON UPDATE CASCADE
  ON DELETE NO ACTION
);</code></pre>
      <div class="ok">Ordre: <strong>1 client</strong> (no depèn de ningú) → <strong>2 factura</strong> (depèn de client). Regla: primer les taules referenciades (pares) i després les que contenen FK (filles).</div>
    `
  },
  {
    n: 76, kind: "content", bloc: 8, title: "Opció 2: FK amb ALTER TABLE",
    html: `
      <p class="kicker">Bloc 8 · Opció 2</p>
      <h2>Opció 2: FK amb ALTER TABLE</h2>
      <pre class="code"><code>-- 1. Les taules, en qualsevol ordre
CREATE TABLE factura ( ... clientDNI CHAR(9) NOT NULL ... );
CREATE TABLE client  ( ... DNI CHAR(9) PRIMARY KEY ... );

-- 2. Les relacions al final
ALTER TABLE factura ADD CONSTRAINT fk_factura_client
FOREIGN KEY (clientDNI) REFERENCES client(DNI)
ON UPDATE CASCADE
ON DELETE NO ACTION;</code></pre>
      <div class="ok"><strong>Avantatge:</strong> no cal pensar l'ordre de creació. Ideal en esquemes grans o amb relacions circulars.</div>
      <div class="warn">Si les taules ja tenen dades, en afegir la FK MySQL comprova que tots els valors existents tinguin parella a la taula pare. Si no, dona error.</div>
    `
  },
  {
    n: 77, kind: "content", bloc: 8, title: "Ordre de creació i d'eliminació",
    html: `
      <p class="kicker">Bloc 8 · Ordre</p>
      <h2>Ordre de creació i d'eliminació</h2>
      <div class="grid-2">
        <div class="card"><h3>Esquema biblioteca</h3><ol class="flow" style="flex-direction:column;align-items:stretch;">
          <li>genere · soci</li><li>llibre</li><li>prestec</li>
        </ol><p class="muted">Les fletxes van de la taula filla (FK) a la taula pare (PK).</p></div>
        <div class="card"><h3>Ordre</h3><p><strong>Crear:</strong> 1 → 2 → 3: genere i soci, després llibre, al final prestec.</p><p><strong>Eliminar:</strong> 3 → 2 → 1 (ordre invers): prestec, llibre, i al final genere i soci.</p></div>
      </div>
    `
  },
  {
    n: 78, kind: "content", bloc: 8, title: "Plantilla d'un script DDL complet",
    html: `
      <p class="kicker">Bloc 8 · Plantilla</p>
      <h2>Plantilla d'un script DDL complet</h2>
      <pre class="code"><code>-- 1. Base de dades (es pot tornar a executar)
DROP DATABASE IF EXISTS biblioteca;
CREATE DATABASE biblioteca
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE biblioteca;

-- 2. Taules sense FK (pares)
CREATE TABLE genere ( ... );
CREATE TABLE soci   ( ... );

-- 3. Taules amb FK (filles), en ordre
CREATE TABLE llibre  ( ... );
CREATE TABLE prestec ( ... );

-- 4. Comprovació
SHOW TABLES;
DESCRIBE prestec;</code></pre>
      <div class="grid-2">
        <div class="card"><h3>Idempotent</h3><p>Es pot executar diverses vegades i sempre dona el mateix resultat.</p></div>
        <div class="card"><h3>Comentat</h3><p>Cada bloc amb un comentari (--) que explica què fa.</p></div>
        <div class="card"><h3>Ordenat</h3><p>Pares abans que filles; o bé totes les FK al final amb ALTER TABLE.</p></div>
        <div class="card"><h3>Comprovat</h3><p>Acaba amb SHOW TABLES i DESCRIBE.</p></div>
      </div>
    `
  },
  {
    n: 79, kind: "content", bloc: 8, title: "Bones pràctiques i convencions",
    html: `
      <p class="kicker">Bloc 8 · Convencions</p>
      <h2>Bones pràctiques i convencions</h2>
      <div class="grid-3">
        <div class="card"><h3>Noms</h3><p>Minúscules, snake_case, sense accents ni espais. Taules en <strong>singular</strong>: client, linia_factura.</p></div>
        <div class="card"><h3>Restriccions amb nom</h3><p>pk_client · fk_factura_client · uq_client_email · chk_producte_preu.</p></div>
        <div class="card"><h3>Tipus ajustats</h3><p>DECIMAL per a diners, DATE per a dates, CHAR per a longituds fixes.</p></div>
        <div class="card"><h3>Joc de caràcters</h3><p>utf8mb4 a la base de dades i motor InnoDB a les taules.</p></div>
        <div class="card"><h3>Accions explícites</h3><p>Escriu sempre ON DELETE i ON UPDATE a cada FK.</p></div>
        <div class="card"><h3>Scripts reexecutables</h3><p>DROP … IF EXISTS i CREATE … IF NOT EXISTS.</p></div>
      </div>
    `
  },
  {
    n: 80, kind: "content", bloc: 8, title: "Resum: instruccions DDL del tema",
    html: `
      <p class="kicker">Bloc 8 · Resum</p>
      <h2>Resum: instruccions DDL del tema</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Instrucció</th><th>Per a què serveix</th><th>Exemple</th></tr></thead>
        <tbody>
          <tr><td>CREATE DATABASE</td><td>Crear una base de dades</td><td>CREATE DATABASE institut;</td></tr>
          <tr><td>USE</td><td>Seleccionar la BD de treball</td><td>USE institut;</td></tr>
          <tr><td>DROP DATABASE</td><td>Eliminar una BD i tot el contingut</td><td>DROP DATABASE IF EXISTS institut;</td></tr>
          <tr><td>CREATE TABLE</td><td>Crear una taula</td><td>CREATE TABLE alumne (id INT, …);</td></tr>
          <tr><td>DESCRIBE</td><td>Veure l'estructura d'una taula</td><td>DESCRIBE alumne;</td></tr>
          <tr><td>ALTER TABLE … ADD</td><td>Afegir columnes o restriccions</td><td>ADD COLUMN email VARCHAR(100)</td></tr>
          <tr><td>ALTER TABLE … MODIFY</td><td>Canviar el tipus d'una columna</td><td>MODIFY nom VARCHAR(60) NOT NULL</td></tr>
          <tr><td>ALTER TABLE … RENAME</td><td>Reanomenar columna o taula</td><td>RENAME COLUMN a TO b</td></tr>
          <tr><td>ALTER TABLE … DROP</td><td>Eliminar columnes o restriccions</td><td>DROP FOREIGN KEY fk_…</td></tr>
          <tr><td>TRUNCATE TABLE</td><td>Buidar una taula</td><td>TRUNCATE TABLE alumne;</td></tr>
          <tr><td>DROP TABLE</td><td>Eliminar una taula</td><td>DROP TABLE IF EXISTS alumne;</td></tr>
        </tbody>
      </table></div>
    `
  },
  {
    n: 81, kind: "content", bloc: 8, title: "Exercici de síntesi",
    html: `
      <p class="kicker">Bloc 8 · Per practicar</p>
      <h2>Exercici de síntesi</h2>
      <p>A partir del diagrama E/R, elabora el seu <strong>script SQL de generació DDL</strong> i decideix les restriccions d'integritat referencial que, al teu parer, tenen més sentit.</p>
      <ul>
        <li>Decideix l'ordre de creació (pares abans que filles).</li>
        <li>Tria tipus de dades ajustats i PK enteres.</li>
        <li>Posa nom a totes les restriccions.</li>
        <li>Decideix ON DELETE / ON UPDATE per a cada FK i justifica-ho.</li>
        <li>Acaba amb SHOW TABLES i DESCRIBE.</li>
      </ul>
      <div class="note">Si no recordes com passar E/R a relacional, recupera els apunts del BLOC 1 i segueix les pautes que s'hi van donar.</div>
      <p style="margin-top:26px;"><button class="btn primary" data-go="quiz">Posa't a prova amb el test →</button></p>
    `
  }
];
