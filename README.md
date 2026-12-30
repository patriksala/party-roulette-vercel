# PARTY ROULETTE – statické nasadenie (SK / EN)

React + Vite + Firebase, bez Express servera a Gemini. Hra je dvojjazyčná, prerobená na statické PWA. Všetok existujúci herný obsah ostáva v zdrojovom kóde. Vlastné karty sa zadávajú a prekladajú ručne; import/export JSON funguje bez AI.

## 1. Bezplatný Firebase backend (Spark)

1. Otvor https://console.firebase.google.com/ a skontroluj existujúci Firebase projekt z `firebase-applet-config.json`. Musíš mať oprávnenie na jeho správu a musí byť na pláne Spark, bez aktívneho fakturačného účtu.
2. Ak existujúci AI Studio projekt nevieš spravovať alebo nie je bezplatný, vytvor nový projekt s plánom **Spark**. Google Analytics nie je potrebný. Vytvor v ňom jednu Cloud Firestore databázu v štandardnom režime, s ID `(default)`, prístupom v produkčnom (zamknutom) režime.
3. Authentication → Sign-in method: zapni **Anonymous**. Google provider zapni, iba ak chceš ponechať aj Google login.
4. Cloud Firestore → Rules: vyber správnu databázu a nahraď pravidlá obsahom súboru `firestore.rules`, potom Publish. Nikdy nedávaj globálne allow read/write. Upravené pravidlá počítajú so súčasným zápisom miestnosti a hostiteľa v jednej dávke.
5. Pre nový projekt v Project settings → Your apps pridaj Web app (ikona </>); Firebase Hosting netreba. Z jej konfigurácie použi tieto štyri verejné hodnoty ako Vercel Environment Variables:

| Premenná | Hodnota z Firebase Web SDK |
| --- | --- |
| VITE_FIREBASE_API_KEY | apiKey |
| VITE_FIREBASE_AUTH_DOMAIN | authDomain |
| VITE_FIREBASE_PROJECT_ID | projectId |
| VITE_FIREBASE_APP_ID | appId |

Všetky štyri nastav spolu, prípadne doplň VITE_FIREBASE_DATABASE_ID, iba ak používaš inú existujúcu databázu. Pri novej nechaj database ID prázdne. Pri pôvodnom Firebase projekte sa použije už existujúca konfigurácia bez premenných. Verejný Firebase webový API kľúč nie je súkromný serverový kľúč; ochranu poskytujú Authentication a pravidlá Firestore. Nikdy nenahrávaj service account, súkromné kľúče ani Gemini API kľúč.

## 2. Vercel Hobby (bezplatné osobné/nekomerčné použitie)

1. Použi tento samostatný repozitár: https://github.com/patriksala/party-roulette-vercel. Pôvodný projekt sa nemení.
2. Prihlás sa cez GitHub na https://vercel.com/new a vyber osobný plán **Hobby**, nie Pro ani platený trial.
3. Importuj repozitár. Vercel načíta `vercel.json`. Framework Vite, Node.js 24.x, Install Command `npm ci`, Build Command `npm run build`, Output Directory `dist`. Root Directory nechaj koreň projektu.
4. Ak používaš vlastný Spark projekt, nastav štyri verejné VITE_ premenné z kroku 1 v Production (aj Preview len ak ho chceš testovať). Netreba GEMINI_API_KEY ani APP_URL.
5. Klikni Deploy. Používaj produkčnú HTTPS adresu *.vercel.app, nie chránenú preview adresu. Nemusíš kupovať doménu.
6. V Firebase Authentication → Settings → Authorized domains pridaj presný hostname z produkčnej adresy (bez https:// a cesty), najmä pre Google login. Pokiaľ sú na webovom API kľúči nastavené HTTP referrer obmedzenia, povoľ aj túto doménu.
7. Pri zmene VITE_ premenných sprav redeploy.

## 3. Telefóny a skúška po nasadení

- Android: Chrome → menu → Nainštalovať aplikáciu / Pridať na plochu.
- iPhone: Safari → Zdieľať → Pridať na plochu.
- Na prvom mobile vytvor miestnosť, na druhom (ideálne na mobilných dátach) otvor QR pozvánku alebo zadaj kód. Každý hráč nech použije samostatnú reláciu.
- Over začiatok hry a postup kariet v oboch jazykoch, hlasovanie, koleso, tajné misie, minihry, odchod hostiteľa, obnovu stránky a zmenu jazyka. Potom v režime jeden mobil vyskúšaj offline hru po prvom úplnom načítaní.
- Ak je chyba permission-denied, prever, že Rules boli publikované do databázy, ktorú aplikácia skutočne používa. Pri auth/operation-not-allowed povoľ Anonymous; pri auth/unauthorized-domain pridaj správnu doménu.

## 4. Lokálny build a kontrola

Potrebný Node.js 24 a npm.

```bash
npm ci
npm run lint
npm run build
npm run test:static
npm run preview -- --host 0.0.0.0
```

Produkčný priečinok dist nevyžaduje Node server. Pre vývoj použi npm run dev.

## 5. Bezplatné limity

- Vercel Hobby je určený pre osobné/nekomerčné využitie. Neprechádzaj na Pro.
- Firebase Spark: jedna bezplatná Firestore databáza, 50 000 document reads/deň, 20 000 writes/deň, 20 000 deletes/deň, 1 GiB dát, 10 GiB odchádzajúcich dát/mesiac. Pri prekročení limitu bude služba obmedzená, nie neobmedzene bezplatná. Nepripájaj fakturáciu, nepoužívaj Blaze, Cloud Functions, platené TTL či zálohy.
- Firebase realtime prenosy a presence heartbeat spotrebúvajú kvótu. Po hre miestnosť ukonči. Sleduj Usage v konzole. Staré údaje možno podľa potreby mazať ručne v konzole; Firestore automaticky nemaže subkolekcie pri zmazaní room dokumentu.
- Dokumentácia: https://vercel.com/docs/plans/hobby ; https://firebase.google.com/docs/firestore/pricing ; https://firebase.google.com/docs/projects/billing/firebase-pricing-plans .

## Stav overenia

Lokálne úspešné npm ci, produkčný build, TypeScript (lint), kontrola dist/PWA a absencie AI servera. Vercel a živé Firebase neprihlasovanie ani zmeny v účte neboli vykonané: vlastník musí nastaviť bezplatné služby a urobiť test na dvoch zariadeniach. Hra má pôvodné herné mechaniky; nejde o kompletný audit existujúcich bezpečnostných pravidiel a synchronizácie.

Mobilný smoke test: Chromium (390 × 844), výber slovenčiny, zobrazenie hlavného menu, ručné uloženie dvojjazyčnej karty, prechod cez nastavenie hráčov/kategórií/intenzity do prvého kola a registrácia service workera – úspešné. Vite upozorňuje na väčší JS bundle (1,13 MB, cca 345 kB gzip); nejde o chybu build procesu.
