# shahiftah.me

Personlig portefølje. Forsiden er et rolig, tekst-først design inspirert av Lea Ho, Paco Coursey og Emil Kowalski:
kort intro, tre utvalgte prosjekter som «skjermbilder» på tegnede naturflater, og CV-delen under.

**Signatur:** håndsporingen fra fingerdeteksjonsprosjektet — hånden med 21 landemerker følger musa.

## Eldre designkonsepter (fortsatt tilgjengelige)

| Adresse | Konsept |
|---|---|
| [?design=tbane](https://shahiftah.me/?design=tbane) | 🚇 T-banelinja – karrieren som stasjoner (trykk **T** 😉) |
| [?design=tegning](https://shahiftah.me/?design=tegning) | 📐 Byggetegningen – siden som tegningssett |
| [?design=boot](https://shahiftah.me/?design=boot) | 💻 System-boot – et OS som starter opp |
| [?design=signal](https://shahiftah.me/?design=signal) | 🟠 Signal – rikere versjon av dagens design |

## Teknisk
- Ren HTML/CSS/JS, ingen byggesteg – hostet på GitHub Pages
- Streng Content-Security-Policy, ingen eksterne bilder (alt er tegnet i SVG)
- Respekterer `prefers-reduced-motion` og mørk modus
- Testet med axe (0 brudd), tastatur, mobil ned til 360 px
- Strukturert data (schema.org Person) for søkemotorer

## Filer
- `index.html` – forsiden (norsk)
- `en/index.html` – engelsk versjon av forsiden (shahiftah.me/en/). Samme design, bare oversatt tekst – husk å oppdatere begge
- `shahiftah-tbanelinja.html`, `shahiftah-byggetegning.html`, `shahiftah-systemboot.html`, `shahiftah-signal.html` – eldre konsepter
- `vendor/` – GSAP, ScrollTrigger og Lenis (brukes av de eldre konseptene)
- `gammel.html` + `certificates.css` – den aller første versjonen
