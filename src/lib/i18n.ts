export type AppLang = 'en' | 'te' | 'hi' | 'ta' | 'kn';

export const SUPPORTED_LANGS: readonly AppLang[] = ['en', 'te', 'hi', 'ta', 'kn'] as const;

export function isAppLang(value: string | null | undefined): value is AppLang {
  return value === 'en' || value === 'te' || value === 'hi' || value === 'ta' || value === 'kn';
}

export interface LangMeta {
  code: AppLang;
  shortCode: string;
  nativeLabel: string;
  englishName: string;
  speechLocale: string;
  regionHint: string;
}

export const LANG_META: Record<AppLang, LangMeta> = {
  en: {
    code: 'en',
    shortCode: 'EN',
    nativeLabel: 'English',
    englishName: 'English',
    speechLocale: 'en-IN',
    regionHint: 'Pan-India',
  },
  te: {
    code: 'te',
    shortCode: 'తె',
    nativeLabel: 'తెలుగు',
    englishName: 'Telugu',
    speechLocale: 'te-IN',
    regionHint: 'AP & Telangana',
  },
  hi: {
    code: 'hi',
    shortCode: 'हि',
    nativeLabel: 'हिन्दी',
    englishName: 'Hindi',
    speechLocale: 'hi-IN',
    regionHint: 'North, Central & West India',
  },
  ta: {
    code: 'ta',
    shortCode: 'த',
    nativeLabel: 'தமிழ்',
    englishName: 'Tamil',
    speechLocale: 'ta-IN',
    regionHint: 'Tamil Nadu',
  },
  kn: {
    code: 'kn',
    shortCode: 'ಕ',
    nativeLabel: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    speechLocale: 'kn-IN',
    regionHint: 'Karnataka',
  },
};

export function getAiLanguageInstruction(lang: AppLang): string {
  switch (lang) {
    case 'te':
      return 'Respond in natural, everyday farmer-friendly Telugu script (తెలుగు), keeping crop varieties, numbers, and chemical active ingredients clear.';
    case 'hi':
      return 'Respond in natural, everyday farmer-friendly Hindi Devanagari script (हिन्दी), keeping crop varieties, numbers, and active ingredients clear.';
    case 'ta':
      return 'Respond in natural, everyday farmer-friendly Tamil script (தமிழ்), keeping crop varieties, numbers, and active ingredients clear.';
    case 'kn':
      return 'Respond in natural, everyday farmer-friendly Kannada script (ಕನ್ನಡ), keeping crop varieties, numbers, and active ingredients clear.';
    default:
      return 'Respond concisely in plain, actionable Indian farming English.';
  }
}

export interface HeaderCopy {
  nav: {
    platform: string;
    superApp: string;
    investors: string;
    digitalTwin: string;
    mcp: string;
    team: string;
  };
  contact: string;
  livePlatform: string;
  weatherStation: string;
  compMatrix: string;
  requestPilot: string;
  langLabel: string;
  a11yBtn: string;
  searchLabel: string;
}

export const HEADER_COPY: Record<AppLang, HeaderCopy> = {
  en: {
    nav: {
      platform: 'Platform',
      superApp: 'SuperApp B2B',
      investors: 'Investors',
      digitalTwin: 'Digital Twin',
      mcp: 'MCP',
      team: 'Team',
    },
    contact: 'Contact',
    livePlatform: 'Live Platform',
    weatherStation: 'Live Weather Station',
    compMatrix: 'Competitive Matrix',
    requestPilot: 'Request Pilot',
    langLabel: 'Language',
    a11yBtn: 'A11y',
    searchLabel: 'Quick Jump',
  },
  te: {
    nav: {
      platform: 'వేదిక',
      superApp: 'సూపర్-యాప్',
      investors: 'ఇన్వెస్టర్స్',
      digitalTwin: 'డిజిటల్ ట్విన్',
      mcp: 'MCP',
      team: 'బృందం',
    },
    contact: 'సంప్రదించండి',
    livePlatform: 'లైవ్ ప్లాట్‌ఫామ్',
    weatherStation: 'లైవ్ ఓపెన్‌వెదర్ స్టేషన్',
    compMatrix: 'పోటీ వ్యత్యాసం',
    requestPilot: 'పైలట్ బుక్ చేయండి',
    langLabel: 'భాష',
    a11yBtn: 'సౌలభ్యం',
    searchLabel: 'వెతకండి',
  },
  hi: {
    nav: {
      platform: 'मंच',
      superApp: 'सुपर-ऐप',
      investors: 'निवेशक',
      digitalTwin: 'डिजिटल ट्विन',
      mcp: 'MCP',
      team: 'टीम',
    },
    contact: 'संपर्क करें',
    livePlatform: 'लाइव प्लेटफॉर्म',
    weatherStation: 'लाइव मौसम स्टेशन',
    compMatrix: 'प्रतिस्पर्धी तुलना',
    requestPilot: 'पायलट बुक करें',
    langLabel: 'भाषा',
    a11yBtn: 'सुगम्यता',
    searchLabel: 'खोजें',
  },
  ta: {
    nav: {
      platform: 'தளம்',
      superApp: 'சூப்பர்-ஆப்',
      investors: 'முதலீடு',
      digitalTwin: 'டிஜிட்டல் ட்வின்',
      mcp: 'MCP',
      team: 'குழு',
    },
    contact: 'தொடர்பு',
    livePlatform: 'நேரடி தளம்',
    weatherStation: 'நேரடி வானிலை நிலையம்',
    compMatrix: 'போட்டி ஒப்பீடு',
    requestPilot: 'முன்னோட்ட முன்பதிவு',
    langLabel: 'மொழி',
    a11yBtn: 'A11y',
    searchLabel: 'தேடு',
  },
  kn: {
    nav: {
      platform: 'ವೇದಿಕೆ',
      superApp: 'ಸೂಪರ್-ಆ್ಯಪ್',
      investors: 'ಹೂಡಿಕೆ',
      digitalTwin: 'ಡಿಜಿಟಲ್ ಟ್ವಿನ್',
      mcp: 'MCP',
      team: 'ತಂಡ',
    },
    contact: 'ಸಂಪರ್ಕಿಸಿ',
    livePlatform: 'ಲೈವ್ ವೇದಿಕೆ',
    weatherStation: 'ಲೈವ್ ಹವಾಮಾನ ಕೇಂದ್ರ',
    compMatrix: 'ಸ್ಪರ್ಧಾತ್ಮಕ ಹೋಲಿಕೆ',
    requestPilot: 'ಪೈಲಟ್ ಕಾಯ್ದಿರಿಸಿ',
    langLabel: 'ಭಾಷೆ',
    a11yBtn: 'A11y',
    searchLabel: 'ಹುಡುಕಿ',
  },
};

