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
- Nazwiska lekarzy, numer telefonu (12 345 67 89), godziny, opinie klientów
- Cennik AKTUALNY (2026-10-29, od właściciela): konsultacja 90 zł, kontrolna 45 zł, szczepienie 70 zł, czip 160 zł, czip z termometrem 190 zł, USG całe 160 zł, USG 1 organ 80 zł, sanacja zębów od 362 zł, kastracja kota 285 zł, sterylizacja kotki 405 zł, kastracja psa / sterylizacja suki — wg wagi

## Zaimplementowane (kont.)
- 2026-10-29: Baza Zatruć (#trujace) — wyszukiwarka „Zjadł coś, czego nie powinien?" z 35 produktami/roślinami (dane od właściciela), filtr pies/kot/wszystkie, szybkie chipy „Często sprawdzane", oznaczenia Pilne/Uwaga, stan pusty z CTA, baner nagły z przyciskiem dzwonienia. Link w nawigacji. Wyniki UKRYTE domyślnie — pokazują się dopiero po wpisaniu frazy lub wybraniu filtra/chipa (stan idle).

## Backlog
- P0: podmiana placeholderów na prawdziwe dane (telefon, miasto, nazwa)
- P1: interaktywny „Gdzie boli?" — wybór pies/kot + punkt ciała → usługa i cena
- P2: prawdziwe opinie Google (embed), mapa dojazdu, formularz umówienia wizyty
