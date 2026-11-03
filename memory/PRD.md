# PRD — Klinika VET•CORE (strona przychodni weterynaryjnej)

## Problem statement (oryginał)
"czy możesz zbudować mi taką stronę? https://weterynarz.northpage.pl/" — użytkownik chciał strony podobnej do demo przychodni weterynaryjnej „Ogonek" (Kraków), nie kopii 1:1.

## Odpowiedzi discovery (2026-10-29)
- Cel: pokazywać usługi i cennik, budować zaufanie
- Odbiorcy: opiekunowie psów i kotów z okolicy
- Obszar: jedna przychodnia (miasto NIE podane — placeholder)
- Wyróżnik: brak — neutralny placeholder (nie wolno wymyślać ocen/lat doświadczenia)
- Kontakt: przycisk „Zadzwoń" + telefon (placeholder 12 345 67 89)
- Język: pl

## Architektura
- Frontend-only landing page (React), brak backendu — strona statyczna z linkami tel:
- Komponenty: /app/frontend/src/components/vet/{Header,Hero,Marquee,Services,Pricing,Team,Reviews,Contact,Footer}.jsx
- Design: zatwierdzony kierunek „Ogon Vet Friendly" (dir-1) — /app/design/direction.html + /app/design_guidelines.json
- Paleta (zmieniona 2026-10-29 na życzenie): jasno-medyczna zieleń (bg #e9f7ee, powierzchnie #f7fcf9), czarne litery #111111, akcent pomarańcz #f97316, drugi akcent jasny niebieski #0ea5e9/#0284c7; ostre krawędzie, font display Oswald/mono, marquee, animacje wejścia

## Zaimplementowane
- 2026-10-29: Pełna strona one-page: header z nawigacją + CTA „Zadzwoń", hero z animowanym nagłówkiem i zdjęciem, marquee usług, sekcja Usługi (3 karty ze zdjęciami i cenami „od"), Cennik (2 listy: wizyty/konsultacje + diagnostyka/zabiegi), Zespół (2 lekarzy, placeholderowe nazwiska), Opinie (uczciwy pusty stan — bez fałszywych recenzji), Kontakt (przycisk tel: + dane przychodni), footer. data-testid na wszystkich kluczowych elementach. Widok mobilny z menu hamburger.

