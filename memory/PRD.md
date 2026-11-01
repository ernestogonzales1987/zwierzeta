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
- Nazwiska lekarzy, numer telefonu (12 345 67 89), godziny
- Mapa Google z pinezką (CZTERY ŁAPY, Mieszka I 9c) osadzona w karcie kontaktowej + przycisk "Nawiguj do przychodni" (Google Maps directions)
- Opinie: sekcja pokazuje 3 ZBLIŻONE do prawdziwych opinie Google (źródło: agregatory, ocena 4,8/5, 400+ opinii) + link do Google Maps; do podmiany na dosłowne cytaty z profilu Google

## Backlog
- P0: podmiana placeholderów: telefon, nazwiska lekarzy, godziny
- P1: dosłowne cytaty opinii Google (wymaga ręcznego skopiowania z profilu)
- P1: interaktywny „Gdzie boli?" — wybór pies/kot + punkt ciała → usługa i cena
- P2: formularz umówienia wizyty