export interface HeroPersonaCopy {
  label: string;
  headline: string;
  kicker: string;
  subtext: string;
  primaryCta: string;
}

export interface HeroCopy {
  zoneBadge: string;
  superAppCta: string;
  investorCta: string;
  twinCta: string;
  readAloudLabel: string;
  personas: Record<'farmer' | 'buyer' | 'lender' | 'investor', HeroPersonaCopy>;
}

export const HERO_COPY: Record<AppLang, HeroCopy> = {
  en: {
    zoneBadge: '15 ICAR Crop Zones · Live Satellite Soil, Cold Vault & Direct APMC Pricing',
    superAppCta: 'Mobile SuperApp & B2B',
    investorCta: 'Investor Data Room',
    twinCta: '6-Reality Digital Twin',
    readAloudLabel: 'Listen to overview',
    personas: {
      farmer: {
        label: 'Farmer & FPO',
        headline: 'Irrigate by soil need, hold harvest in solar cold, and collect same-day UPI.',
        kicker: '60s Voice Advisory · 10 km Solar Cold Room · 70% Instant WHR Cash',
        subtext:
          'Field decisions grounded in satellite ET0 water budgets, leaf triage, local micro-cold storage, and direct buyer UPI settlement across 5 Indian languages.',
        primaryCta: 'Explore Live Platform',
      },
      buyer: {
        label: 'B2B & Export Buyer',
        headline: 'Sorted Grade-A lots from nearby cold vaults, traced back to each plot.',
        kicker: 'Verify every spray log, cooling curve, and route kilometer before dispatch.',
        subtext:
          'Procure APEDA and GlobalG.A.P.-aligned Tomato, Chilli, Mango, Cotton, and Paddy directly from FPO clusters with QR plot histories and weighbridge slips.',
        primaryCta: 'Open B2B & Traceability Desk',
      },
      lender: {
        label: 'NBFC & Insurer',
        headline: 'Underwrite cold-room inventory and verified crop plots with live records.',
        kicker: 'Backed by physical warehouse crates, Patta checks, and 5-year satellite history.',
        subtext:
          'Review KCC and 70% e-NWR warehouse collateral, PMFBY weather triggers, and plot soil/NDVI timelines inside a single underwriting record.',
        primaryCta: 'Inspect Farm Passport & Credit',
      },
      investor: {
        label: 'Investor & Partner',
        headline: 'Four income streams per pooled acre across field, solar, cold, and escrow.',
        kicker: '3.4x–4.2x Fintech Take Rate · 280 Farms/Cluster · Land Deeds Stay With Farmers',
        subtext:
          'Revenue stacks precision crop margins, overhead agrivoltaic shade power, 10 km micro-cold warehouse arbitrage, and T+0 B2B buyer escrow.',
        primaryCta: 'Open Investor Data Room',
      },
    },
  },
  te: {
    zoneBadge: '15 ICAR పంట జోన్లు · లైవ్ మట్టి, కోల్డ్ స్టోరేజ్ & నేరుగా మండి ధరలు',
    superAppCta: 'పాకెట్ సూపర్-యాప్ డెమో',
    investorCta: 'ఇన్వెస్టర్ డేటా రూమ్',
    twinCta: '6-రియాలిటీ డిజిటల్ ట్విన్',
    readAloudLabel: 'సారాంశాన్ని వినండి',
    personas: {
      farmer: {
        label: 'రైతు & FPO',
        headline: 'పంట అవసరానికి తగ్గ నీరు, 10 కి.మీ.లో శీతల నిల్వ, అదే రోజు UPI చెల్లింపు.',
        kicker: '60-సెకన్ల వాయిస్ సలహా · సోలార్ కోల్డ్ రూమ్ · 70% తక్షణ WHR నగదు',
        subtext:
          'ఉపగ్రహ ET0 నీటి లెక్కలు, ఆకు వ్యాధి నిర్ధారణ, సమీప శీతల గిడ్డంగి మరియు నేరుగా B2B UPI చెల్లింపులు 5 భారతీయ భాషల్లో అందుబాటులో ఉన్నాయి.',
        primaryCta: 'లైవ్ ప్లాట్‌ఫామ్ చూడండి',
      },
      buyer: {
        label: 'B2B & ఎగుమతి కొనుగోలుదారు',
        headline: 'సమీప శీతల గిడ్డంగుల నుండి గ్రేడ్-A పంట, ప్రతి ప్లాట్ పూర్తి రికార్డుతో.',
        kicker: 'లారీ బయలుదేరే ముందే స్ప్రే చరిత్ర, కోల్డ్ కర్వ్ మరియు రవాణా ఖర్చు చూడండి.',
        subtext:
          'APEDA, GlobalG.A.P. ప్రమాణాలతో టమాటా, మిరప, మామిడి, పత్తి మరియు వరి పంటను QR ఫార్మ్ పాస్‌పోర్ట్‌తో FPOల నుండి నేరుగా సేకరించండి.',
        primaryCta: 'B2B & ట్రేసబిలిటీ తెరవండి',
      },
      lender: {
        label: 'NBFC & పంట బీమా',
        headline: 'శీతల గిడ్డంగి క్రేట్లు మరియు లైవ్ పంట ఆధారాలతో ఖచ్చితమైన రుణ మదింపు.',
        kicker: 'భౌతిక గిడ్డంగి నిల్వ, పట్టా నిర్ధారణ మరియు 5 ఏళ్ల ఉపగ్రహ చరిత్రతో భద్రత.',
        subtext:
          'KCC, 70% వేర్‌హౌస్ రసీదు (WHR) హామీ, PMFBY వాతావరణ అలర్ట్‌లు మరియు మట్టి/NDVI వివరాలను ఒకే రికార్డులో పరిశీలించండి.',
        primaryCta: 'ఫార్మ్ పాస్‌పోర్ట్ పరిశీలించండి',
      },
      investor: {
        label: 'ఇన్వెస్టర్ & భాగస్వామి',
        headline: 'పంట, సోలార్ నీడ, కోల్డ్ స్టోరేజ్ మరియు ఎస్క్రో ద్వారా ఎకరాకు నాలుగు ఆదాయ మార్గాలు.',
        kicker: '3.4x–4.2x ఫిన్‌టెక్ టేక్-రేట్ · 280 పొలాలు/క్లస్టర్ · భూమి యాజమాన్యం రైతులదే',
        subtext:
          'నాణ్యమైన దిగుబడి మార్జిన్, అగ్రివోల్టాయిక్ సోలార్ విద్యుత్, 10 కి.మీ. శీతల గిడ్డంగి నిల్వ మరియు T+0 B2B UPI ఎస్క్రో ఒకే నెట్‌వర్క్‌లో నడుస్తాయి.',
        primaryCta: 'ఇన్వెస్టర్ డేటా రూమ్ తెరవండి',
      },
    },
  },
  hi: {
    zoneBadge: '15 ICAR कृषि क्षेत्र · लाइव मिट्टी, कोल्ड स्टोर और सीधा मंडी भाव',
    superAppCta: 'मोबाइल सुपर-ऐप और B2B',
    investorCta: 'निवेशक डेटा रूम',
    twinCta: '6-रियलिटी डिजिटल ट्विन',
    readAloudLabel: 'सारांश सुनें',
    personas: {
      farmer: {
        label: 'किसान और FPO',
        headline: 'मिट्टी की जरूरत के हिसाब से सिंचाई, सोलर कोल्ड में भंडारण और उसी दिन UPI भुगतान।',
        kicker: '60-सेकंड वॉइस सलाह · 10 किमी कोल्ड-स्टोर · 70% तुरंत WHR नकद',
        subtext:
          'उपग्रह ET0 पानी का हिसाब, पत्ती रोग जांच, पास का सोलर कोल्ड-स्टोर और खरीदार से सीधा T+0 UPI भुगतान अब 5 भारतीय भाषाओं में।',
        primaryCta: 'लाइव प्लेटफॉर्म देखें',
      },
      buyer: {
        label: 'B2B और एक्सपोर्ट खरीदार',
        headline: 'पास के कोल्ड-स्टोर से छांटी हुई ग्रेड-A उपज, हर खेत के पूरे रिकॉर्ड के साथ।',
        kicker: 'ट्रक निकलने से पहले हर स्प्रे लॉग, तापमान ग्राफ और भाड़ा दूरी जांचें।',
        subtext:
          'APEDA और GlobalG.A.P. मानकों के अनुरूप टमाटर, मिर्च, आम, कपास और धान सीधे FPO क्लस्टर से QR फार्म पासपोर्ट और कांटा पर्ची के साथ खरीदें।',
        primaryCta: 'B2B और ट्रेसबिलिटी डेस्क खोलें',
      },
      lender: {
        label: 'NBFC और फसल बीमा',
        headline: 'कोल्ड-रूम क्रेट और सत्यापित खेत रिकॉर्ड के आधार पर सुरक्षित कृषि ऋण।',
        kicker: 'गोदाम रसीद, पट्टा मिलान और 5 साल के उपग्रह इतिहास से सटीक मूल्यांकन।',
        subtext:
          'KCC और 70% e-NWR वेयरहाउस रसीद, PMFBY मौसम अलर्ट और मिट्टी/NDVI इतिहास को एक ही क्रेडिट डोज़ियर में जांचें।',
        primaryCta: 'फार्म पासपोर्ट और क्रेडिट जांचें',
      },
      investor: {
        label: 'निवेशक और साझेदार',
        headline: 'हर एकड़ से चार आय स्रोत: फसल, सोलर छाया, 10 किमी कोल्ड-स्टोर और खरीदार एस्क्रो।',
        kicker: '3.4x–4.2x फिनटेक टेक-रेट · 280 किसान/क्लस्टर · ज़मीन मालिकाना सुरक्षित',
        subtext:
          'सटीक फसल बचत, खेत के ऊपर एग्रीवोल्टाइक सोलर बिजली, 10 किमी कोल्ड-स्टोर होल्ड और T+0 B2B UPI एस्क्रो एक साझा मॉडल में जुड़े हैं।',
        primaryCta: 'निवेशक डेटा रूम खोलें',
      },
    },
  },
  ta: {
    zoneBadge: '15 ICAR பயிர் மண்டலங்கள் · நேரடி மண், குளிர்பதன கிடங்கு & மண்டி விலை',
    superAppCta: 'சூப்பர்-ஆப் & B2B டெமோ',
    investorCta: 'முதலீட்டாளர் அறை',
    twinCta: 'டிஜிட்டல் ட்வின்',
    readAloudLabel: 'சுருக்கத்தைக் கேளுங்கள்',
    personas: {
      farmer: {
        label: 'விவசாயி & FPO',
        headline: 'மண் ஈரப்பதப்படி பாசனம், சூரிய குளிர்பதன சேமிப்பு, அன்றே UPI பணம்.',
        kicker: '60-வினாடி குரல் உதவி · 10 கி.மீ குளிர்பதன கிடங்கு · 70% உடனடி WHR கடன்',
        subtext:
          'செயற்கைக்கோள் ET0 நீர் கணக்கு, இலை நோய் பரிசோதனை, அருகிலுள்ள குளிர்பதன கிடங்கு மற்றும் நேரடி UPI பணப்பட்டுவாடா 5 மொழிகளில்.',
        primaryCta: 'நேரடி தளத்தைக் காண்க',
      },
      buyer: {
        label: 'B2B & ஏற்றுமதி வாங்குபவர்',
        headline: 'அருகிலுள்ள குளிர்பதன கிடங்கிலிருந்து தரம் பிரித்த Grade-A விளைபொருட்கள்.',
        kicker: 'லாரி புறப்படும் முன் தெளிப்பு பதிவு, குளிர் நிலை மற்றும் தூரத்தை சரிபார்க்கவும்.',
        subtext:
          'APEDA மற்றும் GlobalG.A.P. தரத்தில் தக்காளி, மிளகாய், மாம்பழம், பருத்தி, நெல் ஆகியவற்றை QR பண்ணை பாஸ்போர்ட்டுடன் FPO குழுக்களிடம் நேரடியாக வாங்குங்கள்.',
        primaryCta: 'B2B டிரேசபிலிட்டி திறக்கவும்',
      },
      lender: {
        label: 'NBFC & பயிர் காப்பீடு',
        headline: 'குளிர்பதன இருப்பு மற்றும் நேரடி வயல் பதிவுகளின் அடிப்படையில் கடன் மதிப்பீடு.',
        kicker: 'கிடங்கு ரசீது, பட்டா சரிபார்ப்பு மற்றும் 5 ஆண்டு செயற்கைக்கோள் பதிவுகள்.',
        subtext:
          'KCC மற்றும் 70% e-NWR கிடங்கு ரசீது, PMFBY வானிலை எச்சரிக்கை மற்றும் மண்/NDVI வரலாற்றை ஒரே கோப்பில் சரிபார்க்கவும்.',
        primaryCta: 'பண்ணை பாஸ்போர்ட் & கடன் பார்க்க',
      },
      investor: {
        label: 'முதலீட்டாளர் & கூட்டாளர்',
        headline: 'பயிர், சூரிய மின்சாரம், 10 கி.மீ குளிர்பதன கிடங்கு மற்றும் எஸ்க்ரோ மூலம் நான்கு வருமானம்.',
        kicker: '3.4x–4.2x ஃபின்டெக் வருவாய் · 280 பண்ணைகள்/கிளஸ்டர் · நில உரிமை பாதுகாப்பானது',
        subtext:
          'பயிர் லாபம், சூரிய நிழல் மின்சாரம், 10 கி.மீ குளிர்பதன சேமிப்பு மற்றும் T+0 B2B UPI எஸ்க்ரோ ஆகியவை ஒரே அமைப்பில் இணைந்துள்ளன.',
        primaryCta: 'முதலீட்டாளர் தரவு அறை திறக்க',
      },
    },
  },
  kn: {
    zoneBadge: '15 ICAR ಕೃಷಿ ವಲಯಗಳು · ಲೈವ್ ಮಣ್ಣು, ಶೀತಲ ಗೃಹ ಮತ್ತು ನೇರ ಮಂಡಿ ದರ',
    superAppCta: 'ಮೊಬೈಲ್ ಸೂಪರ್-ಆ್ಯಪ್ & B2B',
    investorCta: 'ಹೂಡಿಕೆದಾರರ ಡೇಟಾ ರೂಮ್',
    twinCta: 'ಡಿಜಿಟಲ್ ಟ್ವಿನ್',
    readAloudLabel: 'ಸಾರಾಂಶ ಕೇಳಿ',
    personas: {
      farmer: {
        label: 'ರೈತ & FPO',
        headline: 'ಮಣ್ಣಿನ ಅಗತ್ಯಕ್ಕೆ ತಕ್ಕ ನೀರಾವರಿ, ಸೌರ ಶೀತಲ ಗೃಹದಲ್ಲಿ ಸಂಗ್ರಹಣೆ ಮತ್ತು ಅದೇ ದಿನ UPI ಹಣ.',
        kicker: '60-ಸೆಕೆಂಡ್ ಧ್ವನಿ ಸಲಹೆ · 10 ಕಿ.ಮೀ ಶೀತಲ ಗೃಹ · 70% ತಕ್ಷಣದ WHR ನಗದು',
        subtext:
          'ಉಪಗ್ರಹ ET0 ನೀರಿನ ಲೆಕ್ಕ, ಎಲೆ ರೋಗ ತಪಾಸಣೆ, ಸಮೀಪದ ಶೀತಲ ಗೃಹ ಮತ್ತು ನೇರ ಖರೀದಿದಾರರ UPI ಪಾವತಿ 5 ಭಾರತೀಯ ಭಾಷೆಗಳಲ್ಲಿ ಲಭ್ಯವಿದೆ.',
        primaryCta: 'ಲೈವ್ ವೇದಿಕೆ ನೋಡಿ',
      },
      buyer: {
        label: 'B2B & ರಫ್ತು ಖರೀದಿದಾರ',
        headline: 'ಸಮೀಪದ ಶೀತಲ ಗೃಹದಿಂದ ವಿಂಗಡಿಸಿದ Grade-A ಬೆಳೆ, ಪ್ರತಿ ಹೊಲದ ಸಂಪೂರ್ಣ ವಿವರದೊಂದಿಗೆ.',
        kicker: 'ಟ್ರಕ್ ಹೊರಡುವ ಮುನ್ನ ಸಿಂಪಡಣೆ ದಾಖಲೆ, ತಾಪಮಾನ ಮತ್ತು ಸಾಗಣೆ ದೂರ ಪರಿಶೀಲಿಸಿ.',
        subtext:
          'APEDA ಮತ್ತು GlobalG.A.P. ಮಾನದಂಡದ ಟೊಮೆಟೊ, ಮೆಣಸಿನಕಾಯಿ, ಮಾವು, ಹತ್ತಿ ಮತ್ತು ಭತ್ತವನ್ನು QR ಫಾರ್ಮ್ ಪಾಸ್‌ಪೋರ್ಟ್‌ನೊಂದಿಗೆ FPO ಗಳಿಂದ ನೇರವಾಗಿ ಖರೀದಿಸಿ.',
        primaryCta: 'B2B ಟ್ರೇಸಬಿಲಿಟಿ ತೆರೆಯಿರಿ',
      },
      lender: {
        label: 'NBFC & ಬೆಳೆ ವಿಮೆ',
        headline: 'ಶೀತಲ ಗೃಹದ ದಾಸ್ತಾನು ಮತ್ತು ದೃಢೀಕೃತ ಹೊಲದ ದಾಖಲೆಗಳ ಆಧಾರದ ಮೇಲೆ ಸಾಲ ವಿತರಣೆ.',
        kicker: 'ಗೋದಾಮು ರಸೀದಿ, ಪಟ್ಟಾ ಪರಿಶೀಲನೆ ಮತ್ತು 5 ವರ್ಷಗಳ ಉಪಗ್ರಹ ಇತಿಹಾಸದ ಬೆಂಬಲ.',
        subtext:
          'KCC ಮತ್ತು 70% e-NWR ವೇರ್‌ಹೌಸ್ ರಸೀದಿ, PMFBY ಹವಾಮಾನ ಎಚ್ಚರಿಕೆ ಮತ್ತು ಮಣ್ಣು/NDVI ದಾಖಲೆಗಳನ್ನು ಒಂದೇ ಕಡೆ ಪರಿಶೀಲಿಸಿ.',
        primaryCta: 'ಫಾರ್ಮ್ ಪಾಸ್‌ಪೋರ್ಟ್ ಮತ್ತು ಕ್ರೆಡಿಟ್ ನೋಡಿ',
      },
      investor: {
        label: 'ಹೂಡಿಕೆದಾರ & ಪಾಲುದಾರ',
        headline: 'ಬೆಳೆ, ಸೌರ ವಿದ್ಯುತ್, 10 ಕಿ.ಮೀ ಶೀತಲ ಗೃಹ ಮತ್ತು ಎಸ್ಕ್ರೋ ಮೂಲಕ ಪ್ರತಿ ಎಕರೆಗೆ ನಾಲ್ಕು ಆದಾಯ ಮೂಲಗಳು.',
        kicker: '3.4x–4.2x ಫಿನ್‌ಟెక్ ಟೇಕ್-ರೇಟ್ · 280 ರೈತರು/ಕ್ಲಸ್ಟರ್ · ಭೂ ಒಡೆತನ ರೈತರಲ್ಲೇ',
        subtext:
          'ನಿಖರ ಬೆಳೆ ಲಾಭ, ಅಗ್ರಿವೋಲ್ಟಾಯಿಕ್ ಸೌರ ವಿದ್ಯುತ್, 10 ಕಿ.ಮೀ ಶೀತಲ ಗೃಹ ಸಂಗ್ರಹಣೆ ಮತ್ತು T+0 B2B UPI ಎಸ್ಕ್ರೋ ಒಂದೇ ವ್ಯವಸ್ಥೆಯಲ್ಲಿ ಸೇರಿವೆ.',
        primaryCta: 'ಹೂಡಿಕೆದಾರರ ಡೇಟಾ ರೂಮ್ ತೆರೆಯಿರಿ',
      },
    },
  },
};