## Dane prawdziwe (podane 2026-10-29)
- Nazwa: CZTERY ŁAPY (header, footer, tagline hero: „Przychodnia weterynaryjna · Chrzanów")
- Adres: ul. Mieszka I 9c, 32-500 Chrzanów

## Placeholdery do uzupełnienia przez właściciela
- Zdjęcia lekarzy (obecnie stockowe; nazwiska prawdziwe)
- Mapa Google z pinezką (CZTERY ŁAPY, Mieszka I 9c) osadzona w karcie kontaktowej + przycisk "Nawiguj do przychodni" (Google Maps directions)
- Opinie: sekcja pokazuje 3 ZBLIŻONE do prawdziwych opinie Google (źródło: agregatory, ocena 4,8/5, 400+ opinii) + link do Google Maps; do podmiany na dosłowne cytaty z profilu Google

## Zaimplementowane (kont.)
- 2026-11-02: FIX4 (produkcja): geolokalizacja przeniesiona do przeglądarki (ipwho.is po stronie klienta; XFF na prod zawiera tylko IP infrastruktury Cloudflare/GCP — serwerowy lookup niemożliwy); track i zamówienia przyjmują city/country z frontendu; zweryfikowane na prod (Chrzanów)
- 2026-11-01: FIX3 (produkcja): seed treści przy starcie backendu (puste zakładki admina na prod — prod ma osobną bazę zwierzeta-base); kompresja zdjęć z telefonu w przeglądarce (canvas 1600px JPEG, usuwa problem HEIC i dużych plików); etykiety kolumn w formularzu leków; geolokalizacja cf-ipcity+ipwho.is; Miasto z IP w e-mailu zamówienia
- 2026-11-01: Statystyki odwiedzin (tabela: czas/strona/miasto/kraj/przeglądarka/system, wykres dzienny 14 dni, wykres OS AppleOS/Android/Windows/Linux, tabela miast; beacon /api/track, geolokalizacja ipwho.is, wykres kołowy wg miast z legendą i %); usuwanie zleceń (pojedyncze + „Usuń skompletowane/sprawdzone", zdjęcia usuwane ze storage); e-maile zwykłym tekstem; ikony poziomu zagrożenia (czerwony/żółty/zielony) w bazie zatruć; fallback storage na dysk dla własnego serwera (LOCAL_UPLOAD_DIR)
- 2026-11-01: FIX2: formularz zdjęć — limit 15MB (było 8MB), dowolny typ image/*, konkretne komunikaty błędów zamiast ogólnego; czekam na odpowiedź deployera o sekretach produkcji (EMERGENT_EMAIL_KEY itd. mogą nie istnieć w prod)
- 2026-11-01: FIX: formularz leków nie wysyłał (422 przy pustym needs, lek z pola „Inny lek" bez kliknięcia Dodaj gubiony) — naprawione; needs opcjonalne, komunikat „Dodaj przynajmniej jeden lek"
- 2026-11-01: Formularz leków na /leki (telefon, 13 proponowanych leków jako chipy, wiersze nazwa/dawka/ilość); admin: ZAMÓWIENIA jako prawdziwa tabela z kolumnami Data/Zwierzak/Opiekun/Telefon/Nazwa leku/Dawka/Ilość/Status, alfabet. chipy, pole własnego leku, zakładki Zamówienia leków i Zgłoszenia (listy chronologiczne, odhaczanie z datą i godziną skompletowania, podgląd zdjęć, powiększanie w modalu, pobieranie na dysk); zdjęcia w Emergent object storage (nie na podzie), e-mail tylko powiadamia (lista chronologiczna, odhaczanie skompletowanych) + przyciski „Dodaj nowego" we wszystkich zakładkach (login: admin@4lapy.vet) — edycja lekarzy, cennika, bazy zatruć z zapisem do MongoDB; strona publiczna czyta dane z API (/api/content/*)
- 2026-11-01: Przygotowana paczka instalacyjna na własny serwer: /app/cztery-lapy-strona.tar.gz (kod + INSTALL.md + mongodb-export.tar.gz); backend obsługuje własne konto Resend (RESEND_API_KEY w .env)
- 2026-11-01: Zmniejszone odstępy pionowe sekcji o połowę (py-24/32 → py-12/16, hero py-20/28 → py-10/14)
- 2026-11-01: Przełącznik języka PL/EN (cała strona + podstrona poradnika); podstrona /poradnik z linkami do artykułów (lista w /app/frontend/src/articlesData.js); formularz zamówienia leków (#leki) → e-mail na przychodnia@4lapy.vet, temat "przygotowanie/zamówienie leków" (POST /api/medication-order)
- 2026-11-01: Gdzie boli? (#gdzie-boli) — wybór pies/kot + punkt ciała → usługa, cena, przycisk umówienia; Formularz ze zdjęciem (#formularz) — imię opiekuna, imię zwierzaka, uwagi, foto z telefonu → e-mail na przychodnia@4lapy.vet (Emergent Resend, POST /api/consultation)

## Zaimplementowane (kont.)
- 2026-11-04: Czerwone dymki walidacyjne NAD polami (nazwisko/telefon/imię zwierzaka) przy kliknięciu „Wyślij" bez wypełnienia lub przy błędzie (noValidate + własna walidacja, dymki znikają przy pisaniu); telefon dokładnie 9 cyfr ([4-8]\d{8}); SMS po odhaczeniu zamówienia w adminie — SMSPlanet (api2.smsplanet.pl/sms, Bearer SMSPLANET_TOKEN, SMSPLANET_SENDER="CZTERY LAPY"), treść „Zamówienie czeka na odbiór. Pozdrawiamy, CZTERY ŁAPY", wysyłka tylko raz (flaga sms_ready_sent w dokumencie zamówienia), alert w panelu admina po wysyłce/niepowodzeniu; ZWERYFIKOWANE: testowy SMS wyszedł z tokenem usera (HTTP 200, sms_sent:true)
- 2026-11-04: Strona /leki ma pełne menu główne (Header+Footer jak strona główna, linki do sekcji z /leki prowadzą na /#sekcja); dymki podpowiedzi (ikona „?") przy polach wymaganych w formularzu leków i formularzu zdjęć (PL/EN); wymagany numer komórkowy przy zamówieniu leków — walidacja frontend+backend (9 cyfr, opcj. +48), telefon zapisywany znormalizowany jako +48XXXXXXXXX
- 2026-11-04: Użytkownik zapytał o migrację do WordPressa; po discovery wybrał „wszystko w WordPressie", ale NASTĘPNIE wrócił do obecnej strony z nowymi funkcjami. Zaczęty szkielet motywu WP leży w /app/wp-theme/cztery-lapy/ (style.css, functions.php, index.php, inc/translations.php, inc/cpt.php, inc/forms.php) — NIEUKOŃCZONY, do wznowienia jeśli user wróci do tematu

## Backlog
- P1: dosłowne cytaty opinii Google (wymaga ręcznego skopiowania z profilu)
- P2: Formularz umówienia wizyty (user wspominał wcześniej)
- P2: Migracja do WordPressa (szkielet w /app/wp-theme — do dokończenia jeśli user wróci do tematu)
