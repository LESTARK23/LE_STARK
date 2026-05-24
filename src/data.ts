import { Exercise, PdfDocument } from './types';

// Real lightweight 1-page PDF in Base64 that displays text properly
export const SAMPLE_PDF_BASE64 = "data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iagogIDw8IC9UeXBlIC9DYXRhbG9nCiAgICAgL1BhZ2VzIDIgMCBSCiAgPj4KZW5kb2JqCjIgMCBvYmoKICA8PCAvVHlwZSAvUGFnZXMKICAgICAvS2lkcyBbMyAwIFJdCiAgICAgL0NvdW50IDEKICA+PgplbmRvYmoKMyAwIG9iagogIDw8IC9UeXBlIC9QYWdlCiAgICAgL1BhcmVudCAyIDAgUgogICAgIC9NZWRpYUJveCBbMCAwIDU5NSA4NDJdCiAgICAgL1Jlc291cmNlcyA0IDAgUgogICAgIC9Db250ZW50cyA1IDAgUgogID4+CmVuZG9iago0IDAgb2JqCiAgPDwgL0ZvbnQgPDwgL0YxIDYgMCBSID4+ID4+CmVuZG9iago1IDAgb2JqCiAgPDwgL0xlbmd0aCA4MCA+PgpzdHJlYW0KQlQKICAvRjEgMjQgVGYKICA3MCA3MDAgVGQKICAoRWR1a01hc3RlciAtIENvdXJzIGRlIFRlcm1pbmFsZSkgVGoKICAwIC00MCBUZgogIChGZWxpY2l0YXRpb25zICEgQ2UgY291cnMgZXN0IGNoYXJnZSBhdmVjIHN1Y2NlcyEpIFRqCkVUCmVuZHN0cmVhbQplbmRvYmoKNiAwIG9iagogIDw8IC9UeXBlIC9Gb250CiAgICAgL1N1YnR5cGUgL1R5cGUxCiAgICAgL0Jhc2VGb250IC9IZWx2ZXRpY2EKICA+PgplbmRvYmoKeHJlZgowIDcKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTYgMDAwMDAgbiAKMDAwMDAwMDExNSAwMDAwMCBuIAowMDAwMDAwMjI0IDAwMDAwIG4gCjAwMDAwMDAyNjcgMDAwMDAgbiAKMDAwMDAwMDM5NyAwMDAwMCBuIAp0cmFpbGVyCiAgPDwgL1NpemUgNwogICAgIC9Sb290IDEgMCBSCiAgPj4Kc3RhcnR4cmVmCjQ4NgolJUVPRg==";

export const DEFAULT_PDFS: PdfDocument[] = [
  {
    id: 'maths_01',
    subject: 'Mathématiques',
    title: 'Limites et Continuité',
    pdfStream: SAMPLE_PDF_BASE64
  },
  {
    id: 'maths_02',
    subject: 'Mathématiques',
    title: 'Calcul Matriciel et Dérivées',
    pdfStream: SAMPLE_PDF_BASE64
  },
  {
    id: 'svt_01',
    subject: 'SVT',
    title: 'La réplication et l\'expression du message génétique (ADN)',
    pdfStream: SAMPLE_PDF_BASE64
  },
  {
    id: 'svt_02',
    subject: 'SVT',
    title: 'La tectonique des plaques et la géologie',
    pdfStream: SAMPLE_PDF_BASE64
  },
  {
    id: 'pct_01',
    subject: 'PCT',
    title: 'Cinématique et Lois de Newton en Mécanique',
    pdfStream: SAMPLE_PDF_BASE64
  },
  {
    id: 'pct_02',
    subject: 'PCT',
    title: 'Réactions Acido-Basiques et pH-métrie',
    pdfStream: SAMPLE_PDF_BASE64
  },
  {
    id: 'hist_01',
    subject: 'Histoire-Géo',
    title: 'La Guerre Froide (1947 - 1991)',
    pdfStream: SAMPLE_PDF_BASE64
  },
  {
    id: 'hist_02',
    subject: 'Histoire-Géo',
    title: 'La décolonisation et l\'émergence du Tiers-Monde',
    pdfStream: SAMPLE_PDF_BASE64
  },
  {
    id: 'eco_01',
    subject: 'Économie',
    title: 'Macroéconomie : Croissance et Cycles de Développement',
    pdfStream: SAMPLE_PDF_BASE64
  },
  {
    id: 'eco_02',
    subject: 'Économie',
    title: 'Chômage, Inflation et Politiques Économiques Budgétaires',
    pdfStream: SAMPLE_PDF_BASE64
  }
];

