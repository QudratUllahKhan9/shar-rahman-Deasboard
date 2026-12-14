# Certificate Management Dashboard — 4 page, 4 course

Poora chalne wala React + Vite dashboard (certificate generate, preview,
4-page PDF, QR, verify page) plus backend ke 2 patched files.

```
src/                        dashboard app (vite)
backend-patch/models/Certificate.js        <-- apne backend me replace karein
backend-patch/routes/certificates.js       <-- apne backend me replace karein
```

## Ek record, chaar document, chaar course

| Page | Design | Form field | Default |
|---|---|---|---|
| 1 | Red certificate | `courseRed1` | SHA BLS PROVIDER |
| 2 | Red certificate (2nd) | `courseRed2` | SHA HSFA CPR AED COURSE |
| 3 | Blue BLS card | `courseBlue` | SHA BLS Provider |
| 4 | Yellow HSFA card | `courseYellow` | SHA HSFA CPR AED COURSE |

Har course form me apna alag input hai. Ek box badlo → sirf usi page ka text
badalta hai; page ka colour/design kabhi nahi badalta. BLS/HSFA cards ki
original artwork me jo title baked tha wo hata diya gaya hai
(`assets/bg-card-blank.jpg`, `assets/bg-card-hsfa-blank.jpg`), is liye title
ab live text hai.

Har page ka **apna QR** hota hai: `?id=<id>&page=red1|red2|blue|yellow`,
is liye blue card scan karne par blue card ka course dikhta hai.

## Chalane ka tareeqa

```bash
cd dashboard
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
```

Backend (Vercel) me `backend-patch` wali dono files apne project me daalein,
deploy karein, phir dashboard ke `.env` me API URL set karein:

```
VITE_API_URL=https://shacpr-rahman-backend.vercel.app
```

Backend fields: `registrationId, courseRed1, courseRed2, courseBlue,
courseYellow` — POST/PUT aur `GET /api/certificates/:id` teeno me.

## Zaroori

- Purane printed QR (jinke URL me `page=` nahi) verify page par record ka main
  course dikhayenge. Sahi course ke liye **naya 4-page PDF** print karein.
- Registration ID aur course names browser ke localStorage me bhi save hote
  hain (backend field na aaye to bhi preview/PDF consistent rahe).
