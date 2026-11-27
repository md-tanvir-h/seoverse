SEOverse - kivabe chalabe

1) PREVIEW (internet/Supabase lagbe na, sample data soho)
   VS Code-e "project" folder open koro
   -> preview/index.html -> right click -> Open with Live Server
   Landing page theke "Enter Demo Workspace" click korle dashboard khulbe.
   Data browser-er localStorage-e thake. Reset korte: browser DevTools -> Application -> Local Storage -> clear.

2) REAL VERSION (Supabase soho)
   dist/index.html -> Open with Live Server
   (.env-er Supabase key build-er moddhe ache)

3) Code edit korle:
   npm install
   npm run build            (real  -> dist/)
   npm run build:preview    (offline preview -> preview/)

4) GitHub Pages: repo-te push korle .github/workflows/deploy.yml automatic deploy kore.

THEME: top-right-e 3-ta button ache: Dark (chand), Light (suryo), Comfort (chosma).
Comfort = eye-comfort mode (warm paper rongo, kom blue light). Choice browser-e save thake.
