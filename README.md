# Dashboard + Backend — 2 certificate ID

## Backend me kaha update hua (3 files)

| File | Path apke backend repo me | Kya karna hai |
|---|---|---|
| Model | `models/Certificate.js` | replace |
| Routes | `routes/certificates.js` | replace |
| NEW helper | `utils/certIds.js` | naya file add karein |

Naya schema field: `eCertificateIDHsfa`, `eCertificateIDBls` (+ purana
`eCertificateID` ab BASE id rakhta hai, jaise `123`). Purane records safe hain —
suffix khaali ho to `123` se `123-HSFA` / `123-BLS` khud ban jati hain.

Backend endpoints:
- `GET /api/certificates/<id>` — `123` / `123-HSFA` / `123-BLS` teeno chalte hain,
  jawab me `certificates: [ {hsfa...}, {bls...} ]` + flat fields.
- `POST /api/certificates` — base id + dono ID leta hai, duplicate check karta hai.
- `PUT /:id`, `DELETE /:id` — pehle jaisa.

## Dashboard

- "Base eCertificate ID" me `123` likho → neeche dono ID khud ban jati hain:
  `123-HSFA` aur `123-BLS` (dono editable, dono required, alag honi chahiye).
- Page 1 red + page 3 blue = BLS ID · Page 2 red + page 4 yellow = HSFA ID.
- 4-page PDF me har page apni ID ka QR: `?id=123-BLS&c=1` … `?id=123-HSFA&c=4`.
- Table me ID · HSFA aur ID · BLS alag columns.

```bash
cd dashboard && npm install && npm run dev
```
`.env`: `VITE_API_URL=https://shacpr-rahman-backend.vercel.app`

Purane printed QR `&c=` ke bagair hain — naya 4-page PDF print karein.
