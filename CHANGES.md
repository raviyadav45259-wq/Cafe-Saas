# Changes (v31 – safe sync + security fixes)

## Deploy kaise karein
1. Supabase > SQL Editor me `supabase_v31_safe_sync.sql` run karo (ek baar).
2. GitHub par `app.html`, `book.html`, `index.html`, `sw.js` replace karo.
3. Phone par app 2 baar kholo/refresh karo (service worker v85 update hoga).
4. (Audit ke liye) `supabase_export_schema.sql` ki 4 queries ek-ek karke run karke result bhejo.

## Fixed
- **Data overwrite bug**: ab har save pehle server ka data padhta hai aur merge karta hai
  (dusre device ki nayi booking jodta hai, delete ki hui wapas nahi laata). Read fail ho to likhta hi nahi.
- **Background upload band**: app background jaane par poora data upload nahi hota, sirf chhota telemetry RPC.
- **Admin toggles safe**: featured / personal / modes owner ke save se purane value par wapas nahi jaate.
- **Auto-refresh**: dusre device ka update, bina pending edits ke, apne aap aa jaata hai.
- **XSS (customer request)**: occ, guests, id, est_total, date ab escape/validate hote hain; galat date wali request drop.
- **XSS (owner data on public pages)**: book.html par rooms/packages/addons ids aur prices sanitize; Maps links sirf http(s).
- **Settings**: "Auto-save ON" card + 💾 Save button (settings menu aur har sub-page header me). Save turant sync karta hai.
- `sw.js`: nonexistent files (app.css, js/*) hata diye, version v85.

## Abhi baaki (alag phase)
- Photos base64 se Supabase Storage me (bucket + migration chahiye).
- `public_submit_request` me server-side validation / est_total check (RPC source chahiye).
- CDN scripts par SRI hash.