export const ALL_EXERCISES: Exercise[] = [
  // Mathématiques
  {
    id: 'ex_math_1',
    subject: 'Mathématiques',
    question: 'Quelle est la dérivée de la fonction f(x) = ln(3x) pour x > 0 ?',
    options: ['f\'(x) = 1/x', 'f\'(x) = 3/x', 'f\'(x) = 1/(3x)', 'f\'(x) = ln(3)/x'],
    correctAnswerIdx: 0,
    explanation: 'Par dérivation de fonction composée, la dérivée de f(x) = ln(u(x)) est u\'(x)/u(x). Ici u(x)=3x, donc u\'(x)=3. La dérivée est 3/(3x) = 1/x.'
  },
  {
    id: 'ex_math_2',
    subject: 'Mathématiques',
    question: 'Quelle est la valeur limite de (e^x - 1)/x quand x tend vers 0 ?',
    options: ['0', '1', 'Infini', 'Indéterminé'],
    correctAnswerIdx: 1,
    explanation: 'Il s\'agit du taux de variation de la fonction exponentielle au point 0. f\'(0) = e^0 = 1.'
  },
  // SVT
  {
    id: 'ex_svt_1',
    subject: 'SVT',
    question: 'Quel constituant nucléique s\'apparie de façon complémentaire à l\'Adénine (A) lors de la transcription de l\'ADN en ARN ?',
    options: ['La Thymine (T)', 'L\'Uracile (U)', 'La Cytosine (C)', 'La Guanine (G)'],
    correctAnswerIdx: 1,
    explanation: 'Lors de la transcription en ARN, l\'Adénine de l\'ADN s\'apparie avec l\'Uracile (U), tandis que la Thymine s\'apparie avec l\'Adénine.'
  },
  {
    id: 'ex_svt_2',
    subject: 'SVT',
    question: 'Par quel mécanisme biologique les cellules diploïdes se divisent-elles pour produire des gamètes haploïdes ?',
    options: ['La mitose', 'La méiose', 'La réplication semi-conservative', 'La phagocytose'],
    correctAnswerIdx: 1,
    explanation: 'La méiose est la double division cellulaire permettant d\'obtenir quatre cellules filles haploïdes à partir d\'une cellule mère diploïde.'
  },
  // PCT
  {
    id: 'ex_pct_1',
    subject: 'PCT',
    question: 'Quelle est la formule correcte traduisant la deuxième loi de Newton (Principe fondamental de la dynamique) ?',
    options: ['F = m * a', 'E = m * c^2', 'P = m * g', 'W = F * d'],
    correctAnswerIdx: 0,
    explanation: 'La relation fondamentale de la dynamique (PFD) ou deuxième loi de Newton indique que la somme des forces extérieures est égale au produit de la masse par le vecteur accélération: F = m*a.'
  },
  {
    id: 'ex_pct_2',
    subject: 'PCT',
    question: 'Quel est le pH d\'une solution aqueuse neutre à une température standard de 25 °C ?',
    options: ['pH = 0', 'pH = 14', 'pH = 7', 'pH = 1'],
    correctAnswerIdx: 2,
    explanation: 'À 25 °C, une solution est dite neutre lorsque son pH est égal à 7. En dessous elle est acide, au-dessus elle est basique.'
  },
  // Histoire-Géo
  {
    id: 'ex_hist_1',
    subject: 'Histoire-Géo',
    question: 'En quelle année le mur de Berlin a-t-il été construit ?',
    options: ['1944', '1949', '1961', '1989'],
    correctAnswerIdx: 2,
    explanation: 'La construction du Mur de Berlin (le "mur de la honte") a débuté dans la nuit du 12 au 13 août 1961.'
  },
  {
    id: 'ex_hist_2',
    subject: 'Histoire-Géo',
    question: 'Quel évènement géopolitique de 1962 a failli provoquer un conflit nucléaire direct entre les USA et l\'URSS ?',
    options: ['Le blocus de Berlin', 'La guerre du Viêt Nam', 'La crise des missiles de Cuba', 'La guerre de Corée'],
    correctAnswerIdx: 2,
    explanation: 'La crise des missiles de Cuba en octobre 1962 a opposé les États-Unis et l\'Union soviétique au sujet de bases de missiles soviétiques à Cuba.'
  },
  // Économie
  {
    id: 'ex_eco_1',
    subject: 'Économie',
    question: 'Qu\'est-ce que l\'inflation représente communément en économie ?',
    options: [
      'La hausse durable et générale du niveau des prix',
      'La baisse des taux d\'intérêt directeurs',
      'L\'augmentation globale du taux de chômage',
      'La croissance soutenue du PIB réel'
    ],
    correctAnswerIdx: 0,
    explanation: 'L\'inflation est la perte de pouvoir d\'achat de la monnaie qui se traduit par une hausse globale, durable et auto-entretenue du niveau général des prix.'
  },
  {
    id: 'ex_eco_2',
    subject: 'Économie',
    question: 'Selon la théorie économique, quelle politique budgétaire convient pour lutter contre une récession intense ?',
    options: [
      'Une politique de rigueur avec hausse des impôts',
      'Une politique de relance par l\'augmentation des dépenses publiques',
      'Une augmentation immédiate des taux directeurs',
      'Le maintien strict de l\'équilibre budgétaire à tout prix'
    ],
    correctAnswerIdx: 1,
    explanation: 'Dans le cadre d\'une relance keynésienne, l\'État stimule la demande globale en augmentant ses dépenses publiques ou en réduisant les taxes pour relancer l\'économie en récession.'
  }
];

