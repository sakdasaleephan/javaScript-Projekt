# Gröna Butiken – examensprojekt

En responsiv webbshop byggd med HTML, CSS och JavaScript. Produkterna hämtas från DummyJSON API.

## Kom igång

1. Packa upp projektmappen.
2. Öppna mappen i Visual Studio Code.
3. Starta `index.html` med exempelvis tillägget Live Server.
4. Kontrollera att internetanslutning finns eftersom produkterna hämtas från ett externt API.

API: https://dummyjson.com/products?limit=0

## Filer

- `index.html` – sidans semantiska struktur och innehåll.
- `style.css` – utseende och responsiv Mobile First-layout.
- `script.js` – API-anrop, state, filtrering, sortering, varukorg och DOM-rendering.

## Funktioner

- Hämtar produktdata med `fetch()` och konverterar svaret med `response.json()`.
- Visar bild, titel, kategori och pris för varje produkt.
- Skapar kategorifiltret dynamiskt utifrån API-data.
- Filtrerar på kategori och kan återställa till alla produkter.
- Sorterar på pris och titel i båda riktningarna.
- Låter användaren lägga till, öka, minska och ta bort produkter i varukorgen.
- Beräknar totalsumman och antal varor i realtid.
- Visar beställningsbekräftelse och tömmer varukorgen.
- Hanterar laddning, tomma resultat, tom varukorg och API-fel.

## Motiverade tekniska val

### Fetch, async/await och JSON
`fetch()` används för att hämta produktdata från API:et. `async/await` gör det lättare att läsa den asynkrona koden i rätt ordning. `response.ok` kontrolleras innan svaret omvandlas med `response.json()`. `try/catch/finally` hanterar fel och ser till att laddningsmeddelandet avslutas även om anropet misslyckas.

### State och separation av ansvar
Objektet `state` innehåller produktlistan, valda filter och varukorgen. API-anrop, bearbetning av produktdata, rendering och händelsehantering ligger i separata funktioner. Det gör koden lättare att förstå, testa och vidareutveckla.

### Array-metoder
- `map()` används för att ta fram kategorier från produkterna.
- `filter()` används för kategorifiltrering och för att skapa en ny varukorgslista när en vara tas bort.
- `find()` används för att hitta en viss produkt i produktlistan eller varukorgen.
- `reduce()` används för att räkna ihop antal varor och totalsumma.
- `sort()` används för sortering. Eftersom `sort()` ändrar arrayen sorteras en kopia (`[...visibleProducts]`) så att originalarrayen från API:t inte muteras.

### Mobile First
Grund-CSS:en är skriven för små skärmar. Media queries med `min-width` lägger till en sidopanel och fler produktkolumner när skärmen blir större.

## Avgränsning
Detta är ett skolprojekt. Beställningsknappen visar en lokal bekräftelse; ingen riktig betalning eller order skickas till en butik.
