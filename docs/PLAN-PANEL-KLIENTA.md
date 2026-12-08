# Panel dla klienta: plan uporządkowania i spolszczenia

Stan na 8 grudnia 2026, po przejściu panelu na koncie Bruka oczami właściciela
kawiarni. Do przejrzenia i decyzji, potem wdrażamy fazami.

## Co dziś mamy (inwentarz funkcji)

Moduły w bocznym menu:

- **Report**: raport miesięczny pisany słowami, z faktami policzonymi przez panel.
- **AI Visibility**: 8 zakładek: Summary, Assistants, Questions, Competitors,
  Sources, Answers, Actions, Setup.
- **Website**: ruch na stronie, wejścia z AI, konwersje, roboty AI (wymaga
  wklejenia skryptu na stronę klienta).
- **Report history**: lista raportów.
- Install, Team, Account, Billing.

Co mierzymy i analizujemy: udział odpowiedzi z nazwą lokalu, udział głosu na tle
konkurencji, ranking, wygrane i przegrane pytania, typy pytań, cytowane źródła
(w tym własna strona), surowe odpowiedzi jako dowód, trend w czasie z progiem
szumu, dziennik zmian, plan działań z liczbą odpowiedzi do ugrania, notka
analityka, Search Console.

## Diagnoza: dlaczego to jest niejasne

1. **Język analityka zamiast języka właściciela.** "Share of voice", "series",
   "within noise", "intents". Właściciel pyta: czy AI mnie poleca, lepiej czy
   gorzej, co mam zrobić. Wszystko inne to szczegóły.
2. **8 zakładek na jednym poziomie.** Answers (surowe odpowiedzi) i Setup
   (konfiguracja pomiaru) są obok Summary, jakby były równie ważne. Nie są.
3. **Wszystko po angielsku.** Klient w Krakowie dostaje panel po angielsku.
4. **Summary robi za dużo.** Wynik, 4 karty ustaleń, notka analityka, wykres,
   porównanie z poprzednim raportem, źródła, plan działań. To jest dobra treść,
   ale podana jednym ciągiem, bez hierarchii "najpierw to, reszta po rozwinięciu".

## Proponowany podział: trzy poziomy

**Poziom 1. Wynik (strona startowa klienta, dzisiejszy Report + góra Summary).**
Jedna liczba z trendem, jedno zdanie po polsku co ona znaczy, zmiana od
ostatniego raportu z werdyktem "realna zmiana / w granicach przypadku"
powiedzianym po ludzku, i trzy pierwsze rzeczy do zrobienia. Nic więcej.

**Poziom 2. Szczegóły (zakładki Visibility, zredukowane do czterech).**

- Pytania: które pytania wygrywasz, które przegrywasz, które typy nigdy.
- Konkurenci: kto jest przed tobą i czy rośnie.
- Źródła: skąd AI bierze wiedzę, czy czyta twoją stronę.
- Co robić: pełny plan działań + dziennik zmian (dzisiejsze Actions), z
  odhaczaniem zrobionych rzeczy.

Zakładka Assistants znika jako osobna strona: wybór ChatGPT / Google AI to
przełącznik nad każdą stroną (SeriesSwitcher już to prawie robi).

**Poziom 3. Zaawansowane (zwinięte, dla dociekliwych i dla nas).**

- Odpowiedzi (surowe teksty jako dowód) jako podstrona "Dowody" linkowana
  z poziomu ustaleń, nie jako główna zakładka.
- Metodologia ("How it is measured") jako rozwijany blok na dole stron.
- Setup (bateria, harmonogram, ręczny pomiar) przeniesiony do grupy Setup
  w bocznym menu, obok Install. Klient wchodzi tam raz, nie codziennie.

Każda strona zaczyna się od jednego zdania wyjaśnienia i jednego zdania
"co z tego wynika dla ciebie". Terminy po polsku: "udział w odpowiedziach",
"udział głosu", "w granicach przypadku" zamiast within noise.

## Język polski i angielski

Panel dostaje słownik jak strona marketingowa (lib/marketing-i18n.ts już wzorzec
ma): jeden plik słownika pl/en, język zapisany na profilu użytkownika,
pierwszy raz zgadnięty z przeglądarki, przełącznik w Account. Tłumaczymy
w kolejności: Wynik, zakładki Visibility, Billing, resztę potem. Notka
analityka i raport pisany: model pisze od razu w języku użytkownika (zmiana
promptu, zero dodatkowej pracy w UI).

## Wskazówki dla klienta (co powinien zrobić)

Zostaje jedna rubryka "Co robić" i ona jest trzecią rzeczą na stronie Wynik:
posortowana liczbą odpowiedzi do ugrania, każda wskazówka z dowodem (link do
odpowiedzi, w których to widać), z przyciskiem "zrobione" wpisującym wpis do
dziennika zmian, żeby następny raport pokazał, czy zadziałało. To zamyka pętlę:
zmierz, zrób, sprawdź.

## Rozwój produktu: co dodać dalej

Pomysły ułożone od najtańszych w budowie do najambitniejszych:

1. **Mail po raporcie.** Po każdym raporcie właściciel dostaje maila po polsku:
   wynik, zmiana, trzy rzeczy do zrobienia. Panel jest dla chętnych, mail
   dociera do wszystkich. Najtańszy sposób, żeby klient czuł, że usługa żyje.
2. **Raport PDF.** Ten sam raport do pobrania i do przekazania wspólnikowi
   albo księgowej. Dobry też jako materiał sprzedażowy ("tak wygląda raport").
3. **Więcej asystentów.** Perplexity i Bing Copilot jako kolejne mierzone
   silniki obok ChatGPT i Google AI. Rynek pyta "a co z Perplexity" i to jest
   argument cenowy za wyższym planem.
4. **Generator treści pod przegrane typy pytań.** Skoro wiemy, że lokal nigdy
   nie pada przy "śniadanie" i wiemy, jakie strony AI czyta, asystent może
   napisać gotowy tekst na stronę klienta pod ten typ pytania. To zamienia
   wskazówkę "popraw stronę" w gotową robotę do wklejenia.
5. **Benchmark miasta.** Anonimowe tło: mediana udziału w odpowiedziach dla
   kawiarni w Krakowie. Klient widzi, czy 11% to dużo, czy mało. Dane już
   mamy z pomiarów, trzeba je tylko zagregować między workspace'ami.
6. **Alert o zmianie.** Gdy konkurent nagle skacze albo klient wypada z pytań,
   które wygrywał, panel wysyła powiadomienie zamiast czekać na raport.
7. **Multi-lokal.** Jeden właściciel, kilka lokali, jeden rachunek i widok
   porównawczy. Potrzebne dopiero przy sieciach i agencjach, ale model
   tenant-per-workspace już to umożliwia.

## Fazy wdrożenia

1. **Porządek bez przepisywania (1 do 2 dni).** Nowa kolejność i redukcja
   zakładek, Setup i Answers przeniesione, zdania wyjaśniające na górze stron,
   metodologia zwinięta. Czysta zmiana układu, zero nowej logiki.
2. **Polski (2 do 3 dni).** Słownik panelu, przełącznik języka, tłumaczenie
   stron z fazy 1, raport i notka analityka pisane po polsku.
3. **Pętla działań (1 do 2 dni).** "Zrobione" przy wskazówkach, powiązanie
   z dziennikiem zmian i następnym raportem.

Po fazie 1 i 2 panel nadaje się do pokazania Brukowi i do sprzedaży po polsku.
