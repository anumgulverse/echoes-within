import { InterpretationTone, LanguageCode } from '../types';

export interface LanguageMeta {
  code: LanguageCode;
  englishName: string;
  nativeName: string;
  scriptName: string;
  direction: 'ltr' | 'rtl';
  bcp47: string;
  fontClass: 'script-en' | 'script-ur' | 'script-pa' | 'script-ps';
  displayFontClass: 'script-en-display' | 'script-ur-display' | 'script-pa-display' | 'script-ps-display';
  sampleLine: string;
  sampleNote: string;
  speakerNames: {
    nadia: string;
    tariq: string;
  };
}

export const LANGUAGE_LIST: LanguageMeta[] = [
  {
    code: 'en',
    englishName: 'English',
    nativeName: 'English',
    scriptName: 'Latin · Left-to-Right',
    direction: 'ltr',
    bcp47: 'en-US',
    fontClass: 'script-en',
    displayFontClass: 'script-en-display',
    sampleLine: 'Where quiet thoughts find room to speak, and memory meets literature.',
    sampleNote: 'Contemporary & modernist literary register',
    speakerNames: { nadia: 'Nadia', tariq: 'Tariq' },
  },
  {
    code: 'ur',
    englishName: 'Urdu',
    nativeName: 'اردو',
    scriptName: 'نستعلیق · دائیں سے بائیں',
    direction: 'rtl',
    bcp47: 'ur-PK',
    fontClass: 'script-ur',
    displayFontClass: 'script-ur-display',
    sampleLine: 'جہاں خاموش خیالوں کو آواز ملتی ہے، اور یادیں ادب سے ہم کلام ہوتی ہیں۔',
    sampleNote: 'کلاسیکی اور جدید ادبی اردو کا شائستہ لب و لہجہ',
    speakerNames: { nadia: 'نادیہ', tariq: 'طارق' },
  },
  {
    code: 'pa',
    englishName: 'Punjabi (Shahmukhi)',
    nativeName: 'پنجابی',
    scriptName: 'شاہ مکھی · سجّے توں کھبّے',
    direction: 'rtl',
    bcp47: 'pa-Arab-PK',
    fontClass: 'script-pa',
    displayFontClass: 'script-pa-display',
    sampleLine: 'جتھے چُپ خیالاں نوں بولن دی تھاں ملدی اے، تے چیتے ادب نال گلاں کردے نیں۔',
    sampleNote: 'پنجابی شاہ مکھی دا سادہ، سچا تے ادبی انداز',
    speakerNames: { nadia: 'نادیہ', tariq: 'طارق' },
  },
  {
    code: 'ps',
    englishName: 'Pashto',
    nativeName: 'پښتو',
    scriptName: 'نسخ · له ښي خوا څخه کیڼ خوا ته',
    direction: 'rtl',
    bcp47: 'ps-AF',
    fontClass: 'script-ps',
    displayFontClass: 'script-ps-display',
    sampleLine: 'چېرته چې چوپ فکرونه د ویلو ځای مومي، او یادونه له ادب سره غږېږي.',
    sampleNote: 'د پښتو ادب روښانه، دروند او هنري سبک',
    speakerNames: { nadia: 'نادیہ', tariq: 'طارق' },
  },
];

export const LANGUAGES_BY_CODE: Record<LanguageCode, LanguageMeta> = {
  en: LANGUAGE_LIST[0],
  ur: LANGUAGE_LIST[1],
  pa: LANGUAGE_LIST[2],
  ps: LANGUAGE_LIST[3],
};

export interface UIStrings {
  nav: {
    home: string;
    write: string;
    archive: string;
    about: string;
    begin: string;
  };
  entrance: {
    tagline: string;
    subtitle: string;
    beginBtn: string;
    archiveBtn: string;
    languagesLabel: string;
  };
  languageStage: {
    heading: string;
    subheading: string;
    uiLabel: string;
    responseLabel: string;
    continueBtn: string;
  };
  writeStage: {
    invitation: string;
    helper: string;
    placeholder: string;
    responseLangLabel: string;
    toneLabel: string;
    tones: Record<InterpretationTone, { label: string; hint: string }>;
    startersLabel: string;
    starters: string[];
    privacyNote: string;
    eraseBtn: string;
    composeBtn: string;
    charCount: string;
    emptyError: string;
  };
  composing: {
    heading: string;
    subtitle: string;
    stages: {
      role: string;
      note: string;
    }[];
  };
  listening: {
    playBtn: string;
    pauseBtn: string;
    restartBtn: string;
    studioVoiceBtn: string;
    studioVoiceLoading: string;
    browserPreviewBtn: string;
    stopAudioBtn: string;
    transcriptHeading: string;
    editorialNotesToggle: string;
    speakerRoles: {
      nadia: string;
      tariq: string;
    };
    exploreHeading: string;
    switchLangLabel: string;
    anotherLensLabel: string;
    relatedWritersLabel: string;
    continueLabel: string;
    continuePlaceholder: string;
    continueBtn: string;
    downloadBtn: string;
    editWritingBtn: string;
    eraseAllBtn: string;
    aiNoticeLabel: string;
  };
}