export interface LocationCopy {
  badge: string;
  locateBtn: string;
  locatingBtn: string;
  gpsActive: string;
  ipActive: string;
  hubActive: string;
  nearestHubLabel: string;
  mandiLabel: string;
  distanceSuffix: string;
  coldVaultLabel: string;
  spraySafe: string;
  sprayCaution: string;
  schemesLabel: string;
  switchLangPrompt: string;
  switchLangBtn: string;
  readSummaryBtn: string;
}

export const LOCATION_COPY: Record<AppLang, LocationCopy> = {
  en: {
    badge: 'Hyper-Local Geo-Intelligence',
    locateBtn: 'Locate My Farm',
    locatingBtn: 'Locking GPS / Network...',
    gpsActive: 'GPS Pinpoint',
    ipActive: 'Region Auto-Lock',
    hubActive: 'Hub Selected',
    nearestHubLabel: 'Nearest RICE Hub',
    mandiLabel: 'Modal Mandi Price',
    distanceSuffix: 'km from field',
    coldVaultLabel: '10 km Solar Micro-Cold Ready',
    spraySafe: 'Spray Window Safe',
    sprayCaution: 'Check Wind / Rain Before Spray',
    schemesLabel: 'Active State & Central Schemes for Your Location',
    switchLangPrompt: 'Regional language detected for your state:',
    switchLangBtn: 'Switch Language',
    readSummaryBtn: 'Read Local Brief',
  },
  te: {
    badge: 'మీ ప్రాంతీయ ఫీల్డ్ ఇంటెలిజెన్స్',
    locateBtn: 'నా పొలాన్ని గుర్తించు',
    locatingBtn: 'లొకేషన్ తీసుకుంటోంది...',
    gpsActive: 'GPS ఖచ్చితత్వం',
    ipActive: 'ప్రాంతీయ ఆటో-లాక్',
    hubActive: 'ఎంచుకున్న హబ్',
    nearestHubLabel: 'సమీప RICE హబ్',
    mandiLabel: 'నేటి మండి ధర',
    distanceSuffix: 'కి.మీ. దూరం',
    coldVaultLabel: '10 కి.మీ. సోలార్ కోల్డ్ వాల్ట్ సిద్ధం',
    spraySafe: 'స్ప్రే చేయడానికి అనుకూల సమయం',
    sprayCaution: 'గాలి / వర్షం గమనించి స్ప్రే చేయండి',
    schemesLabel: 'మీ రాష్ట్రానికి వర్తించే ప్రభుత్వ పథకాలు',
    switchLangPrompt: 'మీ రాష్ట్రానికి అనువైన భాష:',
    switchLangBtn: 'భాష మార్చండి',
    readSummaryBtn: 'స్థానిక వివరాలు వినండి',
  },
  hi: {
    badge: 'हाइपर-लोकल फार्म जियो-इंटेलिजेंस',
    locateBtn: 'मेरा खेत खोजें (GPS)',
    locatingBtn: 'लोकेशन लॉक हो रही है...',
    gpsActive: 'GPS सटीक पिन',
    ipActive: 'क्षेत्रीय ऑटो-लॉक',
    hubActive: 'चयनित हब',
    nearestHubLabel: 'निकटतम RICE हब',
    mandiLabel: 'आज का मंडी भाव',
    distanceSuffix: 'किमी दूर',
    coldVaultLabel: '10 किमी सोलर कोल्ड-स्टोर उपलब्ध',
    spraySafe: 'छिड़काव के लिए सुरक्षित मौसम',
    sprayCaution: 'छिड़काव से पहले हवा/बारिश जांचें',
    schemesLabel: 'आपके राज्य की सक्रिय किसान योजनाएं',
    switchLangPrompt: 'आपके राज्य की सुझाई गई भाषा:',
    switchLangBtn: 'भाषा बदलें',
    readSummaryBtn: 'स्थानीय जानकारी सुनें',
  },
  ta: {
    badge: 'உள்ளூர் பண்ணை புவி-நுண்ணறிவு',
    locateBtn: 'என் நிலத்தை கண்டறி (GPS)',
    locatingBtn: 'இருப்பிடம் கண்டறிகிறது...',
    gpsActive: 'GPS துல்லியம்',
    ipActive: 'மண்டல இணைப்பு',
    hubActive: 'தேர்ந்தெடுத்த மையம்',
    nearestHubLabel: 'அருகிலுள்ள RICE மையம்',
    mandiLabel: 'இன்றைய மண்டி விலை',
    distanceSuffix: 'கி.மீ தொலைவில்',
    coldVaultLabel: '10 கி.மீ சூரிய குளிர்பதன கிடங்கு தயார்',
    spraySafe: 'தெளிப்புக்கு ஏற்ற வானிலை',
    sprayCaution: 'தெளிப்புக்கு முன் காற்று/மழை சரிபார்க்கவும்',
    schemesLabel: 'உங்கள் மாநிலத்திற்கான செயலில் உள்ள அரசு திட்டங்கள்',
    switchLangPrompt: 'உங்கள் மாநில மொழி பரிந்துரை:',
    switchLangBtn: 'மொழியை மாற்று',
    readSummaryBtn: 'உள்ளூர் சுருக்கம் கேட்க',
  },
  kn: {
    badge: 'ಸ್ಥಳೀಯ ಕೃಷಿ ಭೂ-ಬುದ್ಧಿಮತ್ತೆ',
    locateBtn: 'ನನ್ನ ಹೊಲ ಗುರುತಿಸಿ (GPS)',
    locatingBtn: 'ಸ್ಥಳ ಪಡೆಯುತ್ತಿದೆ...',
    gpsActive: 'GPS ನಿಖರತೆ',
    ipActive: 'ಪ್ರಾದೇಶಿಕ ಸಂಪರ್ಕ',
    hubActive: 'ಆಯ್ಕೆ ಮಾಡಿದ ಹಬ್',
    nearestHubLabel: 'ಹತ್ತಿರದ RICE ಹಬ್',
    mandiLabel: 'ಇಂದಿನ ಮಂಡಿ ದರ',
    distanceSuffix: 'ಕಿ.ಮೀ ದೂರ',
    coldVaultLabel: '10 ಕಿ.ಮೀ ಸೌರ ಶೀತಲ ಗೃಹ ಸಿದ್ಧ',
    spraySafe: 'ಸಿಂಪಡಣೆಗೆ ಸುರಕ್ಷಿತ ಹವಾಮಾನ',
    sprayCaution: 'ಸಿಂಪಡಣೆ ಮುನ್ನ ಗಾಳಿ/ಮಳೆ ಗಮನಿಸಿ',
    schemesLabel: 'ನಿಮ್ಮ ರಾಜ್ಯದ ಸಕ್ರಿಯ ರೈತ ಯೋಜನೆಗಳು',
    switchLangPrompt: 'ನಿಮ್ಮ ರಾಜ್ಯಕ್ಕೆ ಸೂಕ್ತ ಭಾಷೆ:',
    switchLangBtn: 'ಭಾಷೆ ಬದಲಿಸಿ',
    readSummaryBtn: 'ಸ್ಥಳೀಯ ವಿವರ ಕೇಳಿ',
  },
};

