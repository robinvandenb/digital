// Page copy shared by the components, the structured data (JSON-LD) and /llms.txt,
// so search engines and AI assistants see exactly what visitors see.

export const site = {
  name: 'Lade',
  url: 'https://lade.be',
  locale: 'nl-BE',
  ogLocale: 'nl_BE',
  city: 'Gent',
  country: 'BE',
  region: 'Vlaanderen',
  linkedin: 'https://www.linkedin.com/in/robinvandenb',
  tagline: 'Eindelijk alles digitaal, zonder er een project van te maken',
  summary:
    'Lade zet de mappen, losse notities en afspraken van je KMO geordend op één plek, zonder dat je nieuwe software moet leren. Jij geeft door wat je hebt, wij doen de rest.',
  pilot: 'Pilot voor Vlaamse KMO’s, start begin 2027',
} as const;

export const problems = [
  {
    title: 'De map die niemand durft weg te gooien',
    text: 'Offertes, bonnen en contracten van jaren, ergens in een kast of in een doos op zolder.',
  },
  {
    title: 'Die ene collega die alles weet',
    text: 'Prijzen, afspraken en uitzonderingen zitten in één hoofd, en dat hoofd is soms met verlof.',
  },
  {
    title: 'Overtypen op zondagavond',
    text: 'Wat wel digitaal moet, tik je zelf over wanneer de rest van het werk gedaan is.',
  },
];

export const capabilities = [
  { title: 'Offertes en facturen', text: 'Oud en nieuw' },
  { title: 'Werk- en leveringsbonnen', text: 'Ook de handgeschreven' },
  { title: 'Prijslijsten', text: 'Met je eigen uitzonderingen' },
  { title: 'Klantafspraken', text: 'Wie wat beloofd kreeg' },
  { title: 'Werkwijze', text: 'Hoe jullie het echt doen' },
  { title: 'Contracten', text: 'Met de vervaldata erbij' },
  { title: 'Notities en schetsen', text: 'Van blocnote tot bierkaartje' },
  { title: 'Kennis van collega’s', text: 'Voor ze met pensioen gaan' },
];

export const steps = [
  {
    title: 'Jij geeft het door',
    text: 'Op de manier die jou het minst tijd kost. Je hoeft er geen nieuwe software voor te leren.',
  },
  {
    title: 'Wij ordenen het',
    text: 'Alles krijgt een vaste plek, dubbels gaan eruit en waar iets ontbreekt, vragen we het na.',
  },
  {
    title: 'Jij vindt alles terug',
    text: 'Op één plek, doorzoekbaar, en bruikbaar in de tools waar je al mee werkt, ook je AI-assistent.',
  },
];

export const faqs = [
  {
    question: 'Wanneer kan ik starten?',
    answer: 'We starten begin 2027 met een kleine groep bedrijven. Wie ingeschreven is, hoort het als eerste.',
  },
  {
    question: 'Wat kost het?',
    answer: 'Voor de bedrijven in de pilot is het gratis. Daarna komt er een eenvoudig maandbedrag, zonder verrassingen.',
  },
  {
    question: 'Waar staat mijn data?',
    answer: 'In Europa. Jij beslist wie eraan mag, en je kan alles op elk moment meenemen of laten verwijderen.',
  },
  {
    question: 'Moet ik technisch zijn?',
    answer: 'Nee. Als je een bericht kan sturen, kan je hiermee werken.',
  },
];
