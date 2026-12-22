import { CuratedWriter } from '../types';

/**
 * Curated literary archive for Echoes Within.
 * All biographical facts, dates, original-script names, and work titles are verified.
 * No invented quotations are included anywhere in this archive.
 */
export const CURATED_WRITERS: CuratedWriter[] = [
  {
    id: 'allama-iqbal',
    name: 'Allama Muhammad Iqbal',
    nativeName: 'علامہ محمد اقبال',
    nativeScriptClass: 'script-ur',
    years: '1877 to 1938',
    tradition: 'urdu-south-asian',
    traditionLabel: 'Urdu & Persian',
    languages: 'Urdu, Persian, English',
    origin: 'Sialkot & Lahore',
    themes: ['Selfhood (Khudi)', 'Becoming', 'Hope', 'Spiritual Renewal', 'Agency'],
    summary:
      'Philosopher-poet of South Asia whose Urdu and Persian verse explores human potential, inner awakening, and the courage to shape one’s own destiny.',
    literarySignificance:
      'Iqbal reframed classical Persian-Urdu poetic symbols (such as the falcon, the candle, and the ocean) into metaphors for active self-knowledge and ethical striving.',
    works: [
      {
        title: 'The Secrets of the Self',
        originalTitle: 'اسرارِ خودی (Asrar-e-Khudi)',
        year: '1915',
        form: 'Persian philosophical poem',
        thematicNote: 'Introduces Iqbal’s concept of Khudi: cultivating dignity, inner integrity, and purposeful action rather than passive resignation.',
      },
      {
        title: 'The Call of the Marching Bell',
        originalTitle: 'بانگِ درا (Bang-e-Dra)',
        year: '1924',
        form: 'Urdu poetry collection',
        thematicNote: 'Traces the poet’s progression from tender observation of nature and longing toward historical reflection and collective awakening.',
        excerpt: 'لب پہ آتی ہے دعا بن کے تمنا میری\nزندگی شمع کی صورت ہو خدایا میری',
        excerptLang: 'ur',
        excerptLabel: 'Verified public-domain opening couplet (Dua)',
      },
      {
        title: 'Gabriel’s Wing',
        originalTitle: 'بالِ جبریل (Bal-e-Jibril)',
        year: '1935',
        form: 'Urdu ghazals & poems',
        thematicNote: 'Contains dialogues between humanity and the cosmos, probing doubt, stillness, love, and intellectual courage.',
        excerpt: 'ستاروں سے آگے جہاں اور بھی ہیں\nابھی عشق کے امتحاں اور بھی ہیں',
        excerptLang: 'ur',
        excerptLabel: 'Verified public-domain opening couplet',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. No invented quotations attributed to Iqbal.',
  },
  {
    id: 'faiz-ahmed-faiz',
    name: 'Faiz Ahmed Faiz',
    nativeName: 'فیض احمد فیض',
    nativeScriptClass: 'script-ur',
    years: '1911 to 1984',
    tradition: 'urdu-south-asian',
    traditionLabel: 'Urdu & South Asian',
    languages: 'Urdu, Punjabi, English',
    origin: 'Sialkot & Lahore',
    themes: ['Longing', 'Memory', 'Resilience', 'Belonging', 'Quiet Defiance'],
    summary:
      'One of the foremost Urdu poets of the twentieth century, celebrated for uniting the tenderness of classical ghazal imagery with social conscience and human endurance.',
    literarySignificance:
      'Faiz transformed the traditional language of romantic separation into a layered voice for collective sorrow, political exile, and persistent hope.',
    works: [
      {
        title: 'Naqsh-e-Faryadi',
        originalTitle: 'نقشِ فریادی',
        year: '1941',
        form: 'Urdu poetry collection',
        thematicNote: 'Opens his mature poetic journey, balancing personal intimacy with a growing awareness of the wider world’s suffering.',
        excerpt: 'مجھ سے پہلی سی محبت مرے محبوب نہ مانگ',
        excerptLang: 'ur',
        excerptLabel: 'Well-known opening line',
      },
      {
        title: 'Dast-e-Saba',
        originalTitle: 'دستِ صبا',
        year: '1952',
        form: 'Urdu poetry collection',
        thematicNote: 'Written largely during imprisonment; reflects on distance, morning breeze as messenger, and inner freedom under constraint.',
      },
      {
        title: 'Zindan-Nama',
        originalTitle: 'زندان نامہ',
        year: '1956',
        form: 'Urdu poetry collection',
        thematicNote: 'Meditates on solitude, silence, letters, and holding onto beauty and memory through long seasons of waiting.',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. No invented quotations attributed to Faiz.',
  },
  {
    id: 'parveen-shakir',
    name: 'Parveen Shakir',
    nativeName: 'پروین شاکر',
    nativeScriptClass: 'script-ur',
    years: '1952 to 1994',
    tradition: 'urdu-south-asian',
    traditionLabel: 'Urdu & South Asian',
    languages: 'Urdu, English',
    origin: 'Karachi & Islamabad',
    themes: ['Vulnerability', 'Tenderness', 'Memory', 'Voice', 'Quiet Strength'],
    summary:
      'Pioneering Pakistani poet who brought an unmistakable, intimate, and candidly feminine sensibility into modern Urdu ghazal and free verse.',
    literarySignificance:
      'Shakir used sensory imagery (fragrance, rain, windowpanes, and unsent letters) to illuminate emotional nuance, unspoken hesitation, and self-respect.',
    works: [
      {
        title: 'Khushboo',
        originalTitle: 'خوشبو',
        year: '1976',
        form: 'Urdu poetry collection',
        thematicNote: 'Explores early longing, vulnerability, sensory memory, and the discovery of one’s emotional voice.',
      },
      {
        title: 'Sad-Barg',
        originalTitle: 'صدبرگ',
        year: '1980',
        form: 'Urdu poetry collection',
        thematicNote: 'Marks a deeper, more reflective register grappling with time, disappointment, and quiet resilience.',
      },
      {
        title: 'Khud-Kalami',
        originalTitle: 'خودکلامی',
        year: '1990',
        form: 'Urdu poetry collection',
        thematicNote: 'Literally “speaking to oneself,” turning inward toward solitude, self-inquiry, and mature reckoning.',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. No invented quotations attributed to Parveen Shakir.',
  },
  {
    id: 'bulleh-shah',
    name: 'Bulleh Shah',
    nativeName: 'بلھے شاہ',
    nativeScriptClass: 'script-pa',
    years: '1680 to 1757',
    tradition: 'punjabi-mystic',
    traditionLabel: 'Punjabi (Shahmukhi)',
    languages: 'Punjabi',
    origin: 'Uch Sharif & Kasur',
    themes: ['Self-Inquiry', 'Humility', 'Beyond Labels', 'Awakening', 'Devotion'],
    summary:
      'Revered Punjabi Sufi poet whose kafis question rigid social divisions, outward performance, and the illusion of certainty in favor of direct human truth.',
    literarySignificance:
      'Composed in vivid, musical Punjabi rooted in everyday village life, Bulleh Shah’s verse remains one of South Asia’s most vital traditions of questioning the ego.',
    works: [
      {
        title: 'Kafian Bulleh Shah',
        originalTitle: 'کافیاں بلھے شاہ',
        year: '18th century (oral & manuscript tradition)',
        form: 'Punjabi Sufi kafi lyrics',
        thematicNote: 'Poems such as “Bullah Ki Jana Main Kaun” interrogate inherited identity, urging the listener toward humility and honest self-recognition.',
        excerpt: 'بلھیا کیہ جاناں میں کون\nنا میں مومن وچ مسیتاں\nنا میں وچ کفر دیاں ریتاں\nنا میں پاکاں وچ پلیتاں',
        excerptLang: 'pa',
        excerptLabel: 'Verified public-domain opening lines',
      },
      {
        title: 'Athwara & Bara Maha',
        originalTitle: 'اٹھوارہ تے بارہ ماہ',
        year: '18th century',
        form: 'Seasonal & weekly devotional cycles',
        thematicNote: 'Maps the shifting moods of the human heart across the twelve months and turning seasons of Punjab.',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. No invented quotations attributed to Bulleh Shah.',
  },
  {
    id: 'khushal-khan-khattak',
    name: 'Khushal Khan Khattak',
    nativeName: 'خوشحال خان خټک',
    nativeScriptClass: 'script-ps',
    years: '1613 to 1689',
    tradition: 'pashto',
    traditionLabel: 'Pashto Literature',
    languages: 'Pashto, Persian',
    origin: 'Akora Khattak',
    themes: ['Dignity', 'Courage', 'Homeland', 'Reflection', 'Honor'],
    summary:
      'Towering seventeenth-century Pashto poet, scholar, and warrior-statesman known for his vigorous lyrics on honor, natural beauty, exile, and human character.',
    literarySignificance:
      'Khushal broadened Pashto poetry to encompass philosophy, ethics, travel, personal grief, and sharp observation of the seasons and mountains of his homeland.',
    works: [
      {
        title: 'Diwan-e-Khushal',
        originalTitle: 'د خوشحال خان خټک دیوان',
        year: '17th century',
        form: 'Collected Pashto ghazals & quatrains',
        thematicNote: 'Unites pride and vulnerability, reflecting on leadership, time’s impermanence, friendship, and steadfastness.',
      },
      {
        title: 'Dastar-Nama',
        originalTitle: 'دستارنامه',
        year: '1665',
        form: 'Pashto prose treatise',
        thematicNote: 'An exploration of character, learning, judgment, and what it means to live with integrity and responsibility.',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. No invented quotations attributed to Khushal Khan Khattak.',
  },
  {
    id: 'rahman-baba',
    name: 'Rahman Baba',
    nativeName: 'رحمان بابا',
    nativeScriptClass: 'script-ps',
    years: '1632 to 1706',
    tradition: 'pashto',
    traditionLabel: 'Pashto Literature',
    languages: 'Pashto',
    origin: 'Peshawar Valley',
    themes: ['Peace', 'Compassion', 'Transience', 'Inner Stillness', 'Love'],
    summary:
      'Beloved Pashto Sufi poet whose gentle, luminous verse honors humility, compassion, detachment from vanity, and the enduring dignity of love.',
    literarySignificance:
      'Often called the nightingale of Pashto poetry, Rahman Baba speaks directly to ordinary hearts with clarity, restraint, and deep spiritual calm.',
    works: [
      {
        title: 'Diwan of Rahman Baba',
        originalTitle: 'د رحمان بابا دیوان',
        year: 'Late 17th / early 18th century',
        form: 'Pashto Sufi ghazals',
        thematicNote: 'Repeatedly contrasts the fleeting noise of ambition with the quiet permanence of kindness, honesty, and spiritual presence.',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. No invented quotations attributed to Rahman Baba.',
  },
  {
    id: 'rumi',
    name: 'Jalal al-Din Rumi',
    nativeName: 'جلال‌الدین رومی',
    nativeScriptClass: 'script-ur',
    years: '1207 to 1273',
    tradition: 'punjabi-mystic',
    traditionLabel: 'Persian & Mystic',
    languages: 'Persian',
    origin: 'Balkh & Konya',
    themes: ['Transformation', 'Grief & Light', 'Listening', 'Unity', 'Wonder'],
    summary:
      'Thirteenth-century Persian poet, scholar, and mystic whose narratives and lyrics explore how sorrow, longing, and attention can deepen human understanding.',
    literarySignificance:
      'Rumi weaves folktales, music, and contemplative paradox into reflections on how transformation begins when we truly listen to what aches within us.',
    works: [
      {
        title: 'Masnavi-ye Ma’navi',
        originalTitle: 'مثنوی معنوی',
        year: 'c. 1258 to 1273',
        form: 'Six-book narrative poem',
        thematicNote: 'Opens with the reed flute separated from its reed bed, an enduring emblem of longing, memory, and the voice born from distance.',
        excerpt: 'بشنو از نی چون حکایت می‌کند\nاز جدایی‌ها شکایت می‌کند',
        excerptLang: 'ur',
        excerptLabel: 'Verified public-domain opening couplet (Persian)',
      },
      {
        title: 'Divan-e Shams-e Tabrizi',
        originalTitle: 'دیوانِ شمسِ تبریزی',
        year: '13th century',
        form: 'Lyric odes & quatrains',
        thematicNote: 'Celebrates presence, creative fire, silence beyond language, and the courage to remain open to wonder.',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. Caution: online quotes attributed to Rumi are often misattributed; no unverified quotes are used here.',
  },
  {
    id: 'virginia-woolf',
    name: 'Virginia Woolf',
    nativeName: 'Virginia Woolf',
    nativeScriptClass: 'script-en',
    years: '1882 to 1941',
    tradition: 'world',
    traditionLabel: 'World Literature',
    languages: 'English',
    origin: 'London, England',
    themes: ['Inner Time', 'Memory', 'Solitude', 'Perception', 'Creative Space'],
    summary:
      'Modernist novelist and essayist who pioneered stream-of-consciousness prose to capture how fleeting thoughts, light, sound, and memory braid together inside a single moment.',
    literarySignificance:
      'Woolf showed that the quietest interior shifts (a pause in conversation, a passing shadow, an unfinished sentence) carry as much weight as grand external drama.',
    works: [
      {
        title: 'Mrs Dalloway',
        year: '1925',
        form: 'Modernist novel',
        thematicNote: 'Moves across one June day in London, linking disparate minds through memory, chimes of Big Ben, and unspoken tenderness.',
        excerpt: 'Mrs. Dalloway said she would buy the flowers herself.',
        excerptLang: 'en',
        excerptLabel: 'Verified public-domain opening sentence',
      },
      {
        title: 'To the Lighthouse',
        year: '1927',
        form: 'Modernist novel',
        thematicNote: 'Examines grief, impermanence, the passage of time, and the fragile permanence of artistic perception.',
        excerpt: 'Yes, of course, if it’s fine tomorrow, said Mrs. Ramsay. But you’ll have to be up with the lark, she added.',
        excerptLang: 'en',
        excerptLabel: 'Verified public-domain opening lines',
      },
      {
        title: 'A Room of One’s Own',
        year: '1929',
        form: 'Extended essay',
        thematicNote: 'Argues for the material and psychological sanctuary required for creative thought and independent voice.',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. No invented quotations attributed to Woolf.',
  },
  {
    id: 'albert-camus',
    name: 'Albert Camus',
    nativeName: 'Albert Camus',
    nativeScriptClass: 'script-en',
    years: '1913 to 1960',
    tradition: 'world',
    traditionLabel: 'World Literature',
    languages: 'French',
    origin: 'Algeria & France',
    themes: ['Meaning', 'Uncertainty', 'Lucidity', 'Solidarity', 'Warmth in Exile'],
    summary:
      'Algerian-born French writer and philosopher who confronted life’s silence and absurdity without despair, seeking clarity, tenderness, and human solidarity.',
    literarySignificance:
      'Camus paired sun-drenched Mediterranean imagery with quiet philosophical honesty about living fully amid unanswered questions.',
    works: [
      {
        title: 'The Myth of Sisyphus',
        originalTitle: 'Le Mythe de Sisyphe',
        year: '1942',
        form: 'Philosophical essay',
        thematicNote: 'Confronts the human hunger for meaning in an indifferent world and examines dignity through conscious presence.',
      },
      {
        title: 'The Plague',
        originalTitle: 'La Peste',
        year: '1947',
        form: 'Novel',
        thematicNote: 'Studies separation, quiet endurance, and ordinary compassion during a time of prolonged uncertainty.',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. No invented quotations attributed to Camus.',
  },
  {
    id: 'franz-kafka',
    name: 'Franz Kafka',
    nativeName: 'Franz Kafka',
    nativeScriptClass: 'script-en',
    years: '1883 to 1924',
    tradition: 'world',
    traditionLabel: 'World Literature',
    languages: 'German',
    origin: 'Prague',
    themes: ['Estrangement', 'Waiting', 'Self-Doubt', 'Interiority', 'Threshold'],
    summary:
      'Prague-born writer of spare, haunting parables and novels that give precise form to feelings of hesitation, estrangement, and standing before closed doors.',
    literarySignificance:
      'Kafka’s crystalline, understated prose captures the quiet surrealism of inner pressure, unspoken expectations, and the search for clarity.',
    works: [
      {
        title: 'The Metamorphosis',
        originalTitle: 'Die Verwandlung',
        year: '1915',
        form: 'Novella',
        thematicNote: 'Uses an uncanny awakening to examine vulnerability, alienation, and how belonging shifts when a person can no longer perform expected roles.',
        excerpt: 'As Gregor Samsa awoke one morning from uneasy dreams he found himself transformed in his bed into a gigantic insect.',
        excerptLang: 'en',
        excerptLabel: 'Verified public-domain opening sentence (English translation)',
      },
      {
        title: 'Letters to Milena',
        originalTitle: 'Briefe an Milena',
        year: '1952 (posthumous)',
        form: 'Correspondence',
        thematicNote: 'Reveals Kafka’s fragile warmth, hesitation, and keen awareness of distance carried inside language.',
      },
    ],
    attributionNote: 'Verified historical metadata and thematic summaries. No invented quotations attributed to Kafka.',
  },
];

export const ARCHIVE_FILTERS = [
  { id: 'all', label: 'All Writers' },
  { id: 'urdu-south-asian', label: 'Urdu & South Asian' },
  { id: 'punjabi-mystic', label: 'Punjabi & Mystic' },
  { id: 'pashto', label: 'Pashto' },
  { id: 'world', label: 'World Literature' },
] as const;

export function getWriterById(id: string): CuratedWriter | undefined {
  return CURATED_WRITERS.find((w) => w.id === id);
}
