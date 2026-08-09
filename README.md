# FACE 2026 — website

Faculty Alumni Collaborative Endeavour · 22 September 2026 · MIT, Cambridge, MA
IIT Kanpur · Office of Dean of Resources & Alumni

## Files

```
index.html      single-page site
styles.css      all styling (design tokens :root me sabse upar)
script.js       nav, scrollspy, countdown, reveal, lightbox, FAQ
images/         assets
README.md       ye file
```

Static site — koi build step nahi. Poora folder as-is upload kariye.

**Zaroori:** `index.html`, `styles.css`, `script.js` aur `images/` — chaaron ek hi folder me. Sirf `index.html` alag se open karenge to styling/images load nahi hongi.

---

## Drive photos — ye karna hoga

Aapke Drive folder (`Photos`) tak access nahi mila — folder to dikha, par uske andar ki files list nahi ho rahi thi (permission / indexing issue). `marketing@iitkdf.org` se folder share karwa dijiye, ya photos yahin upload kar dijiye — main laga dungi.

Tab tak har `<img>` me do sources hain:

```html
<img src="LIVE PREVIEW URL"
     onerror="this.onerror=null;this.src='images/face-hero.jpg';" ... >
```

Asli photos aane par: file `images/` me daaliye aur `src` ko `images/...` kar dijiye. `onerror` line hata sakti hain.

| Slot | Abhi kya hai | Kaunsi FACE photo chahiye |
|---|---|---|
| Hero | MIT Killian Court | MIT campus / Great Dome — wide shot |
| About | **aapki di hui line illustration** — ye final hai | — |
| Journey | Stanford campus | FACE 2025 ka group photo (Stanford) |
| Heritage | IITK Kelkar Library (B&W filter lagta hai) | 1962–72 era ka archival photo |
| Themes ×3 | neural net / lab / microscope | AI, medicine, deep-tech representative images |
| Gallery ×5 | Stanford / MIT / IITK | FACE 2025 event photos |
| Logo | `images/IITK Logo (1).png`, `images/IITK Logo_White-01.png` | final logo files |

---

## Baaki jo update karna hai

| Kya | Kahan |
|---|---|
| Registration URL | `index.html` → `<!-- registration link` comment ke neeche wala `<a href="#">` |
| FACE 2025 film | `.playlink` button ka `data-video="dQw4w9WgXcQ"` → asli YouTube video ID |
| Countdown time | `#countdown[data-target="2026-09-22T09:00:00-04:00"]` (US Eastern) |

---

## Content decisions — confirm kar dijiye

1. **Venue city** — Home page copy me "Boston" tha, FAQ me "Cambridge". MIT Cambridge me hai, isliye poore page pe **Cambridge, Massachusetts** use kiya.
2. **Theme areas** — Home page ke 2026 themes use kiye (AI & Cybersecurity / Future of Medicine / Deep Tech Innovations). Aapke FAQ code me abhi bhi FACE 2025 wale tracks (Medical Devices / Sustainability / AI & Cyber) hain — FAQ ka answer 2026 se match kar diya hai.
3. **Zoom link** FACE 2025 ka tha, isliye nahi daala.

---

## Technical notes

- **Font:** Lato (300 / 400 / 700 / 900) — poore page pe, aur kuch nahi.
- **Palette:** cream `#FAF5EC`, cream-2 `#F5EDE0`, terracotta `#A9482F`, gold `#C9943A`, deep `#33150F`, ink `#2C231E`. Sab `:root` me hain.
- **Animations self-hosted hain** — koi AOS/CDN dependency nahi. `data-aos` attributes wahi hain, par reveal `script.js` + `styles.css` se hota hai. JS band ho to bhi poora content visible rehta hai. `prefers-reduced-motion` respected.
- **FAQ** native `<details>` se — bina JS ke bhi kaam karta hai. Ek column me ek time par ek hi answer khula rehta hai.
- **Gallery + video** ek hi lightbox use karte hain (arrow keys + Esc).
- Tested at 320 / 360 / 375 / 390 / 414 / 430 / 768 / 1024 / 1280 / 1440px — horizontal overflow zero, console errors zero.
