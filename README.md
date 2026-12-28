# Muffin kaçıyor

Telefondan, linkle oynanan 3D sonsuz koşu oyunu. Başrolde Muffin.

Oyna: https://kurthanyldrm.github.io/muffin-oyun/

- `3d/src/`: kaynak kod. Kurallar `sim.js`, çizim `main.js`, ışık `light.js`, Muffin'in bakımı `pet.js`
- `3d/PLAN.md`: tasarım kararları ve ölçümler
- `3d/tests/`: testler
- `docs/`: yayındaki hâli, elle düzenleme. `docs/index.html` sadece `docs/3d/` adresine yönlendirir
- `tools/netlify-redirect/`: eski adresten yönlendirme

Derleme: `cd 3d && npm i && npm run build`. Test kancaları için adrese `#test` ekle (`window.G`). `main`'e pushlanınca GitHub Pages `docs/` klasörünü yayınlar.