export const MOCK_BOT_RESPONSES: { keywords: string[], reply: string }[] = [
  {
    keywords: ['économie', 'economie', 'inflation', 'pib', 'chômage', 'bourse', 'budget'],
    reply: "En Économie, rappelez-vous que l'inflation désigne la hausse générale et continue des prix. Pour stabiliser l'économie ou stimuler l'activité lors de récessions, l'État met en place des politiques de relance budgétaire (dépenses publiques, fiscalité) et des politiques monétaires."
  },
  {
    keywords: ['svt', 'adn', 'méiose', 'biologie', 'cellules', 'génétique'],
    reply: "En SVT (Sciences de la Vie et de la Terre), souviens-toi que la réplication de l'ADN est semi-conservative. La méiose produit des gamètes haploïdes à 23 chromosomes à partir de cellules germinales diploïdes."
  },
  {
    keywords: ['maths', 'mathématiques', 'dérive', 'limite', 'ln', 'exponentielle'],
    reply: "En Mathématiques, la dérivée de ln(u) est u'/u. Par exemple, la dérivée de ln(3x) est bien 3/(3x) = 1/x pour tout réel strictement positif. N'oublie pas l'étude des limites pour lever les indéterminations !"
  },
  {
    keywords: ['histoire', 'géo', 'cubaine', 'cuba', 'berlin', 'guerre froide', 'mur', 'décolonisation'],
    reply: "En Histoire-Géo, rappelle-toi que la Guerre Froide prend racine dès 1947. La crise majeure des missiles de Cuba (1962) a frôlé la guerre nucléaire, tandis que le Mur de Berlin a été détruit en novembre 1989."
  },
  {
    keywords: ['pct', 'physique', 'chimie', 'newton', 'ph', 'acide', 'solution', 'force'],
    reply: "En PCT (Physique-Chimie-Technologie), la deuxième loi de Newton s'exprime par F = m * a. Concernant le pH, une solution neutre possède un pH de 7 à 25°C. Les acides libèrent des protons H+ tandis que les bases en captent."
  }
];
