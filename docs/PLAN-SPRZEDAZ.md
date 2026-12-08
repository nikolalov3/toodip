# toodip: plan dojścia do produktu na sprzedaż

Stan na 8 grudnia 2026. Cel: każdy może sam założyć konto, asystent AI generuje mu
baterię pytań, pomiar rusza automatycznie, płatność przez Stripe. Kroki są ułożone
tak, że po każdym z nich produkt jest w lepszym stanie do pokazania klientowi.

## Krok 0. Porządek po grudniowym incydencie (zrobione dziś)

- Cron Vercela (codziennie 4:00) i workflow GitHuba (co 10 minut) wyłączone.
  To one zjadały kredyty OpenRoutera 6 i 7 grudnia: dokańczały tygodniowy raport
  Belmonta (93 odpowiedzi, 2,54 USD), raport Bruka (72 odpowiedzi, 0,58 USD)
  i zaczęły kolejny raport Belmonta, aż OpenRouter odmówił (brak kredytów).
- Konto testowe Bruka założone na produkcji, dane logowania w pliku
  `.env.konto-bruk` (poza gitem).
- Do decyzji: czy dokończyć wiszący raport Belmonta (17 z 136 odpowiedzi).

## Krok 1. Nowe klucze i twardy budżet (1 dzień)

- Osobny klucz OpenRouter tylko dla toodip, z limitem miesięcznym ustawionym
  po stronie OpenRoutera. Klucz wkładamy do `.env.local` i do Vercela, nie do czatu.
- W runnerze: twardy sufit kosztu na miesiąc per workspace (licznik `cost_usd`
  już jest w jobach, brakuje tylko bramki). Przy 402 job ma się zatrzymać
  czysto i czekać, nie wisieć jako `running`.
- Crony wracają dopiero po tej bramce, i tylko cron Vercela raz dziennie.

## Krok 2. Test na koncie Bruka (2 do 3 dni)

Przechodzimy całą ścieżkę oczami klienta na koncie `bruk@toodip.com`:
logowanie, panel, bateria pytań, odpalenie pomiaru, raport, notka analityka.
Wszystko co niejasne lub zepsute spisujemy i naprawiamy. To jest nasz
wewnętrzny test odbiorczy przed pokazaniem komukolwiek.

## Krok 3. Asystent promptów w onboardingu (3 do 5 dni)

Nowy klient po rejestracji podaje: nazwę lokalu, miasto, kategorię, stronę www.
Asystent AI generuje z tego baterię pytań (po polsku i angielsku), klient może
odznaczyć lub dopisać swoje, zapisuje i widzi od razu co będzie mierzone.
Bez tego kroku samoobsługa nie istnieje, bo pusta bateria = pusty produkt
(grudniowe joby COPPA i Platform stały właśnie na "No active questions").

## Krok 4. Pierwszy pomiar jako haczyk (2 dni)

Po zapisaniu baterii nowy klient dostaje mały darmowy pomiar startowy
(np. 10 odpowiedzi), żeby zobaczyć produkt z własnymi danymi. Pełne raporty
i historia za paywallem. Koszt haczyka to kilkanaście centów na klienta.

## Krok 5. Płatności end to end (1 do 2 dni)

- Checkout Stripe przetestowany na produkcji od wejścia do aktywnego planu.
- Plan decyduje o liczbie odpowiedzi miesięcznie, bramka z kroku 1 pilnuje reszty.
- Faktury i NIP działają w portalu Stripe (już skonfigurowane, trzeba przejść raz).

## Krok 6. Zabezpieczenia przed otwarciem rejestracji (1 do 2 dni)

- Captcha albo potwierdzenie maila z limitem prób na rejestracji.
- Limity zapytań na akcjach generujących koszty.
- Idempotencja webhooka Stripe.

## Krok 7. Otwarcie sprzedaży

- Decyzja: zdjąć stronę "waitlist" czy wpuszczać falami z listy.
- Pilot: Bruk pierwszym klientem na nowym torze, potem Belmont i COPPA
  przeniesione z trybu agencyjnego albo zostawione jak są.
- Dopiero potem reklama i szersza sprzedaż.

## Stan na wieczór 8 grudnia

- Krok 0: ZROBIONY. Crony wyłączone, konto Bruka działa, panel przeszedł
  wielką przebudowę (PL/EN w całości, liquid glass, ustalenia jako rozwijana
  lista, notka analityka pisana w języku lokalu). Wisząca decyzja: raport
  Belmonta (17 ze 136 odpowiedzi).
- Krok 1 (klucz + twardy budżet): CZEKA NA KLUCZ od Mikołaja. Bramka
  kosztowa do napisania, dopiero potem wracają crony.
