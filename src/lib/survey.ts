// Single source of truth for the survey questions: rendered by Survey.astro and validated by /api/survey.
export type SurveyQuestion = {
  name: 'bron' | 'grootte' | 'eerst';
  /** Column name in the Baserow survey table. */
  field: string;
  legend: string;
  type: 'checkbox' | 'radio';
  options: readonly string[];
};

export const surveyQuestions: readonly SurveyQuestion[] = [
  {
    name: 'bron',
    field: 'Waar zit informatie',
    legend: 'Waar zit jullie informatie vandaag?',
    type: 'checkbox',
    options: ['In mappen en kasten', 'In iemands hoofd', 'In mails', 'In Excel', 'Verspreid over apps'],
  },
  {
    name: 'grootte',
    field: 'Teamgrootte',
    legend: 'Met hoeveel zijn jullie?',
    type: 'radio',
    options: ['Alleen ik', '2 tot 10', '11 tot 50', 'Meer dan 50'],
  },
  {
    name: 'eerst',
    field: 'Eerst digitaal',
    legend: 'Wat wil je als eerste digitaal?',
    type: 'radio',
    options: ['Offertes en facturen', 'Werkbonnen', 'Klantgegevens', 'Werkwijze en afspraken', 'Iets anders'],
  },
];
