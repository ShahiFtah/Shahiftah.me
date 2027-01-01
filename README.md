# shahiftah.me

Personlig portefølje. Forsiden er et rolig, tekst-først design inspirert av Paco Coursey og Emil Kowalski:
kort intro, fire utvalgte prosjekter som «skjermbilder» på tegnede naturflater, og CV-delen under.

**Signatur:** håndsporingen fra fingerdeteksjonsprosjektet — hånden med 21 landemerker følger musa, og på toppen kan man tegne på navnet med den (`topp.js`). Hilsenen går én runde på de fem språkene mine når siden åpnes.

## Eldre designkonsepter
De gamle konseptene (T-banelinja, Byggetegningen, System-boot, Signal) og den første versjonen ligger nå i [shahiftah.me-arkiv](https://github.com/ShahiFtah/shahiftah.me-arkiv).

## Teknisk
- **Spør Shahi:** en liten chat-widget nederst til høyre (`spor-shahi.js`) åpner AI-assistenten min i et panel. Selve assistenten ligger i [spor-shahi](https://github.com/ShahiFtah/spor-shahi) og kjører på Streamlit Community Cloud. Den lastes først når noen åpner panelet. CSP-en tillater bare iframe fra `*.streamlit.app`
- Ren HTML/CSS/JS, ingen byggesteg – hostet på GitHub Pages
- Streng Content-Security-Policy, ingen eksterne bilder eller fonter. Fontene (Inter, Space Grotesk, DM Mono, og Young Serif bare i toppen) ligger i `fonts/` (fra Fontsource, SIL Open Font License). Bakgrunnene bak prosjektene er foto fra Pexels (gratis å bruke, lysnet og dempet), lagret i `img/foto-*.webp`
- Respekterer `prefers-reduced-motion` og mørk modus
- Testet med axe (0 brudd), tastatur, mobil ned til 360 px
- Strukturert data (schema.org Person) for søkemotorer

## Filer
- `index.html` – forsiden (norsk)
- `en/index.html` – engelsk versjon av forsiden (shahiftah.me/en/). Samme design, bare oversatt tekst – husk å oppdatere begge
- `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest` – ikonet (beskåret S) for fane, iPhone og Android
- `deling.png` – bildet som vises når siden deles (norsk og engelsk). `deling.svg` er kilden. `og-image*` er de gamle bildene
- `img/` – bakgrunnene bak prosjektene, fra Pexels: `foto-fjord` (pexels.com/photo/35918800), `foto-eng` (Роман Раскошный, 29023068), `foto-lofoten` (13555025), `foto-skumring` (39499280). Nattversjonene `natt-*.webp` vises i mørk modus og lages med `verktoy/natt.py`. Spillet bruker `foto-hav` (alleksana, 3922944), `foto-fjell` (Ömer Gülen, 21317301), `foto-kyst` (Lesia Burlachenko, 39499174) og `foto-eng`. `bg-*.webp` er de gamle, laget med `verktoy/bakgrunner.py`
- `horisont.js` – slutten: sola går ned mens man scroller, og besøkende planter trær (lagres bare i egen nettleser). Endres den, må tallet bak `?v=` byttes
- `prikken.js` – spillet «Prikken over i-en» under sertifiseringene. Hentes først når noen trykker på knappen (`data-spill`) og bruker fotoene i `img/`. Endres den, må tallet bak `?v=` byttes
- `topp.js` – tegning og hilsen i toppen. Endres den, må tallet bak `?v=` i begge HTML-filene byttes, så nettlesere henter den nye
- `spor-shahi.js` – chat-widgeten (norsk og engelsk ut fra `lang` på siden)
- `CNAME`, `robots.txt`, `sitemap.xml` – domene og søkemotorer