export interface A11yCopy {
  title: string;
  subtitle: string;
  textSize: string;
  highContrast: string;
  reducedMotion: string;
  readingComfort: string;
  readPage: string;
  stopReading: string;
  reset: string;
}

export const A11Y_COPY: Record<AppLang, A11yCopy> = {
  en: {
    title: 'Accessibility Controls',
    subtitle: 'WCAG AA contrast, comfortable spacing & voice readout',
    textSize: 'Text Size',
    highContrast: 'High Contrast',
    reducedMotion: 'Reduce Motion',
    readingComfort: 'Comfort Spacing',
    readPage: 'Read Active Brief Aloud',
    stopReading: 'Stop Voice Readout',
    reset: 'Reset Defaults',
  },
  te: {
    title: 'సౌలభ్య నియంత్రణలు (A11y)',
    subtitle: 'పెద్ద అక్షరాలు, హై కాంట్రాస్ట్ & తెలుగు వాయిస్ పఠనం',
    textSize: 'అక్షరాల పరిమాణం',
    highContrast: 'హై కాంట్రాస్ట్',
    reducedMotion: 'తక్కువ కదలిక',
    readingComfort: 'విశాలమైన అక్షరాలు',
    readPage: 'సలహాను బిగ్గరగా చదవండి',
    stopReading: 'వాయిస్ ఆపండి',
    reset: 'సాధారణ స్థితికి',
  },
  hi: {
    title: 'सुगम्यता नियंत्रण (A11y)',
    subtitle: 'बड़े अक्षर, हाई कॉन्ट्रास्ट और हिन्दी आवाज़ में सलाह',
    textSize: 'अक्षर का आकार',
    highContrast: 'हाई कॉन्ट्रास्ट',
    reducedMotion: 'कम एनीमेशन',
    readingComfort: 'आरामदायक दूरी',
    readPage: 'सलाह ज़ोर से सुनें',
    stopReading: 'आवाज़ रोकें',
    reset: 'डिफ़ॉल्ट रीसेट करें',
  },
  ta: {
    title: 'அணுகல் கட்டுப்பாடுகள் (A11y)',
    subtitle: 'பெரிய எழுத்து, அதிக மாறுபாடு & தமிழ் குரல் வாசிப்பு',
    textSize: 'எழுத்து அளவு',
    highContrast: 'அதிக மாறுபாடு',
    reducedMotion: 'குறைந்த இயக்கம்',
    readingComfort: 'எளிய வாசிப்பு இடைவெளி',
    readPage: 'ஆலோசனையை சத்தமாகக் கேட்கவும்',
    stopReading: 'குரலை நிறுத்து',
    reset: 'இயல்புநிலைக்கு மீட்டமை',
  },
  kn: {
    title: 'ಪ್ರವೇಶ ನಿಯಂತ್ರಣಗಳು (A11y)',
    subtitle: 'ದೊಡ್ಡ ಅಕ್ಷರ, ಹೈ ಕಾಂಟ್ರಾಸ್ಟ್ ಮತ್ತು ಕನ್ನಡ ಧ್ವನಿ ಓದು',
    textSize: 'ಅಕ್ಷರ ಗಾತ್ರ',
    highContrast: 'ಹೈ ಕಾಂಟ್ರಾಸ್ಟ್',
    reducedMotion: 'ಕಡಿಮೆ ಚಲನೆ',
    readingComfort: 'ಆರಾಮದಾಯಕ ಅಂತರ',
    readPage: 'ಸಲಹೆಯನ್ನು ಗಟ್ಟಿಯಾಗಿ ಕೇಳಿ',
    stopReading: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
    reset: 'ಡೀಫಾಲ್ಟ್ ಮರುಹೊಂದಿಸಿ',
  },
};

