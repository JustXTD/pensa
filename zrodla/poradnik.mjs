// PORADNIK. Każdy artykuł to osobna strona w trzech językach.
// Znaczniki w tekście: „# ” śródtytuł, „- ” punkt listy, „! ” wyróżnienie, reszta to akapity. Nowy artykuł: dopisz obiekt na końcu.
export const ART = [
{
  id: 'g1', to: 'travel',
  files: ['hotel-deposit.html', 'pl/blokada-w-hotelu.html', 'lv/viesnicas-depozits.html'],
  title: ['Why does a hotel hold money on your card?', 'Dlaczego hotel blokuje pieniądze na karcie?', 'Kāpēc viesnīca rezervē naudu kartē?'],
  desc: ['What a hotel hold is, when the money comes back and how to avoid being short on a trip.', 'Czym jest blokada w hotelu, kiedy pieniądze wracają i jak nie zostać bez środków na wyjeździe.', 'Kas ir rezervācija kartē, kad nauda atgriežas un kā ceļojumā nepalikt bez līdzekļiem.'],
  body: [`At check-in the receptionist asks for a card and your balance drops, although you have not paid for anything. This is a hold, not a payment.
# What a hold is
The hotel asks your bank to set an amount aside. The money stays in your account, but you cannot spend it. It covers the room, the minibar or possible damage.
! A hold reduces what you can spend. It does not mean the hotel has taken the money.
# When the money comes back
After check-out the hotel charges the final bill and releases the rest. The moment you see it depends on your bank. Sometimes it takes a day, sometimes a week or more.
# How to avoid trouble
- Ask about the amount before you arrive. It is often in the booking terms.
- Keep a reserve for food and transport, separate from the hold.
- Use the same card at check-in and check-out.
- Keep the bill. If the hold does not disappear, your bank will ask for it.`,
`Podajesz kartę w recepcji i saldo spada, choć za nic jeszcze nie płacisz. To blokada, a nie płatność.
# Czym jest blokada
Hotel prosi bank o odłożenie pewnej kwoty. Pieniądze są nadal na Twoim koncie, ale nie możesz ich wydać. Zabezpieczają pokój, minibar albo ewentualne szkody.
! Blokada zmniejsza kwotę, którą możesz wydać. Nie oznacza, że hotel zabrał pieniądze.
# Kiedy pieniądze wracają
Po wymeldowaniu hotel pobiera ostateczny rachunek i zwalnia resztę. To, kiedy ją zobaczysz, zależy od banku. Czasem trwa to dzień, a czasem tydzień lub dłużej.
# Jak uniknąć kłopotu
- Zapytaj o kwotę przed przyjazdem. Często jest w warunkach rezerwacji.
- Zostaw osobną rezerwę na jedzenie i dojazdy.
- Używaj tej samej karty przy zameldowaniu i wymeldowaniu.
- Zachowaj rachunek. Jeśli blokada nie zniknie, bank o niego poprosi.`,
`Reģistratūrā iedod karti, un atlikums samazinās, lai gan vēl nekas nav samaksāts. Tā ir rezervācija, nevis maksājums.
# Kas ir rezervācija
Viesnīca lūdz bankai atlikt noteiktu summu. Nauda joprojām ir tavā kontā, bet to nevar tērēt. Tā nodrošina numuru, minibāru vai iespējamus bojājumus.
! Rezervācija samazina summu, ko vari tērēt. Tas nenozīmē, ka viesnīca naudu ir paņēmusi.
# Kad nauda atgriežas
Pēc izrakstīšanās viesnīca iekasē galīgo rēķinu un atbrīvo pārējo. Kad to redzēsi, atkarīgs no bankas. Dažreiz tas ilgst dienu, dažreiz nedēļu vai ilgāk.
# Kā izvairīties no problēmām
- Pajautā par summu pirms ierašanās. Bieži tā ir rezervācijas noteikumos.
- Atstāj atsevišķu rezervi ēdienam un transportam.
- Izmanto vienu un to pašu karti, ierodoties un izrakstoties.
- Saglabā rēķinu. Ja rezervācija nepazūd, banka to prasīs.`]
},
{
  id: 'g2', to: 'acc',
  files: ['what-is-iban.html', 'pl/co-to-jest-iban.html', 'lv/kas-ir-iban.html'],
  title: ['What is an IBAN and how do you check it?', 'Co to jest IBAN i jak go sprawdzić?', 'Kas ir IBAN un kā to pārbaudīt?'],
  desc: ['How an IBAN is built, why it differs between countries and what to check before you send money.', 'Z czego składa się IBAN, czemu różni się między krajami i co sprawdzić przed wysłaniem pieniędzy.', 'No kā sastāv IBAN, kāpēc tas dažādās valstīs atšķiras un ko pārbaudīt pirms naudas sūtīšanas.'],
  body: [`An IBAN is an account number written so that any bank in Europe can read it. You need it to receive a transfer from another country.
# How it is built
- Two letters for the country, for example PL, LV or DE.
- Two check digits.
- The bank and account number in that country’s format.
The length depends on the country. A Latvian IBAN has 21 characters, a German one 22 and a Polish one 28.
# What the check digits do
They catch typing mistakes. If you swap two digits, the bank will usually reject the number before the transfer leaves.
! Check digits do not tell you whose account it is. A correct number can still belong to someone else.
# What to check before you send
- Copy the number instead of typing it.
- Compare the first and last four characters.
- Read the message about the recipient’s name. Banks in the euro area must check whether the name matches the number.
- If someone sends you a “new account number” by e-mail, call them on a number you already know.`,
`IBAN to numer konta zapisany tak, żeby odczytał go każdy bank w Europie. Potrzebujesz go, żeby dostać przelew z innego kraju.
# Z czego się składa
- Dwie litery kraju, na przykład PL, LV albo DE.
- Dwie cyfry kontrolne.
- Numer banku i konta w formacie danego kraju.
Długość zależy od kraju. Łotewski IBAN ma 21 znaków, niemiecki 22, a polski 28.
# Po co są cyfry kontrolne
Wyłapują pomyłki. Jeśli zamienisz miejscami dwie cyfry, bank zwykle odrzuci numer, zanim przelew wyjdzie.
! Cyfry kontrolne nie mówią, czyje to konto. Poprawny numer nadal może należeć do kogoś innego.
# Co sprawdzić przed wysłaniem
- Skopiuj numer, zamiast go przepisywać.
- Porównaj cztery pierwsze i cztery ostatnie znaki.
- Przeczytaj komunikat o nazwie odbiorcy. Banki w strefie euro muszą sprawdzać, czy pasuje do numeru.
- Gdy ktoś przyśle mailem „nowy numer konta”, zadzwoń do niego na znany Ci numer.`,
`IBAN ir konta numurs, kas pierakstīts tā, lai to varētu nolasīt jebkura banka Eiropā. Tas vajadzīgs, lai saņemtu pārskaitījumu no citas valsts.
# No kā tas sastāv
- Divi valsts burti, piemēram, PL, LV vai DE.
- Divi kontrolcipari.
- Bankas un konta numurs attiecīgās valsts formātā.
Garums atkarīgs no valsts. Latvijas IBAN ir 21 zīme, Vācijas 22, bet Polijas 28.
# Kam vajadzīgi kontrolcipari
Tie palīdz pamanīt kļūdas. Ja samainīsi vietām divus ciparus, banka parasti noraidīs numuru, pirms pārskaitījums aizies.
! Kontrolcipari nepasaka, kam pieder konts. Pareizs numurs joprojām var piederēt kādam citam.
# Ko pārbaudīt pirms sūtīšanas
- Kopē numuru, nevis pārraksti.
- Salīdzini pirmās un pēdējās četras zīmes.
- Izlasi paziņojumu par saņēmēja vārdu. Eirozonas bankām jāpārbauda, vai tas atbilst numuram.
- Ja kāds e-pastā atsūta “jaunu konta numuru”, piezvani uz numuru, ko jau zini.`]
},
{
  id: 'g3', to: 'card',
  files: ['pay-in-local-currency.html', 'pl/w-jakiej-walucie-placic.html', 'lv/kura-valuta-maksat.html'],
  title: ['Your own currency or the local one: what to choose at the terminal?', 'Własna waluta czy miejscowa? Co wybrać na terminalu', 'Sava vai vietējā valūta: ko izvēlēties terminālī?'],
  desc: ['Why a terminal abroad asks about the currency and why the local one is usually the cheaper answer.', 'Czemu terminal za granicą pyta o walutę i dlaczego miejscowa zwykle wychodzi taniej.', 'Kāpēc terminālis ārzemēs jautā par valūtu un kāpēc vietējā parasti ir lētāka.'],
  body: [`You pay for dinner in Prague and the terminal asks: koruna or your own currency? Both amounts look harmless, but they are not the same.
# What the question means
If you choose your own currency, the operator of the terminal does the exchange at its own rate. If you choose the local currency, the exchange is done by your card issuer.
! In most cases choose the local currency. The rate offered on the terminal tends to be worse.
# How to compare
In the EU the terminal or cash machine has to show the mark-up over the European Central Bank rate when the exchange is between EU currencies. Look for a percentage on the screen before you confirm.
# In practice
- In a shop, ask for the bill in the local currency.
- At a cash machine, decline the conversion offered. You will still get your cash.
- If the cashier has chosen for you, ask them to cancel and start again.
- Check what your card issuer charges for exchange before you travel.`,
`Płacisz za kolację w Pradze, a terminal pyta: korony czy złotówki? Obie kwoty wyglądają niewinnie, ale nie są równe.
# Co oznacza to pytanie
Gdy wybierzesz swoją walutę, wymianę robi operator terminala po własnym kursie. Gdy wybierzesz miejscową, wymienia wydawca Twojej karty.
! W większości przypadków wybierz walutę miejscową. Kurs proponowany na terminalu bywa gorszy.
# Jak to porównać
W Unii terminal albo bankomat musi pokazać narzut względem kursu Europejskiego Banku Centralnego, gdy wymiana dotyczy walut unijnych. Poszukaj procentu na ekranie, zanim potwierdzisz.
# W praktyce
- W sklepie poproś o rachunek w miejscowej walucie.
- W bankomacie odrzuć proponowane przeliczenie. Gotówkę i tak dostaniesz.
- Jeśli kasjer wybrał za Ciebie, poproś o anulowanie i zacznijcie od nowa.
- Przed wyjazdem sprawdź, ile za wymianę bierze wydawca Twojej karty.`,
`Tu maksā par vakariņām Prāgā, un terminālis jautā: kronas vai tava valūta? Abas summas izskatās nekaitīgas, bet tās nav vienādas.
# Ko nozīmē šis jautājums
Ja izvēlies savu valūtu, maiņu veic termināļa operators pēc sava kursa. Ja izvēlies vietējo, maiņu veic tavas kartes izdevējs.
! Vairumā gadījumu izvēlies vietējo valūtu. Terminālī piedāvātais kurss mēdz būt sliktāks.
# Kā salīdzināt
Eiropas Savienībā terminālim vai bankomātam jāparāda uzcenojums pret Eiropas Centrālās bankas kursu, ja maiņa notiek starp ES valūtām. Pirms apstiprināšanas ekrānā meklē procentus.
# Praksē
- Veikalā palūdz rēķinu vietējā valūtā.
- Bankomātā atsakies no piedāvātās konvertācijas. Skaidru naudu tik un tā saņemsi.
- Ja kasieris izvēlējies tavā vietā, palūdz atcelt un sākt no jauna.
- Pirms ceļojuma pārbaudi, cik par maiņu ņem tavas kartes izdevējs.`]
},
{
  id: 'g4', to: 'travel',
  files: ['cancelled-flight.html', 'pl/odwolany-lot.html', 'lv/atcelts-lidojums.html'],
  title: ['Cancelled flight: what to do first', 'Odwołany lot: co zrobić po kolei', 'Atcelts lidojums: ko darīt vispirms'],
  desc: ['Refund, another flight, meals and compensation: what an airline owes you in the EU.', 'Zwrot, inny lot, posiłki i odszkodowanie: co w Unii należy Ci się od linii.', 'Atmaksa, cits lidojums, ēdināšana un kompensācija: kas tev ES pienākas no aviokompānijas.'],
  body: [`The board says “cancelled” and a queue forms at the desk. Do not give up your ticket before you know what you are choosing.
# Your choice
For flights from the EU, and to the EU with an EU airline, the airline must let you choose:
- a refund of the ticket, or
- another flight to the same place as soon as possible, or on a later date that suits you.
! If you take the refund, the airline usually no longer has to get you to your destination.
# While you wait
The airline should give you meals and drinks, and a hotel with transport if the new flight leaves the next day. If nobody helps, keep the receipts for reasonable costs.
# What about compensation?
It is a separate amount and depends on the distance, the notice you were given and the reason. You will not get it for a storm, for example, or if you were told at least two weeks ahead.
# Step by step
- Photograph the board and keep your boarding pass.
- Ask for the reason in writing.
- Choose: refund or another flight.
- Move or cancel your hotel and car.
- Send the claim to the airline first, then to the national authority.
These are the rules in force today. The EU adopted new ones in 2026 and they are due to apply from 2027, so check the EU’s website before a claim.`,
`Na tablicy widać „odwołany”, a przy okienku rośnie kolejka. Nie oddawaj biletu, zanim nie wiesz, co wybierasz.
# Masz wybór
Przy lotach z Unii oraz do Unii linią unijną przewoźnik musi dać Ci wybór:
- zwrot za bilet albo
- inny lot w to samo miejsce, najszybciej jak się da lub w późniejszym terminie, który Ci pasuje.
! Jeśli weźmiesz zwrot, linia zwykle nie musi już dowieźć Cię do celu.
# Kiedy czekasz
Linia powinna zapewnić posiłki i napoje, a gdy nowy lot jest następnego dnia, także hotel z dojazdem. Jeśli nikt nie pomaga, zachowaj rachunki za rozsądne wydatki.
# A odszkodowanie?
To osobna kwota. Zależy od odległości, wyprzedzenia i powodu. Nie dostaniesz jej na przykład przy burzy albo gdy o odwołaniu wiadomo było co najmniej dwa tygodnie wcześniej.
# Po kolei
- Zrób zdjęcie tablicy i zachowaj kartę pokładową.
- Poproś o podanie powodu na piśmie.
- Wybierz: zwrot albo inny lot.
- Przesuń lub odwołaj hotel i samochód.
- Reklamację wyślij najpierw do linii, a potem do krajowego urzędu.
To przepisy obowiązujące dziś. W 2026 roku Unia przyjęła nowe, które mają zacząć działać w 2027, więc przed reklamacją zajrzyj na stronę Unii.`,
`Uz tablo parādās “atcelts”, un pie letes veidojas rinda. Neatdod biļeti, pirms nezini, ko izvēlies.
# Tava izvēle
Lidojumiem no ES, kā arī uz ES ar ES aviokompāniju, pārvadātājam jāļauj izvēlēties:
- biļetes atmaksu vai
- citu lidojumu uz to pašu vietu, cik drīz iespējams vai vēlākā, tev ērtā datumā.
! Ja izvēlies atmaksu, aviokompānijai parasti vairs nav jānogādā tevi galamērķī.
# Kamēr gaidi
Aviokompānijai jānodrošina ēdināšana un dzērieni, bet, ja jaunais lidojums ir nākamajā dienā, arī viesnīca ar transportu. Ja neviens nepalīdz, saglabā čekus par saprātīgiem izdevumiem.
# Un kompensācija?
Tā ir atsevišķa summa. Tā atkarīga no attāluma, brīdinājuma laika un iemesla. To nesaņemsi, piemēram, vētras dēļ vai ja par atcelšanu paziņoja vismaz divas nedēļas iepriekš.
# Soli pa solim
- Nofotografē tablo un saglabā iekāpšanas karti.
- Palūdz iemeslu rakstiski.
- Izvēlies: atmaksa vai cits lidojums.
- Pārcel vai atcel viesnīcu un auto.
- Prasību vispirms sūti aviokompānijai, tad valsts iestādei.
Šie ir šodien spēkā esošie noteikumi. 2026. gadā ES pieņēma jaunus, kam jāsāk darboties 2027. gadā, tāpēc pirms prasības pārbaudi ES vietni.`]
},
{
  id: 'g5', to: 'acc',
  files: ['how-long-does-a-transfer-take.html', 'pl/ile-idzie-przelew.html', 'lv/cik-ilgi-iet-parskaitijums.html'],
  title: ['How long does a transfer abroad take?', 'Ile idzie przelew za granicę?', 'Cik ilgi iet pārskaitījums uz ārzemēm?'],
  desc: ['Instant, regular and international transfers: how long each takes and what slows them down.', 'Przelew natychmiastowy, zwykły i międzynarodowy: ile trwa każdy i co go spowalnia.', 'Tūlītējs, parasts un starptautisks pārskaitījums: cik ilgst katrs un kas to palēnina.'],
  body: [`From a few seconds to a few days. It depends mostly on the currency and on where the money is going.
# Euro within Europe
- An instant transfer takes up to ten seconds, day and night, at weekends too.
- A regular transfer arrives by the next working day at the latest.
Banks in the euro area must offer instant transfers in euro and may not charge more for them than for regular ones.
# Other currencies and the rest of the world
Such a transfer often goes through intermediary banks. It can take from one to several working days, and each bank on the way may take its own fee.
! Ask how much will arrive, not only how much the transfer costs.
# What slows things down
- A weekend or a public holiday in either country.
- An order placed late in the day.
- A mistake in the name or number.
- A security check, when the bank asks what the payment is for.
# When it is urgent
Send in euro if you can, choose an instant transfer and send a small amount first if it is a new recipient.`,
`Od kilku sekund do kilku dni. Najwięcej zależy od waluty i od tego, dokąd idą pieniądze.
# Euro w Europie
- Przelew natychmiastowy trwa do dziesięciu sekund, w dzień i w nocy, także w weekend.
- Zwykły przelew dochodzi najpóźniej następnego dnia roboczego.
Banki w strefie euro muszą oferować natychmiastowe przelewy w euro i nie mogą brać za nie więcej niż za zwykłe.
# Inne waluty i reszta świata
Taki przelew często idzie przez banki pośredniczące. Może to trwać od jednego do kilku dni roboczych, a każdy bank po drodze może pobrać swoją opłatę.
! Zapytaj, ile dojdzie, a nie tylko ile kosztuje przelew.
# Co spowalnia przelew
- Weekend albo święto w jednym z krajów.
- Zlecenie złożone późno w ciągu dnia.
- Pomyłka w nazwie lub numerze.
- Kontrola bezpieczeństwa, gdy bank pyta, za co jest płatność.
# Gdy się spieszy
Wyślij w euro, jeśli możesz, i wybierz przelew natychmiastowy. Do nowego odbiorcy wyślij najpierw małą kwotę.`,
`No dažām sekundēm līdz dažām dienām. Visvairāk tas atkarīgs no valūtas un no tā, kurp nauda dodas.
# Eiro Eiropā
- Zibmaksājums ilgst līdz desmit sekundēm, dienu un nakti, arī brīvdienās.
- Parasts pārskaitījums pienāk vēlākais nākamajā darba dienā.
Eirozonas bankām jāpiedāvā zibmaksājumi eiro, un tās nedrīkst par tiem prasīt vairāk nekā par parastajiem.
# Citas valūtas un pārējā pasaule
Šāds pārskaitījums bieži iet caur starpniekbankām. Tas var ilgt no vienas līdz vairākām darba dienām, un katra banka pa ceļam var paņemt savu maksu.
! Pajautā, cik pienāks, nevis tikai cik maksā pārskaitījums.
# Kas palēnina
- Brīvdienas vai svētki vienā no valstīm.
- Vēlu dienā iesniegts rīkojums.
- Kļūda vārdā vai numurā.
- Drošības pārbaude, kad banka jautā, par ko ir maksājums.
# Kad jāsteidzas
Sūti eiro, ja vari, un izvēlies zibmaksājumu. Jaunam saņēmējam vispirms nosūti nelielu summu.`]
},
{
  id: 'g6', to: 'safe',
  files: ['fake-payment-page.html', 'pl/falszywa-strona-platnosci.html', 'lv/viltota-maksajumu-lapa.html'],
  title: ['How to spot a fake payment page', 'Jak rozpoznać fałszywą stronę płatności', 'Kā atpazīt viltotu maksājumu lapu'],
  desc: ['Five signs that a payment page is fake, and what to do if you have already typed in your card.', 'Pięć znaków, że strona płatności jest fałszywa, i co zrobić, gdy dane karty są już wpisane.', 'Piecas pazīmes, ka maksājumu lapa ir viltota, un ko darīt, ja kartes dati jau ievadīti.'],
  body: [`“Your parcel is waiting, pay €1.” The page looks like your courier’s, but the card details go to someone else. The small amount is there to make you hurry.
# Five warning signs
- The address has an extra word, a typo or a strange ending.
- The link came in a text message you were not expecting.
- There is a countdown or a threat.
- The page asks for your PIN or your bank password.
- Someone wants you to pay in order to receive money.
! To receive money you give an account number. You never need to type in your card’s security code.
# The safe habit
Do not open the link. Type the company’s address yourself or open its app and check there whether anything is waiting to be paid.
# If you have already entered your details
- Block the card in the app or by phone.
- Call the bank on the number printed on the card.
- Change your password if you typed it in.
- Keep the message and report it to the police.
- Watch your account for a few weeks.
Time matters, so start with the card.`,
`„Paczka czeka, dopłać 1 €”. Strona wygląda jak u kuriera, ale dane karty trafiają do kogoś innego. Mała kwota ma sprawić, że się pospieszysz.
# Pięć znaków ostrzegawczych
- W adresie jest dodatkowe słowo, literówka albo dziwna końcówka.
- Link przyszedł w SMS-ie, którego nikt nie zapowiadał.
- Strona odlicza czas albo czymś grozi.
- Prosi o PIN do karty lub hasło do banku.
- Ktoś chce, żeby zapłacić, zanim dostaniesz pieniądze.
! Żeby dostać pieniądze, podajesz numer konta. Nigdy nie trzeba wpisywać kodu zabezpieczającego z karty.
# Bezpieczny nawyk
Nie otwieraj linku. Wpisz adres firmy ręcznie albo otwórz jej aplikację i tam sprawdź, czy coś czeka na zapłatę.
# Gdy dane są już wpisane
- Zablokuj kartę w aplikacji lub telefonicznie.
- Zadzwoń do banku pod numer z karty.
- Zmień hasło, jeśli też zostało podane.
- Zachowaj wiadomość i zgłoś sprawę policji.
- Przez kilka tygodni sprawdzaj historię konta.
Liczy się czas, więc zacznij od karty.`,
`“Sūtījums gaida, piemaksā 1 €.” Lapa izskatās kā kurjeram, bet kartes dati nonāk pie kāda cita. Mazā summa ir domāta, lai tu steigtos.
# Piecas brīdinājuma pazīmes
- Adresē ir lieks vārds, drukas kļūda vai dīvaina galotne.
- Saite pienāca īsziņā, kuru negaidīji.
- Lapa skaita laiku vai ar kaut ko draud.
- Tā prasa kartes PIN vai bankas paroli.
- Kāds grib, lai tu maksā, pirms saņem naudu.
! Lai saņemtu naudu, tu iedod konta numuru. Kartes drošības kods nekad nav jāievada.
# Drošs ieradums
Never saiti vaļā. Uzņēmuma adresi ieraksti ar roku vai atver tā lietotni un tur pārbaudi, vai kaut kas jāapmaksā.
# Ja dati jau ievadīti
- Bloķē karti lietotnē vai pa tālruni.
- Zvani bankai uz numuru, kas norādīts uz kartes.
- Nomaini paroli, ja ievadīji arī to.
- Saglabā ziņu un ziņo policijai.
- Dažas nedēļas seko līdzi konta vēsturei.
Laiks ir svarīgs, tāpēc sāc ar karti.`]
}
];