export const UI_STRINGS: Record<LanguageCode, UIStrings> = {
  en: {
    nav: {
      home: 'Home',
      write: 'Write',
      archive: 'Archive',
      about: 'About',
      begin: 'Begin',
    },
    entrance: {
      tagline: 'Where thoughts become stories, and stories find a voice.',
      subtitle:
        'A multilingual digital literature experience that connects your feelings and memories with two meaningful voices and curated traditions of Pakistani and world literature.',
      beginBtn: 'Begin',
      archiveBtn: 'Explore Archive',
      languagesLabel: 'Four languages',
    },
    languageStage: {
      heading: 'Choose your language',
      subheading: 'Select your preferred language below.',
      uiLabel: 'Interface language',
      responseLabel: 'Language for the spoken dialogue',
      continueBtn: 'Enter the Writing Space',
    },
    writeStage: {
      invitation: 'What has been echoing within you?',
      helper: 'Share a memory, feeling, or quiet question.',
      placeholder: 'Begin writing in English, اردو, پنجابی, or پښتو…',
      responseLangLabel: 'Respond in',
      toneLabel: 'Listening lens',
      tones: {
        reflective: { label: 'Reflective', hint: 'Calm, thoughtful dialogue' },
        poetic: { label: 'Poetic', hint: 'Lyrical imagery and metaphor' },
        philosophical: { label: 'Philosophical', hint: 'Quiet inquiry and ideas' },
      },
      startersLabel: 'A gentle starting thought',
      starters: [
        'I have been carrying memories of a place that no longer looks the way I remember it.',
        'کبھی کبھی خاموشی اتنی گہری لگتی ہے جیسے اپنے آپ سے کچھ کہنا باقی رہ گیا ہو۔',
        'I feel caught between becoming someone new and staying faithful to where I began.',
      ],
      privacyNote: 'Stays only in this session.',
      eraseBtn: 'Clear text',
      composeBtn: 'Compose Listening Experience',
      charCount: 'characters',
      emptyError: 'Write a few words first so Nadia and Tariq can listen.',
    },
    composing: {
      heading: 'Shaping your conversation',
      subtitle: 'Nadia and Tariq are preparing your listening room.',
      stages: [
        { role: 'Listening', note: 'Hearing the quiet feelings in your words.' },
        { role: 'Curating', note: 'Finding matching writers and philosophies.' },
        { role: 'Reflecting', note: 'Weaving thought and poetry together.' },
        { role: 'Scoring', note: 'Crafting the dialogue for Nadia and Tariq.' },
        { role: 'Tuning', note: 'Preparing slow, clear Studio Voices.' },
      ],
    },
    listening: {
      playBtn: 'Play',
      pauseBtn: 'Pause',
      restartBtn: 'Restart',
      studioVoiceBtn: 'Generate Studio Voices',
      studioVoiceLoading: 'Synthesizing voices…',
      browserPreviewBtn: 'Studio Voice',
      stopAudioBtn: 'Stop',
      transcriptHeading: 'Dialogue Transcript',
      editorialNotesToggle: '',
      speakerRoles: {
        nadia: 'Reflective Voice',
        tariq: 'Literary Companion',
      },
      exploreHeading: 'Further Exploration',
      switchLangLabel: 'Hear this in another language',
      anotherLensLabel: 'Another interpretation',
      relatedWritersLabel: 'Related writers from the archive',
      continueLabel: 'Continue the conversation',
      continuePlaceholder: 'Respond to Nadia and Tariq, or add another memory…',
      continueBtn: 'Deepen Dialogue',
      downloadBtn: 'Save Transcript',
      editWritingBtn: 'Revise Writing',
      eraseAllBtn: 'Erase Session',
      aiNoticeLabel: 'Original literary dialogue',
    },
  },
  ur: {
    nav: {
      home: 'آغاز',
      write: 'لکھیں',
      archive: 'ادبی ذخیرہ',
      about: 'تعارف',
      begin: 'شروع کریں',
    },
    entrance: {
      tagline: 'جہاں خیال کہانیاں بنتے ہیں، اور کہانیوں کو آواز ملتی ہے۔',
      subtitle:
        'ایک کثیر لسانی ڈیجیٹل ادبی تجربہ جو آپ کے احساسات اور یادوں کو دو بامعنی آوازوں اور پاکستان و عالمی ادب کی منتخب روایتوں کے ساتھ جوڑتا ہے۔',
      beginBtn: 'شروع کریں',
      archiveBtn: 'ادبی ذخیرہ دیکھیں',
      languagesLabel: 'چار زبانیں',
    },
    languageStage: {
      heading: 'اپنی زبان کا انتخاب کریں',
      subheading:
        'آپ انگریزی، اردو، پنجابی (شاہ مکھی) یا پښتو میں لکھ سکتے ہیں، یا ایک ہی تحریر میں کئی زبانیں قدرتی طور پر شامل کر سکتے ہیں۔',
      uiLabel: 'انٹرفیس کی زبان',
      responseLabel: 'آوازوں کی گفتگو کی زبان',
      continueBtn: 'تحریر کی جگہ میں داخل ہوں',
    },
    writeStage: {
      invitation: 'آپ کے اندر کون سی بات گونج رہی ہے؟',
      helper:
        'کوئی یاد، کوئی ان کہا سوال، کوئی خاموش احساس یا تجربہ لکھیے۔ زبانوں کا قدرتی ملاپ خوش آئند ہے۔',
      placeholder: 'انگریزی، اردو، پنجابی یا پښتو میں لکھنا شروع کریں…',
      responseLangLabel: 'جواب کی زبان',
      toneLabel: 'سننے کا زاویہ',
      tones: {
        reflective: { label: 'غور و فکر', hint: 'پرسکون اور متوازن گفتگو' },
        poetic: { label: 'شاعرانہ', hint: 'لطیف استعارے اور منظر کشی' },
        philosophical: { label: 'فلسفیانہ', hint: 'گہرے خیالات اور سوالات' },
      },
      startersLabel: 'اگر آغاز کے لیے ایک خاموش دریچہ درکار ہو',
      starters: [
        'کبھی کبھی خاموشی اتنی گہری لگتی ہے جیسے اپنے آپ سے کچھ کہنا باقی رہ گیا ہو۔',
        'مجھے ایک ایسی جگہ بار بار یاد آتی ہے جو اب میری یاد جیسی نہیں رہی۔',
        'وقت گزرنے کے ساتھ کچھ سوال ختم نہیں ہوتے، بس نرم ہو کر دل میں ٹھہر جاتے ہیں۔',
      ],
      privacyNote: 'آپ کی تحریر خودکار طور پر محفوظ نہیں کی جاتی۔ آپ اسے کسی بھی لمحے مٹا سکتے ہیں۔',
      eraseBtn: 'تحریر مٹائیں',
      composeBtn: 'ادبی مکالمہ تیار کریں',
      charCount: 'حروف',
      emptyError: 'پہلے چند سطریں تحریر کریں تاکہ دونوں آوازیں آپ کے خیال کو سن سکیں۔',
    },
    composing: {
      heading: 'آپ کا ادبی مکالمہ ترتیب دیا جا رہا ہے',
      subtitle: 'پانچ ادبی کردار پسِ پردہ مل کر ایک مربوط اور شائستہ گفتگو تخلیق کر رہے ہیں۔',
      stages: [
        { role: 'سامع', note: 'آپ کی تحریر میں چھپے احساسات، ٹھہراؤ اور بنیادی موضوعات کو پہچاننا۔' },
        { role: 'ادبی انتخاب کار', note: 'پاکستانی اور عالمی ادب کی مستند کتابوں سے بامعنی رشتہ جوڑنا۔' },
        { role: 'فکری آواز', note: 'بغیر کسی فیصلے یا فوری نسخے کے خیالات کی گہرائی میں اترنا۔' },
        { role: 'پروڈیوسر', note: 'نادیہ اور طارق کے درمیان ایک فطری اور ٹھہرا ہوا مکالمہ تشکیل دینا۔' },
        { role: 'معیار پرکھنے والا', note: 'زبان کی درستی، ادبی حوالوں اور ثقافتی احترام کی تصدیق۔' },
      ],
    },
    listening: {
      playBtn: 'چلائیں',
      pauseBtn: 'روکیں',
      restartBtn: 'دوبارہ',
      studioVoiceBtn: 'اسٹوڈیو آوازیں تیار کریں',
      studioVoiceLoading: 'آوازیں تیار ہو رہی ہیں…',
      browserPreviewBtn: 'اسٹوڈیو آواز',
      stopAudioBtn: 'بند کریں',
      transcriptHeading: 'مکالمے کا تحریری متن',
      editorialNotesToggle: '',
      speakerRoles: {
        nadia: 'غور و فکر کی آواز',
        tariq: 'ادبی رفیق',
      },
      exploreHeading: 'مزید ادبی کھوج',
      switchLangLabel: 'اسی موضوع کو کسی دوسری زبان میں سنیں',
      anotherLensLabel: 'ایک اور زاویے سے تعبیر',
      relatedWritersLabel: 'ذخیرے سے متعلقہ ادیب',
      continueLabel: 'گفتگو آگے بڑھائیں',
      continuePlaceholder: 'نادیہ اور طارق کے لیے کوئی نیا خیال یا جواب تحریر کریں…',
      continueBtn: 'مکالمہ گہرا کریں',
      downloadBtn: 'متن محفوظ کریں',
      editWritingBtn: 'تحریر میں تبدیلی',
      eraseAllBtn: 'نشست ختم کریں',
      aiNoticeLabel: 'مصنوعی ذہانت سے تخلیق کردہ اصل ادبی مکالمہ · مستند ادبی حوالوں سے الگ',
    },
  },
  pa: {
    nav: {
      home: 'مُڈھ',
      write: 'لکھو',
      archive: 'ادبی خزانہ',
      about: 'جان پچھان',
      begin: 'شروع کرو',
    },
    entrance: {
      tagline: 'جتھے خیال کہانیاں بندے نیں، تے کہانیاں نوں آواز لبھدی اے۔',
      subtitle:
        'اک کثیر لسانی ڈیجیٹل ادبی تجربہ جہڑا تہاڈیاں سوچاں تے یاداں نوں دو گہری آوازان تے پنجابی، پاکستانی تے عالمی ادب نال جوڑدا اے۔',
      beginBtn: 'شروع کرو',
      archiveBtn: 'ادبی خزانہ ویکھو',
      languagesLabel: 'چار زباناں',
    },
    languageStage: {
      heading: 'اپنی زبان چُنو',
      subheading:
        'تسیں انگریزی، اردو، پنجابی (شاہ مکھی) یا پښتو وچ لکھ سکدے او، یا اک ای تحریر وچ زباناں رلا کے وی لکھ سکدے او۔',
      uiLabel: 'انٹرفیس دی زبان',
      responseLabel: 'آوازاں دی گل بات دی زبان',
      continueBtn: 'لکھن دی تھاں تے آؤ',
    },
    writeStage: {
      invitation: 'تہاڈے اندر کیہ گونج رہیا اے؟',
      helper:
        'کوئی چیتا، کوئی ان پُچھیا سوال، کوئی چُپ احساس یا ہڈ بیتی لکھو۔ زباناں نوں قدرتی طور تے رلا کے لکھن نوں جی آیاں نوں۔',
      placeholder: 'انگریزی، اردو، پنجابی یا پښتو وچ لکھنا شروع کرو…',
      responseLangLabel: 'جواب دی زبان',
      toneLabel: 'سنن دا ڈھنگ',
      tones: {
        reflective: { label: 'سُرت تے سوچ', hint: 'ٹھنڈا تے سہج بھرا مکالمہ' },
        poetic: { label: 'شاعرانہ', hint: 'سوہنے تشبیہاں تے منظر' },
        philosophical: { label: 'فلسفیانہ', hint: 'ڈونگھے سوال تے وچار' },
      },
      startersLabel: 'جے شروع کرن لئی اک ہلکا اشارہ چاہیدا اے',
      starters: [
        'مینوں اوہ تھاں بار بار چیتے آؤندی اے جہڑی ہُن میری یاد ورگی نہیں رہی۔',
        'کدی کدی دل چاہندا اے کہ بندہ سارے رولے چھڈ کے اپنے آپ نال سچ بولے۔',
        'میں اک نویں راہ تے ٹرن تے اپنے پُرانے گھر دے وچکار کھلوتا محسوس کردا ہاں۔',
      ],
      privacyNote: 'تہاڈی تحریر آپے محفوظ نہیں ہوندی۔ تسیں جدوں چاہو ایہنوں مٹا سکدے او۔',
      eraseBtn: 'لکھت مٹاؤ',
      composeBtn: 'ادبی گل بات بناؤ',
      charCount: 'اکھر',
      emptyError: 'پہلاں کُجھ لفظ لکھو تاں جے دوویں آوازاں تہاڈی گل نوں سمجھ سکن۔',
    },
    composing: {
      heading: 'تہاڈا ادبی مکالمہ بن رہیا اے',
      subtitle: 'پنج ادبی کردار پردے پچھے مل کے اک سہج بھری گل بات بنا رہے نیں۔',
      stages: [
        { role: 'سنن والا', note: 'تہاڈی تحریر دے ڈونگھے احساساں تے بنیادی رنگاں نوں پچھاننا۔' },
        { role: 'ادبی چُنن والا', note: 'پنجابی، پاکستانی تے عالمی ادب دیاں سچیاں کتاباں نال جوڑ بنانا۔' },
        { role: 'سُرت دی آواز', note: 'سوچ نوں نرمی تے گہرائی نال اگے تورنا۔' },
        { role: 'پروڈیوسر', note: 'نادیہ تے طارق دے وچکار اک فطری گل بات ترتیب دینا۔' },
        { role: 'پرکھن والا', note: 'بولی دی صفائی، درست حوالے تے احترام دی جانچ۔' },
      ],
    },
    listening: {
      playBtn: 'چلاؤ',
      pauseBtn: 'روکو',
      restartBtn: 'فیر توں',
      studioVoiceBtn: 'اسٹوڈیو آوازاں بناؤ',
      studioVoiceLoading: 'آوازاں بن رہیاں نیں…',
      browserPreviewBtn: 'اسٹوڈیو آواز',
      stopAudioBtn: 'بند کرو',
      transcriptHeading: 'مکالمے دی لکھت',
      editorialNotesToggle: '',
      speakerRoles: {
        nadia: 'سُرت تے سوچ دی آواز',
        tariq: 'ادبی بیلی',
      },
      exploreHeading: 'ہور کھوج',
      switchLangLabel: 'ایسے موضوع نوں دوجی زبان وچ سنو',
      anotherLensLabel: 'اک ہور رنگ وچ سنو',
      relatedWritersLabel: 'خزانے توں جُڑے لکھاری',
      continueLabel: 'گل اگے ودھاؤ',
      continuePlaceholder: 'نادیہ تے طارق نوں اپنا جواب یا کوئی نواں چیتا لکھو…',
      continueBtn: 'گل ڈونگھی کرو',
      downloadBtn: 'لکھت محفوظ کرو',
      editWritingBtn: 'لکھت بدلو',
      eraseAllBtn: 'نشست مٹاؤ',
      aiNoticeLabel: 'مصنوعی ذہانت راہیں بنیا نویں ادبی مکالمہ · مستند کتاباں دے حوالے توں وکھ',
    },
  },
  ps: {
    nav: {
      home: 'پیل',
      write: 'لیکنه',
      archive: 'ادبي پانګه',
      about: 'پېژندنه',
      begin: 'پیل کړئ',
    },
    entrance: {
      tagline: 'چېرته چې فکرونه کیسې شي، او کیسو ته غږ وموندل شي.',
      subtitle:
        'یو څو ژبیز ډیجیټل ادبي تجربه چې ستاسو یادونه او احساسات له دوو ارامو غږونو او د پښتو، پاکستاني او نړیوال ادب له غوره دودونو سره نښلوي.',
      beginBtn: 'پیل کړئ',
      archiveBtn: 'ادبي پانګه وګورئ',
      languagesLabel: 'څلور ژبې',
    },
    languageStage: {
      heading: 'خپله ژبه وټاکئ',
      subheading:
        'تاسو کولای شئ په انګلیسي، اردو، پنجابي (شاہ مکھی) یا پښتو کې ولیکئ، یا په یوه لیکنه کې څو ژبې په طبیعي ډول ګډې کړئ.',
      uiLabel: 'د انٹرفیس ژبه',
      responseLabel: 'د خبرو اترو ژبه',
      continueBtn: 'د لیکنې خونې ته ننوځئ',
    },
    writeStage: {
      invitation: 'ستاسو دننه کوم غږ انګازې کوي؟',
      helper:
        'یو یاد، یوه بې ځوابه پوښتنه، یو خاموش احساس یا خپله تجربه ولیکئ. د ژبو طبیعي ګډون ښه راغلاست دی.',
      placeholder: 'په انګلیسي، اردو، پنجابي یا پښتو کې لیکل پیل کړئ…',
      responseLangLabel: 'ځواب په دې ژبه کې',
      toneLabel: 'د اورېدلو لیدلوری',
      tones: {
        reflective: { label: 'تفکر', hint: 'ارامه او ژوره خبره' },
        poetic: { label: 'شاعرانه', hint: 'لطیف انځورونه او تشبیهات' },
        philosophical: { label: 'فلسفي', hint: 'ژور فکرونه او پوښتنې' },
      },
      startersLabel: 'که د پیل لپاره یو ارام انځور غواړئ',
      starters: [
        'له ما سره د هغه ځای یادونه دي چې اوس زما د پخوانیو خاطرو غوندې نه دی پاتې.',
        'کله ناکله چوپتیا دومره ژوره شي لکه زړه چې له ځان سره خبرې غواړي.',
        'زه د نوي بدلون او د خپل پخواني هویت ترمنځ ولاړ احساس کوم.',
      ],
      privacyNote: 'ستاسو لیکنه په خپلسر نه خوندي کېږي. تاسو یې هر وخت پاکولای شئ.',
      eraseBtn: 'لیکنه پاکه کړئ',
      composeBtn: 'ادبي خبرې اترې جوړې کړئ',
      charCount: 'توري',
      emptyError: 'مهرباني وکړئ لومړی څو کرښې ولیکئ ترڅو دواړه غږونه ورته غوږ ونیسي.',
    },
    composing: {
      heading: 'ستاسو ادبي خبرې اترې چمتو کېږي',
      subtitle: 'پنځه ادبي رولونه تر پردې شاته په ګډه یوه منسجمه خبره جوړوي.',
      stages: [
        { role: 'اورېدونکی', note: 'ستاسو په لیکنه کې احساسات او بنسټیز موضوعات پېژندل.' },
        { role: 'ادبي ټاکونکی', note: 'له مستند پښتو، پاکستاني او نړیوال ادب سره تړاو موندل.' },
        { role: 'ژور فکر کوونکی غږ', note: 'بې له قضاوت او بیړني حکم څخه فکرونه روښانه کول.' },
        { role: 'پروډیوسر', note: 'د نادیہ او طارق ترمنځ طبیعي او ارامه خبره اوبدل.' },
        { role: 'د کیفیت څارونکی', note: 'د ژبې، ادبي حوالو او کلتوري درناوي کره کتنه.' },
      ],
    },
    listening: {
      playBtn: 'غږول',
      pauseBtn: 'ودرول',
      restartBtn: 'له سره',
      studioVoiceBtn: 'سټوډیو غږونه جوړ کړئ',
      studioVoiceLoading: 'غږونه جوړېږي…',
      browserPreviewBtn: 'سټوډیو غږ',
      stopAudioBtn: 'بندول',
      transcriptHeading: 'د خبرو اترو متن',
      editorialNotesToggle: '',
      speakerRoles: {
        nadia: 'د تفکر غږ',
        tariq: 'ادبي ملګری',
      },
      exploreHeading: 'نوره ادبي پلټنه',
      switchLangLabel: 'همدا موضوع په بله ژبه واورئ',
      anotherLensLabel: 'په بله بڼه تفسیر',
      relatedWritersLabel: 'له پانګې څخه اړوند لیکوالان',
      continueLabel: 'خبرو ته دوام ورکړئ',
      continuePlaceholder: 'نادیہ او طارق ته یو نوی نظر یا یاد ولیکئ…',
      continueBtn: 'خبرې ژورې کړئ',
      downloadBtn: 'متن خوندي کړئ',
      editWritingBtn: 'لیکنه سمه کړئ',
      eraseAllBtn: 'ناسته پاکه کړئ',
      aiNoticeLabel: 'د مصنوعي ځیرکتیا اصلي ادبي خبرې · له مستند ادبي اثارو څخه جلا',
    },
  },
};
