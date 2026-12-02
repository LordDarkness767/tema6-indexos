# Tema 6 · Índexos — web d'estudi

Web amb les **38 diapositives** del tema i un **test interactiu de 29 preguntes**
amb correcció i explicació immediates.

## Contingut

```
index.html          Pàgina única
css/style.css       Estils
js/slides.js        Contingut de les diapositives
js/quiz.js          Preguntes del test
js/app.js           Navegació + motor del test
```

## Veure-ho en local

Obre `index.html` al navegador, o bé:

```powershell
py -m http.server 8080
# http://127.0.0.1:8080
```

Navega amb les fletxes ← → o fes clic als punts de sota.

## Publicar a GitHub Pages

### Opció ràpida (GitHub CLI)

```powershell
winget install --id GitHub.cli      # només el primer cop
# tanca i reobre PowerShell
gh auth login                       # inicia sessió al navegador
.\publicar.ps1 -Repo tema6-indexos
```

El script crea el repositori, puja el codi i activa Pages. Al cap d'un parell
de minuts estarà a `https://EL_TEU_USUARI.github.io/tema6-indexos/`.

### Opció manual

1. Crea un repositori públic a <https://github.com/new>.
2. En aquesta carpeta:

```powershell
git init -b main
git add -A
git commit -m "Web del Tema 6: Indexos"
git remote add origin https://github.com/EL_TEU_USUARI/tema6-indexos.git
git push -u origin main
```

3. Al repositori: **Settings → Pages → Source: Deploy from a branch →
   Branch: `main` / `/ (root)` → Save**.

## Nota

El PDF original no es puja al repositori (està a `.gitignore`). El contingut
pertany al professor David Porti (Educem) i es fa servir com a material
d'estudi personal; si el repositori és públic, tingues-ho en compte.
