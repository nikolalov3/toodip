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

## Kolejność skrócona

Klucz z limitem → test na Bruku → asystent promptów → darmowy mini pomiar →
Stripe na żywo → zabezpieczenia → otwarcie. Realnie 2 do 3 tygodni pracy.
