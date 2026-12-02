# Taules i Índexs · web d'estudi

Web amb les presentacions dels dos temes de **M0484 · Base de dades** i un test
interactiu amb correcció i explicació immediates.

| Presentació | Diapositives | Preguntes |
| --- | ---: | ---: |
| Tema 5 · Taules (DDL) | 81 | 140 |
| Tema 6 · Índexs | 38 | 65 |
| **Total** | **119** | **205** |

## Què hi trobaràs

- **Diapositives** dels dos temes, amb navegació per fletxes, punts i enllaços directes.
- **Test** del Tema 5, del Tema 6 o de tots dos barrejats.
- Pots triar 10, 25 o 50 preguntes, o fer-ne totes.
- Correcció immediata, explicació de cada resposta i repàs final dels fallos.
- Tema fosc, disseny responsive i atajos de teclat (`1`-`4`, `A`-`D`, `Enter`).

## Contingut

```
index.html              Pàgina única
css/style.css           Estils (tema fosc)
js/slides.js            Diapositives del Tema 6
js/quiz.js              Preguntes base del Tema 6
js/t6-quiz-extra.js     Preguntes addicionals del Tema 6
js/t5-slides-a.js … d   Diapositives del Tema 5
js/t5-quiz-a.js … c     Preguntes del Tema 5
js/decks.js             Uneix els dos temes en una sola estructura
js/app.js               Navegació + motor del test
```

## Veure-ho en local

Obre `index.html` al navegador, o bé:

```powershell
py -m http.server 8080
# http://127.0.0.1:8080
```

Navega amb les fletxes `←` `→` o fes clic als punts de sota.

## Enllaços directes

- `#tema5/slide-12` — diapositiva 12 del Tema 5
- `#tema6/slide-7` — diapositiva 7 del Tema 6
- `#test/tema5`, `#test/tema6`, `#test/tots` — test del tema corresponent

## Publicar a GitHub Pages

### Opció ràpida (GitHub CLI)

```powershell
winget install --id GitHub.cli      # només el primer cop
# tanca i reobre PowerShell
gh auth login                       # inicia sessió al navegador
.\publicar.ps1 -Repo tema5-6-bd
```

El script crea el repositori, puja el codi i activa Pages. Al cap d'un parell
de minuts estarà a `https://EL_TEU_USUARI.github.io/tema5-6-bd/`.

### Opció manual

1. Crea un repositori públic a <https://github.com/new>.
2. Puja-hi el contingut d'aquesta carpeta a la branca `main`.
3. Ves a **Settings → Pages**, tria **Deploy from a branch**, branca `main` i
   carpeta `/ (root)`.
4. Desa i espera el desplegament.

## Notes

- Els PDF originals **no es publiquen** (són al `.gitignore`).
- El contingut de les diapositives és de David Porti (Educem). Aquest repositori
  només redistribueix la web d'estudi derivada.
