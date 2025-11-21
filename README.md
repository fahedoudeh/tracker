# Budget Tracker - Jouw Financiële Overzicht

Een complete financiële management applicatie gebouwd met React voor het bijhouden van je inkomen, uitgaven, budgets en spaardoelen.

## ✨ Functies

- **Dashboard**: Overzicht van je financiële situatie met real-time statistieken
- **Transacties**: Beheer je inkomsten en uitgaven
  - Terugkerende transacties
  - Categorisatie
  - Zoek- en filterfunctionaliteit
- **Budget Beheer**: Stel limieten in per categorie met waarschuwingen
- **Analyses**: Geavanceerde grafieken en inzichten
  - Maandelijkse trends
  - Uitgaven per categorie
  - Inkomensbreakdown
- **Spaardoelen**: Track je spaardoelen en voortgang
- **Instellingen**: Pas categorieën aan en beheer je data
- **Data Export/Import**: Maak back-ups van je gegevens (JSON formaat)

## 📋 Vooraf Ingestelde Categorieën

### Inkomen:
- Salaris
- Toeslagen

### Uitgaven:
- Huur
- Energie
- Water
- Internet
- Telefoon
- ZLM
- Studieschuld
- Toeslagenschuld
- Boodschappen
- Transport
- Verzekeringen
- Overig

## 🚀 Installatie

### Vereisten
- Node.js (versie 16 of hoger)
- npm of yarn

### Stappen

1. **Pak het archief uit**
   ```bash
   unzip budget-tracker.zip
   cd budget-tracker
   ```

2. **Installeer dependencies**
   ```bash
   npm install
   ```

3. **Start de development server**
   ```bash
   npm run dev
   ```

4. **Open in je browser**
   - De app opent automatisch op `http://localhost:3000`
   - Of ga handmatig naar deze URL

## 📦 Build voor Productie

Om een productie-klare versie te maken:

```bash
npm run build
```

De gebouwde bestanden komen in de `dist` folder.

## 💾 Data Opslag

- **Lokaal**: Alle data wordt opgeslagen in je browser's LocalStorage
- **Back-up**: Gebruik de export functie om een JSON back-up te maken
- **Import**: Importeer je back-up om data te herstellen

## 🎨 Design

- Kleurrijk en speels design
- Volledig responsive (desktop en mobiel)
- Soepele animaties en transities
- Gebruiksvriendelijke interface

## 📱 Features per Sectie

### Dashboard
- Maandelijkse samenvatting
- Inkomen vs Uitgaven
- Spaarpercentage
- Budget waarschuwingen
- Recente transacties
- Top 5 uitgaven

### Transacties
- Nieuwe transactie toevoegen
- Bewerk/verwijder transacties
- Filter op type en categorie
- Zoekfunctionaliteit
- Terugkerende transacties beheren
- Start/stop datum voor terugkerende transacties

### Budget
- Budget limieten instellen per categorie
- Voortgangsbalk per categorie
- Waarschuwingen bij 90% budget bereikt
- Overzicht van resterende budget

### Analyses
- Lijngrafieken voor trends over tijd
- Taartdiagrammen voor uitgavenverdeling
- Staafdiagrammen voor inkomensbreakdown
- Selecteer tijdsperiode (3, 6, 12, 24 maanden)
- Belangrijke inzichten (spaarpercentage, gemiddelden, wijzigingen)

### Doelen
- Spaardoelen aanmaken
- Voortgang bijhouden
- Deadline tracking
- Categorieën (Sparen, Noodfonds, Vakantie, etc.)
- Bedrag toevoegen aan doel

### Instellingen
- Aangepaste categorieën toevoegen/verwijderen
- Data beheer (alles wissen)
- App informatie

## 🔒 Privacy & Veiligheid

- Alle data blijft lokaal op jouw apparaat
- Geen externe servers of databases
- Volledige controle over je financiële gegevens
- Regelmatige back-ups worden aanbevolen

## 🛠️ Technische Details

### Gebouwd met:
- React 18
- Recharts (voor grafieken)
- Lucide React (voor iconen)
- date-fns (voor datum manipulatie)
- Vite (build tool)

### Browser Compatibiliteit:
- Chrome (aanbevolen)
- Firefox
- Safari
- Edge

## 📝 Tips voor Gebruik

1. **Begin met categorieën**: Pas de categorieën aan naar jouw situatie
2. **Stel budgets in**: Begin met realistische budgetlimieten
3. **Voeg transacties toe**: Voer regelmatig je transacties in
4. **Gebruik terugkerende transacties**: Voor vaste lasten zoals huur
5. **Maak back-ups**: Export je data regelmatig
6. **Check analyses**: Bekijk maandelijks je uitgavenpatronen
7. **Stel doelen in**: Motiveer jezelf met spaardoelen

## 🆘 Problemen Oplossen

### Data kwijt?
- Importeer je laatste back-up via Instellingen
- Check of LocalStorage is ingeschakeld in je browser

### App laadt niet?
- Ververs de pagina (Ctrl/Cmd + R)
- Clear je browser cache
- Check console voor errors (F12)

### Grafieken tonen niet?
- Voeg eerst transacties toe
- Selecteer een andere tijdsperiode

## 🌟 Toekomstige Verbeteringen

Mogelijke uitbreidingen:
- [ ] Supabase integratie voor cloud sync
- [ ] Exporteren naar Excel/CSV
- [ ] PWA support voor mobiele app
- [ ] Herinneringen voor rekeningen
- [ ] Meerdere valuta's
- [ ] Budget templates (50/30/20 regel)

## 📄 Licentie

Dit project is gemaakt voor persoonlijk gebruik. Voel je vrij om het aan te passen naar jouw behoeften.

## 👤 Contact

Voor vragen of suggesties, neem contact op via de feedback functie in de app.

---

**Veel succes met je financiële planning! 💰📊**