- Krok 2 (test ścieżki na Bruku): W TOKU, w dużej części zaliczony przy
  przebudowie. Nieprzetestowany pozostaje pomiar ręczny (brak kredytów
  OpenRouter) i pełny cykl raportu.
- Krok 3 (asystent promptów): generator w panelu DZIAŁA po polsku
  i angielsku. Do zrobienia: przepisanie tekstów kreatora onboardingu,
  bo opisuje wycofany produkt od opinii.
- Krok 4 (darmowy mini pomiar): NIEZACZĘTY.
- Krok 5 (Stripe): kod i cennik są pod nowy produkt (Visibility 199 euro,
  Unlimited 299 euro), ale checkout nie był przetestowany na produkcji
  end to end; stare plany Starter i Pro trzeba schować przed nowymi
  kupującymi.
- Krok 6 (zabezpieczenia rejestracji): NIEZACZĘTE.
- Krok 7 (otwarcie): strona główna to nadal lista oczekujących, decyzja
  przed nami.

Najkrótsza droga do pierwszej sprzedaży: klucz z limitem, bramka kosztowa,
jeden pełny pomiar testowy na Bruku, test checkoutu, przepisany onboarding,
captcha. Realnie tydzień, półtora.

## Czym wygrywamy z rynkiem (Profound, Peec, Otterly i podobni)

Co już mamy, a czego konkurencja w segmencie lokali nie ma:

1. **Dowody zamiast deklaracji.** Każda liczba prowadzi do zapisanej
   odpowiedzi asystenta. Werdykty liczone regułami z progiem przypadku,
   model tylko redaguje. Duzi grają wykresami bez mianownika.
2. **Pętla zmiana-skutek.** Dziennik zmian i następny raport mówiący, czy
   zadziałało. To jest produkt dla właściciela, nie dashboard dla analityka.
3. **Język i rynek.** Panel i raporty po polsku, cena na kieszeń lokalu,
   nie enterprise za 500 dolarów.

Co dodać, żeby przewaga była bezdyskusyjna (kolejność wdrażania):

1. Generator treści pod przegrywane typy pytań (wiemy co i skąd AI czyta,
   piszemy gotowy tekst na stronę klienta).
2. Mail po raporcie i alert przy realnym spadku.
3. Perplexity jako trzeci silnik.
4. Raport PDF, także white label dla agencji.
5. Benchmark miasta z własnych danych.
6. Publiczny mini skan na stronie jako magnes na leady.

## Horyzont pół roku: na co się przygotować

Zakłady o to, dokąd idzie rynek, i co pod to budować zawczasu:

1. **Asystenci zaczną rezerwować, nie tylko polecać.** Agentic commerce
   rośnie z każdym kwartałem. Mamy już projekt panelu rezerwacji
   bookowalnego przez AI; toodip powinien mierzyć nie tylko "czy AI mnie
   poleca", ale "czy AI może u mnie zarezerwować" i to naprawiać. To jest
   naturalny upsell i nikt tego nie składa w jeden produkt.
2. **Wizytówki w ChatGPT wyjdą poza USA.** Weryfikacja witryny już działa
   w Polsce. Moduł: podłącz i monitoruj profil w hubie ChatGPT z poziomu
   toodip, z miesięcznym zrzutem statystyk.
3. **Google AI Mode wejdzie szerzej do Europy.** Nasz pomiar Google AI
   przez Gemini z wyszukiwaniem jest na to gotowy; trzymać metodę w ryzach
   i dodać AI Mode jako osobną serię, gdy będzie mierzalny.
4. **Odpowiedzi będą personalizowane.** Pomiar z person (turysta po
   angielsku, mieszkaniec po polsku, "z dzieckiem", "z psem") zamiast
   jednego neutralnego pytającego. Mamy już języki w baterii, persony to
   następny krok tej samej mechaniki.
5. **Indeksy dla AI (typu Exa) staną się kanałem.** Już dziś widzimy exa.ai
   w cytowaniach. Usługa "wpisz mnie do indeksów, z których czyta AI"
   jako produkt obok pomiaru.
6. **Skala operacyjna.** Przy stu klientach: kolejka pomiarów już jest,
   dojdzie potrzeba SLA, panelu agencyjnego multi klient, API i webhooków
   oraz drugiej osoby do obsługi. Planować przy pierwszych dwudziestu
   płacących.

## Kolejność skrócona

Klucz z limitem → test na Bruku → asystent promptów → darmowy mini pomiar →
Stripe na żywo → zabezpieczenia → otwarcie. Realnie 2 do 3 tygodni pracy.
