# Party Room Booking SaaS - setup (30-40 minute)

## 1. Supabase (free)
1. supabase.com par account banao, **New project** banao.
2. **SQL Editor** me `supabase.sql` ki poori file paste karke Run karo.
3. **Authentication > Providers > Email**: shuruat me "Confirm email" band kar do (testing aasan hogi). Baad me chalu kar sakte ho.
4. **Project Settings > API** se `Project URL` aur `anon public key` copy karo.

## 2. config.js bharo
`url`, `key` aur `wa` (apna WhatsApp number, 91 ke saath, bina + ke) likho.
**service_role key kabhi kisi file me mat daalna.** Sirf anon key chalti hai, wo public hoti hai aur surakshit hai kyunki data RLS se band hai.

## 3. GitHub par live
1. Naya repository banao, in sabhi files ko (`index.html`, `app.html`, `admin.html`, `config.js`) upload karo. `supabase.sql` aur `README.md` bhi rakh sakte ho.
2. **Settings > Pages > Deploy from branch > main / root**. Kuch minute me link mil jayega.
3. Supabase me **Authentication > URL Configuration** me apna GitHub Pages link Site URL me daalo.

## 4. Apne ko admin banao
1. Apne live link par ek account register karo (apna email).
2. Supabase SQL Editor me chalao (apna email likho):
   `insert into admins select id from auth.users where email='aapka@email.com';`
3. `aapka-link/admin.html` kholo, login karo. Wahan har cafe ke saamne +7 din demo, +30 din plan, +1 saal, Band karo ke bataan hain.

## 5. Test kaise karo
- Naya cafe account banao, booking daalo, logout karke dobara login karo: data wapas aana chahiye.
- Expiry dekhna ho: Supabase **Table Editor > cafes** me us cafe ki `trial_ends` kal ki date kar do. App "demo khatam" screen dikhayega, aur data surakshit rahega.
- Admin panel se +30 din dabao: app turant chalu.
- Dusre cafe ke account se pehle wale ka data nahi dikhna chahiye.

## Suraksha ke baare me
- Har cafe sirf apna data padh aur likh sakta hai (Row Level Security), aur wo bhi sirf jab demo ya plan chalu ho. Ye check server par hota hai, browser me chhed-chhad se nahi tootta.
- Passwords Supabase sambhalta hai, aapke paas nahi aate.
- Owner PIN abhi cafe ke data ke andar rakha hai. Wo staff se chhupane ke liye theek hai, bank jaisi suraksha nahi.
- Customer ke phone number sensitive hain: privacy policy likhwao (India ke DPDP kanoon ke hisaab se wakeel se check karwa lo).
- Supabase free plan me backup apne aap nahi lete. Paid plan lene ke baad ya haath se, data ka backup rakho.

## Abhi nahi hai
Password bhool jaye to reset, Razorpay se apne aap subscription, aur email se welcome msg. Abhi payment aap haath se lekar admin panel se din badhate ho.