export interface MobileAppCopy {
  personas: Record<'farmer' | 'fpo' | 'b2b', string>;
  farmerTabs: {
    home: string;
    scan: string;
    khata: string;
    finance: string;
    services: string;
  };
}

export const MOBILE_APP_COPY: Record<AppLang, MobileAppCopy> = {
  en: {
    personas: { farmer: 'Farmer App', fpo: 'FPO Admin', b2b: 'B2B Terminal' },
    farmerTabs: { home: 'Home', scan: 'Doctor', khata: 'Khata', finance: 'Credit', services: 'Services' },
  },
  te: {
    personas: { farmer: 'రైతు యాప్', fpo: 'FPO మేనేజర్', b2b: 'B2B టెర్మినల్' },
    farmerTabs: { home: 'హోమ్', scan: 'వైద్యం', khata: 'ఖాతా', finance: 'రుణం', services: 'సేవలు' },
  },
  hi: {
    personas: { farmer: 'किसान ऐप', fpo: 'FPO एडमिन', b2b: 'B2B टर्मिनल' },
    farmerTabs: { home: 'होम', scan: 'डॉक्टर', khata: 'खाता', finance: 'लोन', services: 'सेवाएं' },
  },
  ta: {
    personas: { farmer: 'விவசாயி', fpo: 'FPO நிர்வாகம்', b2b: 'B2B வர்த்தகம்' },
    farmerTabs: { home: 'முகப்பு', scan: 'மருத்துவர்', khata: 'கணக்கு', finance: 'கடன்', services: 'சேவைகள்' },
  },
  kn: {
    personas: { farmer: 'ರೈತ ಆ್ಯಪ್', fpo: 'FPO ಆಡಳಿತ', b2b: 'B2B ಟರ್ಮಿನಲ್' },
    farmerTabs: { home: 'ಮುಖಪುಟ', scan: 'ವೈದ್ಯ', khata: 'ಖಾತಾ', finance: 'ಸಾಲ', services: 'ಸೇವೆಗಳು' },
  },
};
