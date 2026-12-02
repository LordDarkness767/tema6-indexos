/* Tema 5 · Diapositives 1-22 */
window.T5_SLIDES_A = [
  {
    n: 1, kind: "cover", bloc: 0,
    title: "Tema 5: Taules",
    html: `
      <p class="kicker">BLOC03 · Disseny físic de BDs · M0484</p>
      <h2>Tema 5: Taules</h2>
      <p class="lead">Del model E/R al disc: tipus de dades, CREATE TABLE, restriccions, camps calculats i integritat referencial.</p>
      <p class="muted">Professor: David Porti · Base de dades (DDL)</p>
    `
  },
  {
    n: 2, kind: "content", bloc: 0, title: "Continguts del tema",
    html: `
      <p class="kicker">Full de ruta</p>
      <h2>Continguts del tema</h2>
      <div class="grid-2">
        <div class="card"><h3><span class="num">1</span> Introducció a SQL</h3><p>Què és SQL i els seus quatre sublenguatges.</p></div>
        <div class="card"><h3><span class="num">2</span> Tipus de dades</h3><p>Text, numèrics, dates, lògics i binaris.</p></div>
        <div class="card"><h3><span class="num">3</span> Bases de dades</h3><p>CREATE, USE, SHOW i DROP DATABASE.</p></div>
        <div class="card"><h3><span class="num">4</span> Creació de taules</h3><p>CREATE TABLE i restriccions de columna.</p></div>
        <div class="card"><h3><span class="num">5</span> Camps calculats</h3><p>Columnes generades STORED i VIRTUAL.</p></div>
        <div class="card"><h3><span class="num">6</span> Modificar i eliminar</h3><p>DESCRIBE, ALTER TABLE, DROP i TRUNCATE.</p></div>
        <div class="card"><h3><span class="num">7</span> Integritat referencial</h3><p>Claus foranes i accions ON DELETE / ON UPDATE.</p></div>
        <div class="card"><h3><span class="num">8</span> Scripts DDL</h3><p>Ordre de creació, bones pràctiques i resum.</p></div>
      </div>
    `
  },
  {
    n: 3, kind: "bloc", bloc: 1, blocNum: "Bloc 1",
    title: "Introducció a SQL",
    html: `<p>Què és SQL, quins sublenguatges té i què farem amb el DDL.</p>`
  },
  {
    n: 4, kind: "content", bloc: 1, title: "Structured Query Language",
    html: `
      <p class="kicker">Bloc 1 · Fonaments</p>
      <h2>Structured Query Language</h2>
      <ul>
        <li>És el llenguatge <strong>estàndard</strong> per definir, gestionar i consultar bases de dades relacionals.</li>
        <li>És <strong>declaratiu</strong>: diem <em>què</em> volem, no <em>com</em> s'ha de fer. El SGBD decideix la millor manera d'executar-ho.</li>
        <li>Tots els SGBD relacionals el fan servir, però cadascun hi afegeix el seu <strong>dialecte</strong>.</li>
      </ul>
      <div class="table-wrap"><table>
        <thead><tr><th>Any</th><th>Fita</th></tr></thead>
        <tbody>
          <tr><td>1974</td><td>SEQUEL a IBM</td></tr>
          <tr><td>1986</td><td>Estàndard ANSI</td></tr>
          <tr><td>1987</td><td>Estàndard ISO</td></tr>
          <tr><td>2023</td><td>SQL:2023</td></tr>
        </tbody>
      </table></div>
      <p><strong>Dialectes:</strong> MySQL/MariaDB · SQL Server (T-SQL) · Oracle (PL/SQL) · PostgreSQL (PL/pgSQL). Al curs: MySQL 8 amb notes de T-SQL.</p>
    `
  },
  {
    n: 5, kind: "content", bloc: 1, title: "Els quatre sublenguatges de SQL",
    html: `
      <p class="kicker">Bloc 1 · Classificació</p>
      <h2>Els quatre sublenguatges de SQL</h2>
      <div class="grid-2">
        <div class="card"><h3><span class="num">DDL</span> Data Definition Language</h3><p>Defineix l'estructura: bases de dades, taules, restriccions…</p><p><code class="inline">CREATE</code> <code class="inline">ALTER</code> <code class="inline">DROP</code> <code class="inline">TRUNCATE</code> <code class="inline">RENAME</code></p></div>
        <div class="card"><h3><span class="num">DML</span> Data Manipulation Language</h3><p>Insereix, modifica, esborra i consulta les dades.</p><p><code class="inline">SELECT</code> <code class="inline">INSERT</code> <code class="inline">UPDATE</code> <code class="inline">DELETE</code></p></div>
        <div class="card"><h3><span class="num">DCL</span> Data Control Language</h3><p>Controla l'accés: usuaris, rols i permisos.</p><p><code class="inline">GRANT</code> <code class="inline">REVOKE</code></p></div>
        <div class="card"><h3><span class="num">TCL</span> Transaction Control Language</h3><p>Controla les transaccions.</p><p><code class="inline">COMMIT</code> <code class="inline">ROLLBACK</code> <code class="inline">SAVEPOINT</code></p></div>
      </div>
      <div class="note">Aquest tema és tot <strong>DDL</strong>: crearem i modificarem objectes, no files.</div>
    `
  },
  {
    n: 6, kind: "content", bloc: 1, title: "El DDL: què farem en aquest tema",
    html: `
      <p class="kicker">Bloc 1 · Abast</p>
      <h2>El DDL: què farem en aquest tema</h2>
      <p>Les instruccions DDL actuen sobre <strong>objectes</strong> de la base de dades. Aquí treballarem amb bases de dades i taules:</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Operació</th><th>DATABASE</th><th>TABLE</th></tr></thead>
        <tbody>
          <tr><td><strong>CREATE</strong> crear</td><td>CREATE DATABASE</td><td>CREATE TABLE</td></tr>
          <tr><td><strong>ALTER</strong> modificar</td><td>—</td><td>ALTER TABLE</td></tr>
          <tr><td><strong>DROP</strong> eliminar</td><td>DROP DATABASE</td><td>DROP TABLE</td></tr>
          <tr><td><strong>TRUNCATE</strong> buidar</td><td>—</td><td>TRUNCATE TABLE</td></tr>
        </tbody>
      </table></div>
      <p class="muted">Altres objectes (vistes, índexs, usuaris, procediments…) es veuen en altres temes. Per consultar l'estructura farem servir <code class="inline">SHOW</code> i <code class="inline">DESCRIBE</code>.</p>
    `
  },
  {
    n: 7, kind: "bloc", bloc: 2, blocNum: "Bloc 2",
    title: "Tipus de dades",
    html: `<p>Text, numèrics, dates, lògics i binaris: la primera decisió del disseny físic.</p>`
  },
  {
    n: 8, kind: "content", bloc: 2, title: "Importància dels tipus de dades",
    html: `
      <p class="kicker">Bloc 2 · Per què importa</p>
      <h2>Importància dels tipus de dades</h2>
      <p>Cada columna té un tipus que indica quina informació pot guardar. Triar-lo bé afecta quatre coses:</p>
      <div class="grid-2">
        <div class="card"><h3>1 · Integritat</h3><p>El SGBD rebutja valors que no encaixen: no podem guardar <code class="inline">'hola'</code> en un <code class="inline">INT</code>.</p></div>
        <div class="card"><h3>2 · Espai</h3><p>Un <code class="inline">TINYINT</code> ocupa 1 byte; un <code class="inline">BIGINT</code>, 8. En milions de files es nota.</p></div>
        <div class="card"><h3>3 · Rendiment</h3><p>Tipus petits i adequats = consultes més ràpides i menys E/S de disc.</p></div>
        <div class="card"><h3>4 · Operacions</h3><p>Amb <code class="inline">DATE</code> podem restar dates; amb <code class="inline">DECIMAL</code>, sumar imports sense errors.</p></div>
      </div>
      <div class="note">MySQL i T-SQL comparteixen la majoria de tipus, però hi ha diferències importants: <strong>TINYINT, TIMESTAMP, BOOLEAN</strong>…</div>
    `
  },
  {
    n: 9, kind: "content", bloc: 2, title: "Mapa dels tipus de dades",
    html: `
      <p class="kicker">Bloc 2 · Panorama</p>
      <h2>Mapa dels tipus de dades</h2>
      <div class="grid-3">
        <div class="card"><h3>Text</h3><p><code class="inline">CHAR(n)</code> · <code class="inline">VARCHAR(n)</code> · <code class="inline">TEXT</code> · <code class="inline">ENUM</code></p></div>
        <div class="card"><h3>Enters</h3><p><code class="inline">TINYINT</code> · <code class="inline">SMALLINT</code> · <code class="inline">INT</code> · <code class="inline">BIGINT</code></p></div>
        <div class="card"><h3>Decimals</h3><p><code class="inline">DECIMAL(p,s)</code> · <code class="inline">FLOAT</code> · <code class="inline">DOUBLE</code></p></div>
        <div class="card"><h3>Data i hora</h3><p><code class="inline">DATE</code> · <code class="inline">TIME</code> · <code class="inline">DATETIME</code> · <code class="inline">TIMESTAMP</code> · <code class="inline">YEAR</code></p></div>
        <div class="card"><h3>Lògics</h3><p><code class="inline">BOOLEAN</code> · <code class="inline">BIT</code></p></div>
        <div class="card"><h3>Binaris</h3><p><code class="inline">BINARY</code> · <code class="inline">VARBINARY</code> · <code class="inline">BLOB</code> · <code class="inline">LONGBLOB</code></p></div>
      </div>
      <p class="muted">Altres tipus de MySQL: <strong>JSON</strong> (documents validats), <strong>SET</strong> (diversos valors d'una llista) i tipus espacials (coordenades, polígons).</p>
    `
  },
  {
    n: 10, kind: "content", bloc: 2, title: "Tipus de text",
    html: `
      <p class="kicker">Bloc 2 · Text</p>
      <h2>Tipus de text</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Tipus</th><th>Descripció</th><th>Exemples</th><th>Mida màx.</th></tr></thead>
        <tbody>
          <tr><td><code class="inline">CHAR(n)</code></td><td>Longitud fixa: sempre ocupa n caràcters</td><td>DNI, codi postal</td><td>255 caràcters</td></tr>
          <tr><td><code class="inline">VARCHAR(n)</code></td><td>Longitud variable fins a n</td><td>Nom, adreça, email</td><td>65.535 bytes*</td></tr>
          <tr><td><code class="inline">TEXT</code></td><td>Blocs de text llargs</td><td>Observacions, articles</td><td>64 KB (fins 4 GB)</td></tr>
          <tr><td><code class="inline">ENUM(...)</code></td><td>Un valor d'una llista tancada</td><td>ENUM('M','T','N')</td><td>65.535 valors</td></tr>
        </tbody>
      </table></div>
      <div class="grid-2">
        <div class="card"><h3>CHAR(6) amb «CAT»</h3><p>Ocupa <strong>6 bytes sempre</strong>: C A T i tres espais de farciment.</p></div>
        <div class="card"><h3>VARCHAR(6) amb «CAT»</h3><p>Ocupa <strong>1 byte de longitud + 3 bytes</strong> de dades.</p></div>
      </div>
      <p class="muted">* Límit compartit per tota la fila. T-SQL: <code class="inline">VARCHAR(MAX)</code> fins a 2 GB. A MySQL 8 amb <code class="inline">utf8mb4</code> qualsevol VARCHAR accepta accents, xinès o emojis; a T-SQL cal <code class="inline">NCHAR/NVARCHAR</code>.</p>
    `
  },
  {
    n: 11, kind: "content", bloc: 2, title: "ENUM vs SET",
    html: `
      <p class="kicker">Bloc 2 · Llistes</p>
      <h2>ENUM vs SET</h2>
      <p><strong>ENUM</strong> guarda <strong>un sol valor</strong> d'una llista tancada; <strong>SET</strong> en pot guardar <strong>cap, un o diversos</strong> de la mateixa llista (màxim 64).</p>
      <pre class="code"><code>CREATE TABLE allotjament (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nom    VARCHAR(50) NOT NULL,
  tipus  ENUM('hotel','hostal','càmping') NOT NULL,
  serveis SET('wifi','piscina','parking','esmorzar')
);</code></pre>
      <ul>
        <li>Es desa com a text separat per comes i <strong>sense espais</strong>: <code class="inline">'wifi,piscina'</code>.</li>
        <li>La cadena buida <code class="inline">''</code> vol dir <strong>cap valor</strong>.</li>
        <li>Per consultar un SET: <code class="inline">FIND_IN_SET('wifi', serveis)</code>.</li>
        <li>MySQL elimina duplicats i ordena segons la definició: <code class="inline">'piscina,wifi'</code> → <code class="inline">'wifi,piscina'</code>.</li>
      </ul>
      <div class="warn">Un valor fora de la llista dona <strong>ERROR 1265: Data truncated</strong>. A T-SQL no existeixen ENUM ni SET.</div>
    `
  },
  {
    n: 12, kind: "content", bloc: 2, title: "Numèrics enters",
    html: `
      <p class="kicker">Bloc 2 · Enters</p>
      <h2>Numèrics enters</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Tipus</th><th>Bytes</th><th>Rang amb signe</th><th>Rang UNSIGNED</th></tr></thead>
        <tbody>
          <tr><td>TINYINT</td><td>1</td><td>-128 a 127</td><td>0 a 255</td></tr>
          <tr><td>SMALLINT</td><td>2</td><td>-32.768 a 32.767</td><td>0 a 65.535</td></tr>
          <tr><td>MEDIUMINT</td><td>3</td><td>-8.388.608 a 8.388.607</td><td>0 a 16.777.215</td></tr>
          <tr><td>INT</td><td>4</td><td>-2.147.483.648 a 2.147.483.647</td><td>0 a 4.294.967.295</td></tr>
          <tr><td>BIGINT</td><td>8</td><td>±9,2 · 10¹⁸</td><td>0 a 1,8 · 10¹⁹</td></tr>
        </tbody>
      </table></div>
      <pre class="code"><code>edat TINYINT UNSIGNED,          -- 0..255
id   INT UNSIGNED AUTO_INCREMENT</code></pre>
      <div class="note"><strong>UNSIGNED</strong> només admet positius i dobla el rang positiu. A T-SQL no existeix UNSIGNED (el TINYINT ja va de 0 a 255) i <code class="inline">MEDIUMINT</code> només existeix a MySQL.</div>
    `
  },
  {
    n: 13, kind: "content", bloc: 2, title: "Numèrics decimals",
    html: `
      <p class="kicker">Bloc 2 · Decimals</p>
      <h2>Numèrics decimals</h2>
      <div class="grid-2">
        <div class="card"><h3>DECIMAL(p,s) · NUMERIC(p,s)</h3><p><strong>Exacte.</strong> p = total de dígits, s = decimals.</p><p><code class="inline">DECIMAL(10,2)</code> → 8 enters + 2 decimals: fins a <strong>99.999.999,99</strong>.</p><p>Ús: diners, preus, notes, percentatges.</p></div>
        <div class="card"><h3>FLOAT · DOUBLE</h3><p><strong>Aproximat</strong> (coma flotant). FLOAT: 4 bytes (~7 dígits). DOUBLE: 8 bytes (~15 dígits).</p><p>Ús: mesures científiques, coordenades, sensors.</p><p class="muted">T-SQL: <code class="inline">REAL</code> = 4 bytes, <code class="inline">FLOAT(53)</code> = 8 bytes.</p></div>
      </div>
      <pre class="code"><code>SELECT 0.1e0 + 0.2e0;   -- DOUBLE
-- 0.30000000000000004
SELECT 0.1 + 0.2;       -- DECIMAL
-- 0.3</code></pre>
      <div class="warn">Els FLOAT no representen exactament alguns decimals: en sumar molts imports s'acumulen errors. <strong>Diners → sempre DECIMAL.</strong></div>
    `
  },
  {
    n: 14, kind: "content", bloc: 2, title: "Data i hora",
    html: `
      <p class="kicker">Bloc 2 · Dates</p>
      <h2>Data i hora</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Tipus</th><th>Format</th><th>Rang / característiques</th><th>Exemple d'ús</th></tr></thead>
        <tbody>
          <tr><td><code class="inline">DATE</code></td><td>'YYYY-MM-DD'</td><td>1000-01-01 a 9999-12-31</td><td>Data de naixement</td></tr>
          <tr><td><code class="inline">TIME</code></td><td>'HH:MM:SS'</td><td>També durades (fins a ±838 h)</td><td>Hora d'obertura, durada</td></tr>
          <tr><td><code class="inline">DATETIME</code></td><td>'YYYY-MM-DD HH:MM:SS'</td><td>Anys 1000 a 9999. No canvia amb la zona horària</td><td>Data i hora d'una venda</td></tr>
          <tr><td><code class="inline">TIMESTAMP</code></td><td>'YYYY-MM-DD HH:MM:SS'</td><td>1970 a 2038. Es desa en UTC i es converteix</td><td>Data de creació o modificació</td></tr>
          <tr><td><code class="inline">YEAR</code></td><td>YYYY</td><td>1901 a 2155</td><td>Any d'una promoció</td></tr>
        </tbody>
      </table></div>
      <pre class="code"><code>creat  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
editat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
       ON UPDATE CURRENT_TIMESTAMP</code></pre>
      <div class="warn">A T-SQL, <code class="inline">TIMESTAMP</code> <strong>no és una data</strong>: és sinònim de <code class="inline">ROWVERSION</code> (un comptador binari). Per a dates: <code class="inline">DATETIME2</code>.</div>
    `
  },
  {
    n: 15, kind: "content", bloc: 2, title: "Tipus lògics",
    html: `
      <p class="kicker">Bloc 2 · Lògics</p>
      <h2>Tipus lògics</h2>
      <div class="grid-2">
        <div class="card"><h3>MySQL: BOOLEAN / BOOL</h3><p>És un <strong>àlies de TINYINT(1)</strong>: <code class="inline">TRUE = 1</code> i <code class="inline">FALSE = 0</code>.</p><p>Qualsevol valor diferent de 0 es considera cert.</p><pre class="code"><code>actiu BOOLEAN DEFAULT TRUE</code></pre></div>
        <div class="card"><h3>T-SQL: BIT</h3><p>No existeix BOOLEAN: es fa servir <code class="inline">BIT</code> (0, 1 o NULL).</p><pre class="code"><code>actiu BIT DEFAULT 1</code></pre><p class="muted">A MySQL, <code class="inline">BIT(n)</code> és un camp de n bits (1 a 64), útil per a màscares.</p></div>
      </div>
      <div class="note">Exemples típics: casat, actiu, aturat, pagat… No cal cap tipus especial: un booleà és un enter de 0/1.</div>
    `
  },
  {
    n: 16, kind: "content", bloc: 2, title: "Tipus binaris (objectes)",
    html: `
      <p class="kicker">Bloc 2 · Binaris</p>
      <h2>Tipus binaris (objectes)</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Tipus</th><th>Descripció</th><th>Mida màxima</th></tr></thead>
        <tbody>
          <tr><td><code class="inline">BINARY(n)</code> / <code class="inline">VARBINARY(n)</code></td><td>Bytes de longitud fixa / variable</td><td>255 / 65.535 bytes (T-SQL MAX = 2 GB)</td></tr>
          <tr><td><code class="inline">BLOB</code></td><td>Binary Large Object: fitxers petits</td><td>64 KB</td></tr>
          <tr><td><code class="inline">MEDIUMBLOB</code></td><td>Imatges, àudios, PDF</td><td>16 MB</td></tr>
          <tr><td><code class="inline">LONGBLOB</code></td><td>Vídeos i fitxers grans</td><td>4 GB</td></tr>
        </tbody>
      </table></div>
      <div class="grid-2">
        <div class="card"><h3 class="tag-no">Fitxer dins la BD</h3><p>La BD creix molt i les còpies de seguretat són lentes.</p></div>
        <div class="card"><h3 class="tag-ok">Ruta dins la BD</h3><p><code class="inline">foto VARCHAR(255)</code> amb <code class="inline">'img/alumnes/123.jpg'</code>. El fitxer viu al disc o al núvol.</p></div>
      </div>
      <div class="ok">Bona pràctica: guardar la <strong>ruta</strong>, no el fitxer.</div>
    `
  },
  {
    n: 17, kind: "content", bloc: 2, title: "Com triar el tipus de dades",
    html: `
      <p class="kicker">Bloc 2 · Decisions</p>
      <h2>Com triar el tipus de dades</h2>
      <div class="grid-3">
        <div class="card"><h3><span class="num">1</span> El més petit possible</h3><p>Menys espai i consultes més ràpides. Edat → <code class="inline">TINYINT UNSIGNED</code>.</p></div>
        <div class="card"><h3><span class="num">2</span> Sense sobredimensionar</h3><p>Evita TEXT o BLOB si n'hi ha prou amb VARCHAR o VARBINARY.</p></div>
        <div class="card"><h3><span class="num">3</span> Números com a números</h3><p>Quantitats en INT/DECIMAL, no en VARCHAR: permet operar i ordenar bé.</p></div>
        <div class="card"><h3><span class="num">4</span> Dates com a dates</h3><p>DATE, TIME i DATETIME en lloc de VARCHAR: filtres i càlculs.</p></div>
        <div class="card"><h3><span class="num">5</span> Longitud fixa → CHAR</h3><p>Per a valors sempre iguals de llargs (DNI, codi postal).</p></div>
        <div class="card"><h3><span class="num">6</span> PK enteres</h3><p>Un <code class="inline">id INT</code> és més eficient i no escampa dades personals (DNI) per les FK.</p></div>
      </div>
    `
  },
  {
    n: 18, kind: "bloc", bloc: 3, blocNum: "Bloc 3",
    title: "Bases de dades",
    html: `<p>Crear, seleccionar, llistar i eliminar bases de dades.</p>`
  },
  {
    n: 19, kind: "content", bloc: 3, title: "Crear una base de dades",
    html: `
      <p class="kicker">Bloc 3 · CREATE DATABASE</p>
      <h2>Crear una base de dades</h2>
      <p><code class="inline">CREATE DATABASE</code> crea l'esquema que contindrà totes les taules. A MySQL, <code class="inline">CREATE SCHEMA</code> és un sinònim.</p>
      <pre class="code"><code>CREATE DATABASE [IF NOT EXISTS] nom_bd
  [CHARACTER SET joc] [COLLATE collation];

CREATE DATABASE IF NOT EXISTS Institut
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;</code></pre>
      <ul>
        <li><strong>IF NOT EXISTS</strong>: evita l'error si ja existeix.</li>
        <li><strong>CHARACTER SET</strong>: quins caràcters es poden guardar.</li>
        <li><strong>COLLATE</strong>: com es comparen i s'ordenen els textos.</li>
      </ul>
      <div class="warn">Sense IF NOT EXISTS: <strong>ERROR 1007</strong>: Can't create database 'institut'; database exists.</div>
      <p class="muted">A MySQL 8 el joc per defecte ja és utf8mb4, però és bona pràctica indicar-lo.</p>
    `
  },
  {
    n: 20, kind: "content", bloc: 3, title: "Jocs de caràcters i collations",
    html: `
      <p class="kicker">Bloc 3 · Text i comparació</p>
      <h2>Jocs de caràcters i collations</h2>
      <div class="grid-2">
        <div class="card"><h3>CHARACTER SET</h3><p>Quins símbols es poden guardar. Fes servir <strong>utf8mb4</strong>: tots els idiomes i emojis.</p><p class="muted">Compte: «utf8» a MySQL és utf8mb3 (incomplet).</p></div>
        <div class="card"><h3>COLLATE</h3><p>Regles per comparar i ordenar textos: majúscules, accents…</p><p>Per defecte a MySQL 8: <code class="inline">utf8mb4_0900_ai_ci</code>.</p></div>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Sufix</th><th>Significat</th><th>Exemple</th></tr></thead>
        <tbody>
          <tr><td><code class="inline">_ci</code></td><td>case insensitive</td><td>'Pere' = 'pere'</td></tr>
          <tr><td><code class="inline">_cs</code></td><td>case sensitive</td><td>'Pere' ≠ 'pere'</td></tr>
          <tr><td><code class="inline">_ai</code></td><td>accent insensitive</td><td>'avia' = 'àvia'</td></tr>
          <tr><td><code class="inline">_as</code></td><td>accent sensitive</td><td>'avia' ≠ 'àvia'</td></tr>
          <tr><td><code class="inline">_bin</code></td><td>binari (byte a byte)</td><td>tot és diferent</td></tr>
        </tbody>
      </table></div>
      <pre class="code"><code>usuari VARCHAR(20) COLLATE utf8mb4_bin  -- 'Anna' ≠ 'anna'</code></pre>
    `
  },
  {
    n: 21, kind: "content", bloc: 3, title: "Seleccionar i llistar bases de dades",
    html: `
      <p class="kicker">Bloc 3 · Navegació</p>
      <h2>Seleccionar i llistar bases de dades</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Ordre</th><th>Què fa</th></tr></thead>
        <tbody>
          <tr><td><code class="inline">USE nom_bd;</code></td><td>Selecciona la base de dades on treballarem. Cal fer-ho després de crear-la.</td></tr>
          <tr><td><code class="inline">SELECT DATABASE();</code></td><td>Mostra quina base de dades estem fent servir ara mateix.</td></tr>
          <tr><td><code class="inline">SHOW DATABASES;</code></td><td>Llista les bases de dades del servidor.</td></tr>
          <tr><td><code class="inline">SHOW TABLES;</code></td><td>Llista les taules de la base de dades actual.</td></tr>
        </tbody>
      </table></div>
      <p class="muted">T-SQL: per llistar bases de dades es fa <code class="inline">SELECT name FROM sys.databases;</code></p>
    `
  },
  {
    n: 22, kind: "content", bloc: 3, title: "Eliminar una base de dades",
    html: `
      <p class="kicker">Bloc 3 · DROP DATABASE</p>
      <h2>Eliminar una base de dades</h2>
      <p><code class="inline">DROP DATABASE</code> elimina la base de dades amb <strong>totes les seves taules i dades</strong>.</p>
      <pre class="code"><code>DROP DATABASE [IF EXISTS] nom_bd;
DROP DATABASE IF EXISTS institut;</code></pre>
      <div class="warn"><strong>Operació irreversible.</strong> No demana confirmació i no es pot desfer amb ROLLBACK. Fes sempre una còpia de seguretat abans.</div>
      <div class="ok"><strong>IF EXISTS</strong> evita l'error si la base de dades no existeix. És útil al començament dels scripts per tornar-los a executar des de zero.</div>
      <p class="muted">A la shell de MySQL ens hi connectem com a <code class="inline">root</code> al <code class="inline">localhost</code> i, un cop dins, ja podem fer <code class="inline">SHOW DATABASES;</code> i qualsevol operació.</p>
    `
  }
];
