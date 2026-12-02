/* Contingut de les diapositives extret del PDF "Tema06 Indexos".
   Cada diapositiva és HTML; app.js les renderitza una a una. */
window.SLIDES = [
  {
    n: 1, kind: "cover", bloc: 0,
    title: "Tema 6: Índexos",
    html: `
      <p class="kicker">BLOC03 · Disseny físic de BDs · M0484</p>
      <h2>Tema 6: Índexos</h2>
      <p class="lead">Com trobar una fila sense llegir tota la taula: això és el que resolen els índexs, i entendre-ho canvia la manera com escrius SQL.</p>
      <p class="muted">Professor: David Porti · Base de dades (DDL)</p>
    `
  },
  {
    n: 2, kind: "content", bloc: 0, title: "Continguts del tema",
    html: `
      <p class="kicker">Full de ruta</p>
      <h2>Continguts del tema</h2>
      <div class="grid-2">
        <div class="card"><h3><span class="num">1</span> Per què necessitem índexs</h3><p>Com s'executa una SQL i quant costa cercar sense índex.</p></div>
        <div class="card"><h3><span class="num">2</span> Índexs en general</h3><p>Arbre B+, tipus, selectivitat, quan s'usen i quan no.</p></div>
        <div class="card"><h3><span class="num">3</span> Índexs a MySQL 8</h3><p>InnoDB, sintaxi, FULLTEXT, EXPLAIN i manteniment.</p></div>
        <div class="card"><h3><span class="num">4</span> Optimització de consultes</h3><p>Bones pràctiques que complementen els índexs.</p></div>
      </div>
    `
  },
  {
    n: 3, kind: "bloc", bloc: 1, blocNum: "Bloc 1",
    title: "Per què necessitem índexs",
    html: `<p>Abans de parlar d'índexs, entenem el problema que resolen.</p>`
  },
  {
    n: 4, kind: "content", bloc: 1, title: "Què passa quan s'executa una SQL?",
    html: `
      <p class="kicker">Bloc 1 · El problema</p>
      <h2>Què passa quan s'executa una SQL?</h2>
      <div class="grid-3">
        <div class="card"><h3><span class="num">1</span> PARSE</h3><p>Comprova la sintaxi i que les taules i columnes existeixin.</p></div>
        <div class="card"><h3><span class="num">2</span> OPTIMIZE</h3><p>L'optimitzador decideix com executar-la: ordre dels JOIN, si fa servir un índex o recorre la taula sencera. El resultat és el pla d'execució.</p></div>
        <div class="card"><h3><span class="num">3</span> EXECUTE</h3><p>Executa el pla i retorna les files.</p></div>
      </div>
      <div class="note">Els índexs actuen a la fase <strong>OPTIMIZE</strong>: si n'hi ha un d'adequat, l'optimitzador el pot escollir. Si no n'hi ha, no té alternativa.</div>
    `
  },
  {
    n: 5, kind: "content", bloc: 1, title: "El problema: cercar sense índex",
    html: `
      <p class="kicker">Bloc 1 · Cost</p>
      <h2>El problema: cercar sense índex</h2>
      <pre class="code"><code>SELECT * FROM client WHERE ciutat = 'Girona';</code></pre>
      <div class="grid-2">
        <div class="card"><h3><span class="num">✗</span> Sense índex</h3><p>El SGBD ha de llegir totes les files (<strong>full table scan</strong>). El cost creix amb la mida de la taula.</p></div>
        <div class="card"><h3><span class="num">✓</span> Amb índex</h3><p>Baixa per un arbre de pocs nivells i arriba directament a les files que compleixen la condició.</p></div>
      </div>
      <div class="ok">Amb 1.000.000 de files, un arbre B+ té 3 o 4 nivells: passem d'un milió de lectures a unes quantes.</div>
    `
  },
  {
    n: 6, kind: "content", bloc: 1, title: "La idea: l'índex d'un llibre",
    html: `
      <p class="kicker">Bloc 1 · Analogia</p>
      <h2>La idea: l'índex d'un llibre</h2>
      <p>Per trobar on es parla de «B+» en un llibre de 600 pàgines no el llegim sencer: anem a l'índex alfabètic del final, que ens diu la pàgina.</p>
      <p>Un índex de base de dades funciona igual:</p>
      <ul>
        <li>És una <strong>estructura a part</strong>, ordenada per una o més columnes.</li>
        <li>Cada entrada <strong>apunta a la fila</strong> on hi ha les dades.</li>
        <li>Ocupa espai i <strong>s'ha de mantenir al dia</strong> cada cop que la taula canvia.</li>
      </ul>
      <div class="note">Igual que un llibre: l'índex fa la consulta molt més ràpida, però s'ha de reescriure quan afegim pàgines.</div>
    `
  },
  {
    n: 7, kind: "content", bloc: 1, title: "Exemple: necessitat d'un índex",
    html: `
      <p class="kicker">Bloc 1 · Exemple</p>
      <h2>Exemple: necessitat d'un índex</h2>
      <p>La majoria de consultes de l'aplicació filtren per ciutat:</p>
      <pre class="code"><code>WHERE ciutat = 'Girona'</code></pre>
      <p>La taula està ordenada per la PK (<code class="inline">codi</code>), així que les files de Girona són escampades. Un índex sobre <code class="inline">ciutat</code> les manté juntes i ordenades, cadascuna amb el punter a la seva fila.</p>
      <pre class="code"><code>CREATE INDEX idx_ciutat
ON client(ciutat);</code></pre>
    `
  },
  {
    n: 8, kind: "bloc", bloc: 2, blocNum: "Bloc 2",
    title: "Índexs en general",
    html: `<p>Conceptes vàlids per a qualsevol SGBD relacional.</p>`
  },
  {
    n: 9, kind: "content", bloc: 2, title: "Índex: definició i classificació",
    html: `
      <p class="kicker">Bloc 2 · Definició</p>
      <h2>Índex: definició i classificació</h2>
      <p>Un índex és una <strong>estructura de dades auxiliar</strong>, associada a una taula, que permet localitzar files a partir del valor d'una o més columnes sense recórrer tota la taula.</p>
      <div class="grid-3">
        <div class="card"><h3>Segons naturalesa</h3><p>Com es guarden les dades.<br><strong>Clusteritzat</strong> · <strong>No clusteritzat</strong></p></div>
        <div class="card"><h3>Segons unicitat</h3><p>Si admet valors repetits.<br><strong>Primari (PK)</strong> · <strong>Únic (UNIQUE)</strong> · <strong>No únic</strong></p></div>
        <div class="card"><h3>Segons columnes</h3><p>Quantes columnes indexa.<br><strong>Simple</strong> (1) · <strong>Compost</strong> (2 o més)</p></div>
      </div>
      <div class="note">Les tres classificacions són <strong>independents</strong>: un mateix índex pot ser, per exemple, no clusteritzat + únic + compost.</div>
    `
  },
  {
    n: 10, kind: "content", bloc: 2, title: "Com és un índex per dins: l'arbre B+",
    html: `
      <p class="kicker">Bloc 2 · Estructura</p>
      <h2>Com és un índex per dins: l'arbre B+</h2>
      <p>La majoria de SGBD (MySQL, SQL Server, PostgreSQL, Oracle) fan servir <strong>arbres B+</strong> com a estructura d'índex per defecte.</p>
      <svg class="diagram" viewBox="0 0 660 250" role="img" aria-label="Arbre B+ amb arrel, nodes interns i fulles enllaçades">
        <line x1="330" y1="50" x2="180" y2="95"/>
        <line x1="330" y1="50" x2="480" y2="95"/>
        <line x1="180" y1="133" x2="90" y2="190"/>
        <line x1="180" y1="133" x2="270" y2="190"/>
        <line x1="480" y1="133" x2="390" y2="190"/>
        <line x1="480" y1="133" x2="570" y2="190"/>
        <line class="link" x1="145" y1="215" x2="215" y2="215"/>
        <line class="link" x1="325" y1="215" x2="335" y2="215"/>
        <line class="link" x1="445" y1="215" x2="515" y2="215"/>
        <g><rect x="260" y="8" width="140" height="42" rx="8"/><text x="330" y="34">30 · 70</text></g>
        <g><rect x="125" y="95" width="110" height="38" rx="8"/><text x="180" y="119">10 · 20</text></g>
        <g><rect x="425" y="95" width="110" height="38" rx="8"/><text x="480" y="119">40 · 80</text></g>
        <g class="leaf"><rect x="35" y="190" width="110" height="40" rx="8"/><text x="90" y="215">5 · 10</text></g>
        <g class="leaf"><rect x="215" y="190" width="110" height="40" rx="8"/><text x="270" y="215">20 · 25</text></g>
        <g class="leaf"><rect x="335" y="190" width="110" height="40" rx="8"/><text x="390" y="215">30 · 50</text></g>
        <g class="leaf"><rect x="515" y="190" width="110" height="40" rx="8"/><text x="570" y="215">70 · 90</text></g>
      </svg>
      <ul>
        <li><strong>Arrel i nodes interns:</strong> només guarden claus per decidir per on baixar.</li>
        <li><strong>Fulles:</strong> guarden les claus ordenades i la fila o el punter a la fila.</li>
        <li><strong>Equilibrat:</strong> totes les fulles estan a la mateixa profunditat.</li>
        <li><strong>Fulles enllaçades:</strong> permeten rangs (<code class="inline">BETWEEN</code>, <code class="inline">&gt;</code>, <code class="inline">&lt;</code>) i <code class="inline">ORDER BY</code> sense reordenar.</li>
      </ul>
    `
  },
  {
    n: 11, kind: "content", bloc: 2, title: "Clusteritzat vs no clusteritzat",
    html: `
      <p class="kicker">Bloc 2 · Naturalesa</p>
      <h2>Clusteritzat vs no clusteritzat</h2>
      <div class="grid-2">
        <div class="card"><h3>Clusteritzat</h3><ul><li>Determina l'<strong>ordre físic</strong> de les files.</li><li>Només n'hi pot haver <strong>un</strong> per taula.</li><li>Normalment és la <strong>clau primària</strong>.</li></ul></div>
        <div class="card"><h3>No clusteritzat</h3><ul><li>Estructura separada amb <strong>punters</strong> a les files.</li><li>N'hi pot haver <strong>molts</strong> per taula.</li><li>Per a columnes de cerca que no són la PK.</li></ul></div>
      </div>
      <div class="note">Cada SGBD ho aplica diferent: InnoDB (MySQL) sempre agrupa per la PK; a SQL Server la PK és clusteritzada per defecte; PostgreSQL no manté cap índex clusteritzat; Oracle ho fa amb les taules IOT.</div>
    `
  },
  {
    n: 12, kind: "content", bloc: 2, title: "Primaris, únics i no únics",
    html: `
      <p class="kicker">Bloc 2 · Unicitat</p>
      <h2>Primaris, únics i no únics</h2>
      <div class="grid-3">
        <div class="card"><h3>Primari</h3><p><code class="inline">PRIMARY KEY</code></p><ul><li>Un per taula.</li><li>Valors únics i <strong>mai NULL</strong>.</li><li>Es crea automàticament en definir la PK.</li></ul></div>
        <div class="card"><h3>Únic</h3><p><code class="inline">UNIQUE</code></p><ul><li>Garanteix que no hi hagi valors repetits.</li><li>N'hi pot haver diversos per taula.</li><li>Admet NULL (vegeu la nota).</li></ul></div>
        <div class="card"><h3>No únic</h3><p><code class="inline">INDEX</code></p><ul><li>Només accelera les cerques, sense restriccions.</li><li>El més habitual per a columnes de filtre.</li></ul></div>
      </div>
      <p><strong>Valors NULL en un índex únic depenen del SGBD:</strong></p>
      <div class="table-wrap"><table>
        <thead><tr><th>MySQL</th><th>PostgreSQL</th><th>Oracle</th><th>SQL Server</th></tr></thead>
        <tbody><tr><td>Diversos NULL</td><td>Diversos NULL</td><td>Diversos NULL</td><td>Només un NULL</td></tr></tbody>
      </table></div>
    `
  },
  {
    n: 13, kind: "content", bloc: 2, title: "Índexs simples i compostos",
    html: `
      <p class="kicker">Bloc 2 · Columnes</p>
      <h2>Índexs simples i compostos</h2>
      <div class="grid-2">
        <div class="card"><h3>Simple</h3><p>Indexa una sola columna. Útil quan es filtra per aquesta columna.</p><pre class="code"><code>CREATE INDEX idx_cognom
ON Client(cognom);</code></pre></div>
        <div class="card"><h3>Compost</h3><p>Indexa diverses columnes en un ordre concret. <strong>L'ordre importa.</strong></p><pre class="code"><code>CREATE INDEX idx_cognom_nom
ON Client(cognom, nom);</code></pre></div>
      </div>
      <div class="note">Un índex compost s'ordena com una guia telefònica: primer per cognom i, dins de cada cognom, per nom. Per això no serveix per buscar només pel nom.</div>
    `
  },
  {
    n: 14, kind: "content", bloc: 2, title: "Regla del prefix esquerre",
    html: `
      <p class="kicker">Bloc 2 · Compostos</p>
      <h2>Regla del prefix esquerre</h2>
      <p>Amb l'índex <code class="inline">(cognom, nom, ciutat)</code> només es poden aprofitar les columnes <strong>començant per l'esquerra i sense salts</strong>.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Condició WHERE</th><th>Usa l'índex?</th><th>Per què</th></tr></thead>
        <tbody>
          <tr><td>cognom = 'Puig'</td><td class="tag-ok">✓ Sí</td><td>Primera columna</td></tr>
          <tr><td>cognom = 'Puig' AND nom = 'Anna'</td><td class="tag-ok">✓ Sí</td><td>Dues primeres columnes</td></tr>
          <tr><td>cognom = 'Puig' AND nom = 'Anna' AND ciutat = 'Vic'</td><td class="tag-ok">✓ Sí</td><td>Índex complet</td></tr>
          <tr><td>nom = 'Anna'</td><td class="tag-no">✗ No</td><td>Falta la primera columna</td></tr>
          <tr><td>cognom = 'Puig' AND ciutat = 'Vic'</td><td class="tag-partial">~ Parcial</td><td>Només cognom; ciutat no (salta nom)</td></tr>
        </tbody>
      </table></div>
      <div class="ok">Posa primer la columna que apareix a més consultes i que sigui més selectiva.</div>
    `
  },
  {
    n: 15, kind: "content", bloc: 2, title: "Índex cobert (covering index)",
    html: `
      <p class="kicker">Bloc 2 · Rendiment</p>
      <h2>Índex cobert (covering index)</h2>
      <p>Un índex és <strong>cobert</strong> per a una consulta quan conté totes les columnes que la consulta necessita.</p>
      <p>Aleshores el SGBD respon només amb l'índex, <strong>sense llegir la taula</strong>: és el cas més ràpid possible.</p>
      <div class="ok">A MySQL, <code class="inline">EXPLAIN</code> ho indica amb <code class="inline">Using index</code> a la columna <code class="inline">Extra</code>.</div>
      <p class="muted">Un motiu més per evitar <code class="inline">SELECT *</code>.</p>
    `
  },
  {
    n: 16, kind: "content", bloc: 2, title: "Selectivitat i cardinalitat",
    html: `
      <p class="kicker">Bloc 2 · Cost</p>
      <h2>Selectivitat i cardinalitat</h2>
      <div class="grid-2">
        <div class="card"><h3>Cardinalitat</h3><p>Nombre de valors <strong>diferents</strong> d'una columna.</p></div>
        <div class="card"><h3>Selectivitat</h3><p><strong>Cardinalitat ÷ nombre de files.</strong> Va de 0 a 1.</p></div>
      </div>
      <p>Com més alta és la selectivitat (més propera a 1), <strong>menys files retorna cada valor</strong> i més útil és l'índex.</p>
      <div class="warn">Amb selectivitat baixa, l'optimitzador sovint prefereix llegir la taula sencera i ignora l'índex.</div>
    `
  },
  {
    n: 17, kind: "content", bloc: 2, title: "Avantatges i inconvenients",
    html: `
      <p class="kicker">Bloc 2 · Balanç</p>
      <h2>Avantatges i inconvenients</h2>
      <div class="grid-2">
        <div class="card"><h3 class="tag-ok">Avantatges</h3><ul><li>Cerques WHERE molt més ràpides.</li><li>JOIN eficients sobre columnes indexades.</li><li>ORDER BY i GROUP BY sense ordenar.</li><li>Garanteixen unicitat (PK, UNIQUE).</li></ul></div>
        <div class="card"><h3 class="tag-no">Inconvenients</h3><ul><li>Ocupen espai al disc i a memòria.</li><li>Alenteixen INSERT, UPDATE i DELETE.</li><li>Cal mantenir-los i revisar-los.</li></ul></div>
      </div>
      <div class="note">Cada escriptura obliga a actualitzar tots els índexs. Per això no s'han d'indexar totes les columnes «per si de cas». Taules de lectura intensiva → més índexs; taules d'escriptura intensiva → els mínims.</div>
    `
  },
  {
    n: 18, kind: "content", bloc: 2, title: "Quan NO s'utilitza un índex",
    html: `
      <p class="kicker">Bloc 2 · Límits</p>
      <h2>Quan NO s'utilitza un índex</h2>
      <p>Tenir un índex no garanteix que es faci servir. Casos típics, amb un índex sobre la columna:</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Cas</th><th>No aprofita l'índex</th><th>Alternativa que sí</th></tr></thead>
        <tbody>
          <tr><td>Funció sobre la columna</td><td>WHERE YEAR(data) = 2025</td><td>WHERE data &gt;= '2025-01-01' AND data &lt; '2026-01-01'</td></tr>
          <tr><td>Comodí al principi</td><td>WHERE nom LIKE '%ria'</td><td>WHERE nom LIKE 'Ma%'</td></tr>
          <tr><td>Conversió de tipus</td><td>WHERE dni = 12345678</td><td>WHERE dni = '12345678'</td></tr>
          <tr><td>Operacions a la columna</td><td>WHERE preu * 1.21 &gt; 100</td><td>WHERE preu &gt; 100 / 1.21</td></tr>
          <tr><td>OR entre columnes diferents</td><td>WHERE nom='Ana' OR ciutat='Vic'</td><td>Índex a cada columna o UNION</td></tr>
          <tr><td>Selectivitat baixa / taula petita</td><td>WHERE sexe = 'D'</td><td>L'optimitzador fa bé de no usar-lo</td></tr>
        </tbody>
      </table></div>
      <div class="note">A MySQL 8 també es pot resoldre el primer cas amb un índex funcional (bloc 3).</div>
    `
  },
  {
    n: 19, kind: "content", bloc: 2, title: "Criteris d'elecció",
    html: `
      <p class="kicker">Bloc 2 · Decisions</p>
      <h2>Criteris d'elecció</h2>
      <div class="grid-2">
        <div class="card"><h3>Bones pràctiques</h3><ul>
          <li>Indexa les columnes de <strong>WHERE, JOIN, ORDER BY i GROUP BY</strong> freqüents.</li>
          <li>Indexa les <strong>claus foranes</strong> que s'usen en JOIN.</li>
          <li>Prefereix <strong>índexs compostos ben ordenats</strong> a molts de simples.</li>
          <li>Evita columnes de <strong>selectivitat baixa</strong> i molt modificades.</li>
          <li>Elimina índexs <strong>duplicats o sense ús</strong>.</li>
          <li>Comprova sempre amb el <strong>pla d'execució</strong>.</li>
        </ul></div>
        <div class="card"><h3>Regla mnemotècnica</h3><p>Un bon índex no és el que hi és, sinó el que l'optimitzador <strong>tria</strong>. Mesura abans i després amb <code class="inline">EXPLAIN</code>.</p></div>
      </div>
    `
  },
  {
    n: 20, kind: "content", bloc: 2, title: "I en altres SGBD?",
    html: `
      <p class="kicker">Bloc 2 · Comparativa</p>
      <h2>I en altres SGBD?</h2>
      <p>Els conceptes són els mateixos; canvien la sintaxi i alguns tipus d'índex.</p>
      <div class="table-wrap"><table>
        <thead><tr><th></th><th>SQL Server</th><th>PostgreSQL</th><th>Oracle</th></tr></thead>
        <tbody>
          <tr><td>Índex clusteritzat</td><td>CLUSTERED / NONCLUSTERED explícit; PK clusteritzada per defecte</td><td>No en manté cap (CLUSTER ordena un cop)</td><td>Taules IOT (Index-Organized Table)</td></tr>
          <tr><td>Índex automàtic a la FK</td><td>No</td><td>No</td><td>No</td></tr>
          <tr><td>Tipus destacats</td><td>Columnstore, filtrats (WHERE)</td><td>GIN, GiST, BRIN, parcials</td><td>Bitmap, basats en funcions</td></tr>
          <tr><td>Text complet</td><td>Full-Text Search</td><td>tsvector + índex GIN</td><td>Oracle Text</td></tr>
          <tr><td>Columnes incloses</td><td>INCLUDE (...)</td><td>INCLUDE (...)</td><td>—</td></tr>
        </tbody>
      </table></div>
      <div class="note">A MySQL, en canvi, sí que es crea un índex automàtic per a cada FK (bloc 3).</div>
    `
  },
  {
    n: 21, kind: "bloc", bloc: 3, blocNum: "Bloc 3",
    title: "Índexs a MySQL 8",
    html: `<p>Tot el que segueix és per al motor InnoDB, el per defecte.</p>`
  },
  {
    n: 22, kind: "content", bloc: 3, title: "InnoDB: la taula és l'índex",
    html: `
      <p class="kicker">Bloc 3 · InnoDB</p>
      <h2>InnoDB: la taula és l'índex</h2>
      <p>A InnoDB, les dades es guarden <strong>dins de l'índex clusteritzat de la PK</strong>.</p>
      <div class="warn">Cada índex secundari guarda la <strong>PK</strong>, no un punter físic.</div>
      <p><strong>Sense PK?</strong> InnoDB usa el primer <code class="inline">UNIQUE NOT NULL</code> o, si no n'hi ha, crea una clau oculta de 6 bytes.</p>
      <div class="ok">Defineix sempre una PK, i millor curta.</div>
    `
  },
  {
    n: 23, kind: "content", bloc: 3, title: "Índexs que MySQL crea automàticament",
    html: `
      <p class="kicker">Bloc 3 · Automàtics</p>
      <h2>Índexs que MySQL crea automàticament</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>En definir…</th><th>MySQL crea…</th><th>Nom de l'índex</th></tr></thead>
        <tbody>
          <tr><td>PRIMARY KEY</td><td>Índex clusteritzat únic</td><td>PRIMARY</td></tr>
          <tr><td>UNIQUE</td><td>Índex secundari únic</td><td>Nom de la columna o del CONSTRAINT</td></tr>
          <tr><td>FOREIGN KEY</td><td>Índex secundari no únic (si no n'hi ha cap que comenci per aquesta columna)</td><td>Nom del CONSTRAINT</td></tr>
        </tbody>
      </table></div>
      <pre class="code"><code>CREATE TABLE comanda (
  id INT PRIMARY KEY,
  num VARCHAR(10) UNIQUE,
  client_id INT,
  CONSTRAINT fk_cli FOREIGN KEY (client_id)
    REFERENCES client(id)
);

SHOW INDEX FROM comanda;</code></pre>
    `
  },
  {
    n: 24, kind: "content", bloc: 3, title: "Crear índexs: tres maneres",
    html: `
      <p class="kicker">Bloc 3 · Sintaxi</p>
      <h2>Crear índexs: tres maneres</h2>
      <div class="grid-3">
        <div class="card"><h3><span class="num">1</span> Dins del CREATE TABLE</h3><pre class="code"><code>CREATE TABLE usuari (
  codi  INT NOT NULL,
  nom   VARCHAR(128) NOT NULL,
  email VARCHAR(64),
  PRIMARY KEY (codi),
  UNIQUE INDEX uq_email (email),
  INDEX idx_nom (nom)
);</code></pre></div>
        <div class="card"><h3><span class="num">2</span> CREATE INDEX</h3><pre class="code"><code>CREATE UNIQUE INDEX uq_email
  ON usuari(email);
CREATE INDEX idx_nom
  ON usuari(nom);</code></pre></div>
        <div class="card"><h3><span class="num">3</span> ALTER TABLE … ADD</h3><pre class="code"><code>ALTER TABLE usuari
  ADD INDEX idx_nom_email
  (nom, email);</code></pre></div>
      </div>
      <pre class="code"><code>CREATE [UNIQUE | FULLTEXT] INDEX nom_index
ON taula (col1 [ASC|DESC], col2 …) [INVISIBLE];</code></pre>
      <p class="muted">Posa noms descriptius (<code class="inline">idx_</code>, <code class="inline">uq_</code>, <code class="inline">ft_</code>): els veuràs a <code class="inline">EXPLAIN</code> i als missatges d'error.</p>
    `
  },
  {
    n: 25, kind: "content", bloc: 3, title: "Índexs de prefix",
    html: `
      <p class="kicker">Bloc 3 · Prefix</p>
      <h2>Índexs de prefix</h2>
      <p>En columnes de text llarg es pot indexar només els primers N caràcters. L'índex és més petit i ràpid de mantenir.</p>
      <pre class="code"><code>-- només els 20 primers caràcters
CREATE INDEX idx_email20 ON usuari(email(20));

-- TEXT i BLOB l'exigeixen
CREATE INDEX idx_desc ON producte(descripcio(50));</code></pre>
      <ul>
        <li>És <strong>obligatori</strong> per a columnes TEXT i BLOB.</li>
        <li>Tria N perquè el prefix sigui prou selectiu.</li>
        <li><strong>No pot ser cobert</strong>: MySQL ha de llegir la fila per comprovar el valor complet.</li>
        <li>No serveix per a ORDER BY de la columna sencera.</li>
      </ul>
      <pre class="code"><code>-- quin N és prou selectiu?
SELECT COUNT(DISTINCT LEFT(email, 10)) / COUNT(*),
       COUNT(DISTINCT LEFT(email, 20)) / COUNT(*),
       COUNT(DISTINCT email) / COUNT(*)
FROM usuari;</code></pre>
    `
  },
  {
    n: 26, kind: "content", bloc: 3, title: "Novetats de MySQL 8",
    html: `
      <p class="kicker">Bloc 3 · MySQL 8</p>
      <h2>Novetats de MySQL 8</h2>
      <div class="grid-3">
        <div class="card"><h3>Descendents</h3><p>Abans <code class="inline">DESC</code> s'ignorava. Ara accelera <code class="inline">ORDER BY data DESC</code> i ordres mixtos.</p><pre class="code"><code>CREATE INDEX idx_data
ON comanda(data DESC);</code></pre></div>
        <div class="card"><h3>Funcionals (8.0.13)</h3><p>Indexa el resultat d'una expressió. Fixa't en els <strong>dobles parèntesis</strong>.</p><pre class="code"><code>CREATE INDEX idx_any
ON comanda((YEAR(data)));</code></pre></div>
        <div class="card"><h3>Invisibles</h3><p>L'optimitzador l'ignora però es manté. Permet provar si se'n pot prescindir.</p><pre class="code"><code>ALTER TABLE comanda
ALTER INDEX idx_data
INVISIBLE;</code></pre></div>
      </div>
      <div class="note">Ara sí que es pot aprofitar <code class="inline">WHERE YEAR(data) = 2025</code> amb un índex funcional.</div>
      <div class="warn">Una PRIMARY KEY no pot ser invisible, i un índex invisible es continua actualitzant a cada INSERT/UPDATE.</div>
    `
  },
  {
    n: 27, kind: "content", bloc: 3, title: "Índexs FULLTEXT",
    html: `
      <p class="kicker">Bloc 3 · Text complet</p>
      <h2>Índexs FULLTEXT</h2>
      <p>Pensats per buscar paraules dins de textos llargs (CHAR, VARCHAR, TEXT), on <code class="inline">LIKE '%paraula%'</code> no pot usar un índex B+.</p>
      <ul>
        <li><strong>Tokenització:</strong> divideix el text en paraules.</li>
        <li><strong>Índex invertit:</strong> per cada paraula, les files on apareix.</li>
        <li><strong>Stopwords:</strong> la llista per defecte és en anglès, no ignora «el», «de», «i».</li>
        <li>Paraules de menys de 3 caràcters no s'indexen (<code class="inline">innodb_ft_min_token_size</code>).</li>
      </ul>
      <pre class="code"><code>CREATE FULLTEXT INDEX ft_desc ON producte(descripcio);

SELECT * FROM producte
WHERE MATCH(descripcio) AGAINST('bateria');</code></pre>
    `
  },
  {
    n: 28, kind: "content", bloc: 3, title: "Tipus d'estructura: BTREE i HASH",
    html: `
      <p class="kicker">Bloc 3 · Estructures</p>
      <h2>Tipus d'estructura: BTREE i HASH</h2>
      <div class="grid-2">
        <div class="card"><h3>BTREE (arbre B+)</h3><ul><li>L'únic que fa servir InnoDB.</li><li>Serveix per a <code class="inline">=</code>, <code class="inline">&lt;</code>, <code class="inline">&gt;</code>, <code class="inline">BETWEEN</code>, <code class="inline">LIKE 'abc%'</code>, <code class="inline">ORDER BY</code>.</li><li>És el que es crea si no s'indica res.</li></ul></div>
        <div class="card"><h3>HASH</h3><ul><li>Només en taules MEMORY (i NDB).</li><li>Molt ràpid per a igualtat (<code class="inline">=</code>), inútil per a rangs i ordenacions.</li><li>A InnoDB, <code class="inline">USING HASH</code> s'ignora i es crea un BTREE.</li></ul></div>
      </div>
      <pre class="code"><code>CREATE INDEX idx_codi USING HASH
ON sessio_mem(codi);   -- taula ENGINE=MEMORY</code></pre>
      <div class="note">InnoDB té internament un «adaptive hash index» que es gestiona sol: no el creem nosaltres.</div>
    `
  },
  {
    n: 29, kind: "content", bloc: 3, title: "Consultar, eliminar i reanomenar",
    html: `
      <p class="kicker">Bloc 3 · Manteniment</p>
      <h2>Consultar, eliminar i reanomenar</h2>
      <pre class="code"><code>-- Consultar els índexs d'una taula
SHOW INDEX FROM usuari;      -- o SHOW KEYS

-- Eliminar un índex
DROP INDEX idx_nom ON usuari;
-- equivalent: ALTER TABLE usuari DROP INDEX idx_nom;

-- Eliminar la clau primària
ALTER TABLE usuari DROP PRIMARY KEY;

-- Reanomenar un índex
ALTER TABLE usuari RENAME INDEX idx_nom TO idx_usuari_nom;</code></pre>
      <div class="warn"><strong>Modificar un índex?</strong> A MySQL no existeix <code class="inline">ALTER INDEX</code> per canviar columnes. Cal eliminar-lo i tornar-lo a crear, idealment en una sola sentència.</div>
      <pre class="code"><code>ALTER TABLE usuari
DROP INDEX idx_nom,
ADD INDEX idx_nom (nom, cognom);</code></pre>
      <p class="muted"><code class="inline">ALTER INDEX</code> només canvia la visibilitat.</p>
    `
  },
  {
    n: 30, kind: "content", bloc: 3, title: "EXPLAIN: el pla d'execució",
    html: `
      <p class="kicker">Bloc 3 · EXPLAIN</p>
      <h2>EXPLAIN: el pla d'execució</h2>
      <pre class="code"><code>EXPLAIN SELECT * FROM client WHERE ciutat = 'Girona';</code></pre>
      <div class="table-wrap"><table>
        <thead><tr><th>type (de millor a pitjor)</th><th>Significat</th></tr></thead>
        <tbody>
          <tr><td><code class="inline">const / eq_ref</code></td><td>Com a molt una fila, per PK o UNIQUE</td></tr>
          <tr><td><code class="inline">ref</code></td><td>Diverses files amb el mateix valor d'índex</td></tr>
          <tr><td><code class="inline">range</code></td><td>Un rang de l'índex (BETWEEN, &gt;, LIKE 'a%')</td></tr>
          <tr><td><code class="inline">index</code></td><td>Recorre tot l'índex (millor que la taula, però car)</td></tr>
          <tr><td><code class="inline">ALL</code></td><td>Full table scan: llegeix tota la taula</td></tr>
        </tbody>
      </table></div>
      <p><strong>Què mirar:</strong> <code class="inline">key</code> (índex escollit; NULL = cap), <code class="inline">rows</code> (files estimades) i <code class="inline">Extra</code> (Using index, Using filesort…). <code class="inline">EXPLAIN ANALYZE</code> executa i mostra temps reals.</p>
    `
  },
  {
    n: 31, kind: "content", bloc: 3, title: "Exemple pràctic: abans i després",
    html: `
      <p class="kicker">Bloc 3 · Cas real</p>
      <h2>Exemple pràctic: abans i després</h2>
      <pre class="code"><code>SELECT nom, email FROM client WHERE ciutat = 'Girona';</code></pre>
      <div class="grid-2">
        <div class="card"><h3 class="tag-no">Abans (sense índex)</h3><div class="table-wrap"><table><thead><tr><th>type</th><th>key</th><th>rows</th><th>temps</th></tr></thead><tbody><tr><td>ALL</td><td>NULL</td><td>1.000.000</td><td>0,85 s</td></tr></tbody></table></div></div>
        <div class="card"><h3 class="tag-ok">Després</h3><div class="table-wrap"><table><thead><tr><th>type</th><th>key</th><th>rows</th><th>temps</th></tr></thead><tbody><tr><td>ref</td><td>idx_ciutat</td><td>312</td><td>0,002 s</td></tr></tbody></table></div></div>
      </div>
      <pre class="code"><code>CREATE INDEX idx_ciutat ON client(ciutat);</code></pre>
      <div class="ok">Encara podem millorar-ho: amb <code class="inline">INDEX (ciutat, nom, email)</code> l'índex és cobert i <code class="inline">EXPLAIN</code> mostrarà <code class="inline">Using index</code>.</div>
      <p class="muted">Els temps són orientatius: varien segons la màquina i la memòria cau.</p>
    `
  },
  {
    n: 32, kind: "content", bloc: 3, title: "Manteniment dels índexs",
    html: `
      <p class="kicker">Bloc 3 · Salut</p>
      <h2>Manteniment dels índexs</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Ordre</th><th>Què fa</th></tr></thead>
        <tbody>
          <tr><td><code class="inline">ANALYZE TABLE client;</code></td><td>Recalcula les estadístiques (cardinalitat) que fa servir l'optimitzador. Útil després de càrregues massives.</td></tr>
          <tr><td><code class="inline">OPTIMIZE TABLE client;</code></td><td>Reconstrueix la taula i els índexs i allibera espai fragmentat. Bloqueja i és costós: fes-ho fora d'hores.</td></tr>
          <tr><td><code class="inline">sys.schema_unused_indexes</code></td><td>Índexs que no s'han usat des que es va engegar el servidor: candidats a eliminar.</td></tr>
          <tr><td><code class="inline">sys.schema_redundant_indexes</code></td><td>Índexs redundants, per exemple <code class="inline">(a)</code> quan ja existeix <code class="inline">(a, b)</code>.</td></tr>
        </tbody>
      </table></div>
      <div class="ok">Abans d'esborrar un índex sospitós, fes-lo <strong>INVISIBLE</strong> uns dies i comprova que res no empitjora.</div>
    `
  },
  {
    n: 33, kind: "bloc", bloc: 4, blocNum: "Bloc 4",
    title: "Optimització de consultes",
    html: `<p>Bones pràctiques que complementen un bon disseny d'índexs.</p>`
  },
  {
    n: 34, kind: "content", bloc: 4, title: "Ordre lògic d'execució d'una SELECT",
    html: `
      <p class="kicker">Bloc 4 · Ordre</p>
      <h2>Ordre lògic d'execució d'una SELECT</h2>
      <p>L'ordre en què el SGBD avalua les clàusules <strong>no és</strong> l'ordre en què les escrivim.</p>
      <ol class="flow">
        <li>FROM / JOIN</li><li>WHERE</li><li>GROUP BY</li><li>HAVING</li><li>SELECT</li><li>DISTINCT</li><li>ORDER BY</li><li>LIMIT</li>
      </ol>
      <ul>
        <li>Per això un <strong>àlies del SELECT</strong> no es pot usar al WHERE però sí a l'ORDER BY.</li>
        <li>El FROM/JOIN és el pas més crític: les columnes de l'ON han d'estar indexades.</li>
        <li>Com més files elimini el WHERE, menys feina tenen els passos següents.</li>
      </ul>
      <p class="muted">És l'ordre lògic: l'optimitzador pot reorganitzar l'execució física mentre el resultat sigui el mateix.</p>
    `
  },
  {
    n: 35, kind: "content", bloc: 4, title: "Demanar només el necessari i filtrar abans",
    html: `
      <p class="kicker">Bloc 4 · Consultes</p>
      <h2>Demanar només el necessari i filtrar abans</h2>
      <div class="grid-2">
        <div class="card"><h3>Evitar SELECT *</h3><pre class="code"><code>SELECT dni, nom, email FROM client;  -- ✓
SELECT * FROM client;                -- ✗</code></pre><ul><li>Menys dades a llegir, transferir i processar.</li><li>Permet índexs coberts.</li><li>La consulta no canvia si s'afegeixen columnes.</li></ul></div>
        <div class="card"><h3>WHERE abans que HAVING</h3><pre class="code"><code>SELECT codi_prod, COUNT(*) FROM venda
WHERE codi_prod &gt; 10
GROUP BY codi_prod;                  -- ✓

SELECT codi_prod, COUNT(*) FROM venda
GROUP BY codi_prod
HAVING codi_prod &gt; 10;               -- ✗</code></pre><p class="muted">HAVING és per a condicions sobre agregats (<code class="inline">HAVING COUNT(*) &gt; 5</code>).</p></div>
      </div>
    `
  },
  {
    n: 36, kind: "content", bloc: 4, title: "Altres consideracions",
    html: `
      <p class="kicker">Bloc 4 · Extres</p>
      <h2>Altres consideracions</h2>
      <div class="grid-3">
        <div class="card"><h3>Subconsultes</h3><p>Evita les innecessàries; sovint un JOIN és més eficient.</p></div>
        <div class="card"><h3>LIMIT</h3><p>Limita les files retornades quan no les necessites totes (TOP a SQL Server).</p></div>
        <div class="card"><h3>JOINs</h3><p>Uneix per columnes indexades i del mateix tipus.</p></div>
        <div class="card"><h3>Pla d'execució</h3><p>Analitza les consultes lentes amb EXPLAIN.</p></div>
        <div class="card"><h3>Estadístiques</h3><p>Recalcula-les periòdicament (ANALYZE TABLE).</p></div>
        <div class="card"><h3>Monitorització</h3><p>Activa el slow query log per detectar les consultes lentes.</p></div>
      </div>
    `
  },
  {
    n: 37, kind: "content", bloc: 4, title: "Resum",
    html: `
      <p class="kicker">Tancament</p>
      <h2>Resum</h2>
      <ol class="flow" style="flex-direction:column; align-items:stretch;">
        <li>Un índex és una estructura auxiliar (normalment un arbre B+) que evita llegir tota la taula.</li>
        <li>Acceleren les lectures però alenteixen les escriptures: no indexis «per si de cas».</li>
        <li>Indexa columnes selectives de WHERE, JOIN i ORDER BY. En els compostos, l'ordre importa.</li>
        <li>A InnoDB la taula és l'índex de la PK, i MySQL indexa automàticament PK, UNIQUE i FK.</li>
        <li>Comprova sempre amb EXPLAIN i revisa periòdicament els índexs.</li>
      </ol>
    `
  },
  {
    n: 38, kind: "content", bloc: 4, title: "Preguntes de repàs",
    html: `
      <p class="kicker">Per acabar</p>
      <h2>Preguntes de repàs</h2>
      <ol>
        <li>Per què una taula sense índexs pot ser més ràpida en INSERT que una amb cinc índexs?</li>
        <li>Tens l'índex <code class="inline">(cognom, nom)</code>. Quines consultes el poden usar: <code class="inline">WHERE nom = 'Anna'</code>, <code class="inline">WHERE cognom = 'Puig'</code>?</li>
        <li>Té sentit un índex sobre una columna «actiu» amb valors 0/1 en una taula d'un milió de files? Per què?</li>
        <li>Per què <code class="inline">WHERE YEAR(data) = 2025</code> no fa servir l'índex sobre <code class="inline">data</code>? Com ho resoldries a MySQL 8?</li>
        <li>Què vol dir <code class="inline">type = ALL</code> en un EXPLAIN? I <code class="inline">Using index</code> a la columna Extra?</li>
      </ol>
      <p style="margin-top:26px;"><button class="btn primary" data-go="quiz">Posa't a prova amb el test →</button></p>
    `
  }
];
