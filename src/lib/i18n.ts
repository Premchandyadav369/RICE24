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
    zoneBadge: 'All 15 ICAR Agro-Climatic Zones · Revolutionizing Indian Agriculture · Zero Middleman Blindness',
    superAppCta: 'Mobile SuperApp & B2B',
    investorCta: 'Investor Data Room',
    twinCta: '6-Reality Digital Twin',
    readAloudLabel: 'Listen to overview',
    personas: {
      farmer: {
        label: 'Farmer & FPO',
        headline: 'Stop gambling with your harvest. Own every drop to final rupee.',
        kicker: '60-Second Voice Wedge · 10 km Solar Micro-Cold · 70% Instant WHR Cash.',
        subtext:
          'Live satellite ET0 irrigation, AI leaf & pest doctor, solar micro-cold storage, and instant T+0 UPI escrow settlement—built as a rural System of Action in 5 Indian languages.',
        primaryCta: 'Explore Live Platform',
      },
      buyer: {
        label: 'B2B & Export Buyer',
        headline: 'Farm-fresh Grade-A lots. Zero blind spots from soil to port.',
        kicker: 'Audit every spray, chill curve, and route kilometer before the truck leaves.',
        subtext:
          'Source APEDA & GlobalG.A.P.-aligned Tomato, Chilli, Mango, Cotton & Paddy directly from FPO clusters with QR Farm Passports and live haulage telemetry.',
        primaryCta: 'Open B2B & Traceability Desk',
      },
      lender: {
        label: 'NBFC & Insurer',
        headline: 'Underwrite live crops & stored crates, not dusty guesswork.',
        kicker: 'Turn invisible rural plots into verifiable, bank-grade balance sheets.',
        subtext:
          'Verify KCC & 70% Warehouse Receipt (WHR) collateral, PMFBY stress triggers, and multi-season soil/NDVI history inside one live dossier.',
        primaryCta: 'Inspect Farm Passport & Credit',
      },
      investor: {
        label: 'Investor & Partner',
        headline: 'The Operating System for Rural Acreage & Embedded Agrifintech.',
        kicker: '3.4x–4.2x Fintech Take Rate · 280 Farms/Cluster · Zero Title Alienation.',
        subtext:
          'Four compounding cashflows on every pooled acre: precision crop margin, elevated agrivoltaic solar, 10 km micro-cold WHR arbitrage, and T+0 B2B UPI escrow.',
        primaryCta: 'Open Investor Data Room',
      },
    },
  },
  te: {
    zoneBadge: '15 ICAR జోన్లు · భారత వ్యవసాయ విప్లవ OS · రైతు చేతికే అసలైన మండి & ఫిన్‌టెక్ బలం',
    superAppCta: 'పాకెట్ సూపర్-యాప్ డెమో',
    investorCta: 'ఇన్వెస్టర్ డేటా రూమ్',
    twinCta: '6-రియాలిటీ డిజిటల్ ట్విన్',
    readAloudLabel: 'సారాంశాన్ని వినండి',
    personas: {
      farmer: {
        label: 'రైతు & FPO',
        headline: 'వాతావరణం, మండి ధరలతో జూదం ఆపండి — ప్రతి ఎకరా లాభం మీ చేతిలో.',
        kicker: '60-సెకన్ల వాయిస్ వెడ్జ్ · 10 కి.మీ. సోలార్ శీతల నిల్వ · 70% తక్షణ WHR రుణం.',
        subtext:
          'ఉపగ్రహ ET0 నీటిపారుదల, AI ఆకు & పురుగుల వైద్యం, సోలార్ శీతల నిల్వ మరియు T+0 UPI ఎస్క్రో చెల్లింపులు — అన్నీ 5 భారతీయ భాషల్లో ఒక్క వేదికలో.',
        primaryCta: 'లైవ్ ప్లాట్‌ఫామ్ చూడండి',
      },
      buyer: {
        label: 'B2B & ఎగుమతి కొనుగోలుదారు',
        headline: 'పొలం నుండి ఎగుమతి వరకు 100% నమ్మకం — నేరుగా FPOల నుండి గ్రేడ్-A పంట.',
        kicker: 'ప్రతి స్ప్రే చరిత్ర, కోల్డ్-చైన్ మరియు రవాణా వివరాలతో ఖచ్చితమైన సేకరణ.',
        subtext:
          'APEDA & GlobalG.A.P. ప్రమాణాలు, శీతల గది టెలిమెట్రీ మరియు QR పాస్‌పోర్ట్‌తో FPO క్లస్టర్ల నుండి నేరుగా నాణ్యమైన పంటను సేకరించండి.',
        primaryCta: 'B2B & ట్రేసబిలిటీ తెరవండి',
      },
      lender: {
        label: 'NBFC & పంట బీమా',
        headline: 'అంచనాలతో కాదు — లైవ్ మట్టి, పంట మరియు కోల్డ్-స్టోర్ ఆధారంగా రుణాలు.',
        kicker: 'చిన్న రైతుల పొలాలను బ్యాంకు ఆధారిత డిజిటల్ ఫార్మ్ పాస్‌పోర్ట్‌లుగా మార్చండి.',
        subtext:
          'KCC & 70% వేర్‌హౌస్ రసీదు (WHR) అర్హత, PMFBY వాతావరణ హెచ్చరికలు మరియు మట్టి/NDVI చరిత్రను క్షణాల్లో ధృవీకరించండి.',
        primaryCta: 'ఫార్మ్ పాస్‌పోర్ట్ పరిశీలించండి',
      },
      investor: {
        label: 'ఇన్వెస్టర్ & భాగస్వామి',
        headline: 'భారతీయ గ్రామీణ వ్యవసాయానికి ఆపరేటింగ్ సిస్టమ్ + ఫిన్‌టెక్ మౌలిక వసతులు.',
        kicker: '3.4x–4.2x ఫిన్‌టెక్ టేక్-రేట్ · 280 రైతు క్లస్టర్లు · భూమి యాజమాన్య భద్రత.',
        subtext:
          'ప్రతి ఎకరాలో నాలుగు ఆదాయ వనరులు: ఆధునిక పంట దిగుబడి, సోలార్ శక్తి, కోల్డ్-స్టోర్ ఆర్బిట్రేజ్ మరియు డిజిటల్ B2B ఎస్క్రో.',
        primaryCta: 'ఇన్వెస్టర్ డేటా రూమ్ తెరవండి',
      },
    },
  },
  hi: {
    zoneBadge: 'सभी 15 ICAR कृषि-जलवायु क्षेत्र · भारतीय कृषि का ऑपरेटिंग सिस्टम · शून्य बिचौलिया अंधेरा',
    superAppCta: 'मोबाइल सुपर-ऐप और B2B',
    investorCta: 'निवेशक डेटा रूम',
    twinCta: '6-रियलिटी डिजिटल ट्विन',
    readAloudLabel: 'सारांश सुनें',
    personas: {
      farmer: {
        label: 'किसान और FPO',
        headline: 'मौसम और मंडी भाव का जुआ बंद करें — हर एकड़ मुनाफा अपने हाथ में रखें।',
        kicker: '60-सेकंड वॉइस वेज · 10 किमी सोलर कोल्ड-स्टोरेज · 70% तुरंत WHR नकद।',
        subtext:
          'लाइव सैटेलाइट ET0 सिंचाई, AI पत्ती व कीट डॉक्टर, सोलर माइक्रो-कोल्ड स्टोरेज और तुरंत T+0 UPI एस्क्रो भुगतान — 5 भारतीय भाषाओं में।',
        primaryCta: 'लाइव प्लेटफॉर्म देखें',
      },
      buyer: {
        label: 'B2B और एक्सपोर्ट खरीदार',
        headline: 'खेत से बंदरगाह तक 100% पारदर्शी ग्रेड-A फसल।',
        kicker: 'ट्रक निकलने से पहले हर स्प्रे, कूलिंग कर्व और रूट किमी की जांच करें।',
        subtext:
          'APEDA और GlobalG.A.P. मानकों के साथ टमाटर, मिर्च, आम, कपास और धान सीधे FPO क्लस्टर से QR फार्म पासपोर्ट के साथ खरीदें।',
        primaryCta: 'B2B और ट्रेसबिलिटी डेस्क खोलें',
      },
      lender: {
        label: 'NBFC और फसल बीमा',
        headline: 'अंदाज़े पर नहीं — लाइव फसल और कोल्ड-स्टोर क्रेट पर ऋण दें।',
        kicker: 'छोटे खेतों को बैंक-ग्रेड डिजिटल बैलेंस शीट में बदलें।',
        subtext:
          'KCC व 70% वेयरहाउस रसीद (WHR) गारंटी, PMFBY मौसम ट्रिगर और मिट्टी/NDVI इतिहास को एक लाइव डोज़ियर में सत्यापित करें।',
        primaryCta: 'फार्म पासपोर्ट और क्रेडिट जांचें',
      },
      investor: {
        label: 'निवेशक और साझेदार',
        headline: 'भारतीय ग्रामीण कृषि और एम्बेडेड एग्रीफिनटेक का ऑपरेटिंग सिस्टम।',
        kicker: '3.4x–4.2x फिनटेक टेक-रेट · 280 किसान/क्लस्टर · ज़मीन का मालिकाना सुरक्षित।',
        subtext:
          'हर एकड़ से चार कमाई: सटीक फसल मार्जिन, एग्रीवोल्टाइक सोलर, 10 किमी कोल्ड-स्टोर आर्बिट्राज और T+0 B2B UPI एस्क्रो।',
        primaryCta: 'निवेशक डेटा रूम खोलें',
      },
    },
  },
  ta: {
    zoneBadge: '15 ICAR வேளாண் மண்டலங்கள் · இந்திய வேளாண் புரட்சி OS · இடைத்தரகர் இல்லா வெளிப்படைத்தன்மை',
    superAppCta: 'சூப்பர்-ஆப் & B2B டெமோ',
    investorCta: 'முதலீட்டாளர் அறை',
    twinCta: 'டிஜிட்டல் ட்வின்',
    readAloudLabel: 'சுருக்கத்தைக் கேளுங்கள்',
    personas: {
      farmer: {
        label: 'விவசாயி & FPO',
        headline: 'மழை, மண்டி விலை சூதாட்டத்தை நிறுத்துங்கள் — ஒவ்வொரு ஏக்கர் லாபமும் உங்கள் கையில்.',
        kicker: '60-வினாடி குரல் உதவி · 10 கி.மீ சூரிய குளிர்பதன கிடங்கு · 70% உடனடி WHR கடன்.',
        subtext:
          'செயற்கைக்கோள் ET0 நீர்ப்பாசனம், AI இலை நோய் மருத்துவர், சூரிய குளிர்பதன சேமிப்பு மற்றும் T+0 UPI உடனடி பணப்பட்டுவாடா — 5 மொழிகளில்.',
        primaryCta: 'நேரடி தளத்தைக் காண்க',
      },
      buyer: {
        label: 'B2B & ஏற்றுமதி வாங்குபவர்',
        headline: 'வயலில் இருந்து துறைமுகம் வரை தரமான Grade-A விளைபொருட்கள்.',
        kicker: 'வண்டி புறப்படும் முன் ஒவ்வொரு தெளிப்பு மற்றும் குளிர்பதன பதிவையும் சரிபார்க்கவும்.',
        subtext:
          'APEDA & GlobalG.A.P. தரத்தில் தக்காளி, மிளகாய், மாம்பழம், பருத்தி மற்றும் நெல் ஆகியவற்றை QR பண்ணை பாஸ்போர்ட்டுடன் FPO குழுக்களிடம் நேரடியாக வாங்குங்கள்.',
        primaryCta: 'B2B டிரேசபிலிட்டி திறக்கவும்',
      },
      lender: {
        label: 'NBFC & பயிர் காப்பீடு',
        headline: 'ஊகத்தின் அடிப்படையில் அல்ல — நேரடி பயிர் & குளிர்பதன இருப்பின் மீது கடன் வழங்கவும்.',
        kicker: 'சிறு விவசாய நிலங்களை வங்கி தர டிஜிட்டல் கணக்குகளாக மாற்றுங்கள்.',
        subtext:
          'KCC மற்றும் 70% கிடங்கு ரசீது (WHR) பிணையம், PMFBY வானிலை எச்சரிக்கை மற்றும் மண்/NDVI வரலாற்றை உடனே சரிபார்க்கவும்.',
        primaryCta: 'பண்ணை பாஸ்போர்ட் & கடன் பார்க்க',
      },
      investor: {
        label: 'முதலீட்டாளர் & கூட்டாளர்',
        headline: 'இந்திய கிராமப்புற வேளாண்மைக்கான இயங்குதளம் & ஃபின்டெக் கட்டமைப்பு.',
        kicker: '3.4x–4.2x ஃபின்டெக் வருவாய் · 280 பண்ணைகள்/கிளஸ்டர் · நில உரிமை பாதுகாப்பு.',
        subtext:
          'ஒரு ஏக்கரில் நான்கு வருமான வழிகள்: நவீன பயிர் லாபம், சூரிய மின்சக்தி, குளிர்பதன சேமிப்பு லாபம் மற்றும் T+0 B2B UPI.',
        primaryCta: 'முதலீட்டாளர் தரவு அறை திறக்க',
      },
    },
  },
  kn: {
    zoneBadge: '15 ICAR ಕೃಷಿ ವಲಯಗಳು · ಭಾರತೀಯ ಕೃಷಿ ಕ್ರಾಂತಿ OS · ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದ ನೇರ ಮಾರುಕಟ್ಟೆ',
    superAppCta: 'ಮೊಬೈಲ್ ಸೂಪರ್-ಆ್ಯಪ್ & B2B',
    investorCta: 'ಹೂಡಿಕೆದಾರರ ಡೇಟಾ ರೂಮ್',
    twinCta: 'ಡಿಜಿಟಲ್ ಟ್ವಿನ್',
    readAloudLabel: 'ಸಾರಾಂಶ ಕೇಳಿ',
    personas: {
      farmer: {
        label: 'ರೈತ & FPO',
        headline: 'ಮಳೆ ಮತ್ತು ಮಂಡಿ ಬೆಲೆಯ ಜೂಜಾಟ ನಿಲ್ಲಿಸಿ — ಪ್ರತಿ ಎಕರೆ ಲಾಭ ನಿಮ್ಮ ಕೈಯಲ್ಲಿ.',
        kicker: '60-ಸೆಕೆಂಡ್ ಧ್ವನಿ ಸಹಾಯ · 10 ಕಿ.ಮೀ ಸೌರ ಶೀತಲ ಗೃಹ · 70% ತಕ್ಷಣದ WHR ನಗದು.',
        subtext:
          'ಉಪಗ್ರಹ ET0 ನೀರಾವರಿ, AI ಎಲೆ ಮತ್ತು ಕೀಟ ವೈದ್ಯ, ಸೌರ ಶೀತಲ ಸಂಗ್ರಹಣೆ ಮತ್ತು T+0 UPI ಎಸ್ಕ್ರೋ ಪಾವತಿ — 5 ಭಾರತೀಯ ಭಾಷೆಗಳಲ್ಲಿ.',
        primaryCta: 'ಲೈವ್ ವೇದಿಕೆ ನೋಡಿ',
      },
      buyer: {
        label: 'B2B & ರಫ್ತು ಖರೀದಿದಾರ',
        headline: 'ಹೊಲದಿಂದ ಬಂದರಿನವರೆಗೆ ಶುದ್ಧ Grade-A ಬೆಳೆ. 100% ಪಾರದರ್ಶಕತೆ.',
        kicker: 'ಟ್ರಕ್ ಹೊರಡುವ ಮೊದಲು ಪ್ರತಿ ಸಿಂಪಡಣೆ, ತಾಪಮಾನ ಮತ್ತು ಸಾಗಣೆ ವಿವರ ಪರಿಶೀಲಿಸಿ.',
        subtext:
          'APEDA ಮತ್ತು GlobalG.A.P. ಪ್ರಮಾಣಿತ ಟೊಮೆಟೊ, ಮೆಣಸಿನಕಾಯಿ, ಮಾವು, ಹತ್ತಿ ಮತ್ತು ಭತ್ತವನ್ನು QR ಫಾರ್ಮ್ ಪಾಸ್‌ಪೋರ್ಟ್‌ನೊಂದಿಗೆ FPO ಗಳಿಂದ ನೇರವಾಗಿ ಖರೀದಿಸಿ.',
        primaryCta: 'B2B ಟ್ರೇಸಬಿಲಿಟಿ ತೆರೆಯಿರಿ',
      },
      lender: {
        label: 'NBFC & ಬೆಳೆ ವಿಮೆ',
        headline: 'ಅಂದಾಜಿನ ಮೇಲೆ ಅಲ್ಲ — ನೇರ ಬೆಳೆ ಮತ್ತು ಶೀತಲ ಗೃಹದ ದಾಸ್ತಾನು ಆಧರಿಸಿ ಸಾಲ ನೀಡಿ.',
        kicker: 'ಸಣ್ಣ ರೈತರ ಜಮೀನನ್ನು ಬ್ಯಾಂಕ್ ದರ್ಜೆಯ ಡಿಜಿಟಲ್ ಬ್ಯಾಲೆನ್ಸ್ ಶೀಟ್ ಆಗಿ ಬದಲಾಯಿಸಿ.',
        subtext:
          'KCC ಮತ್ತು 70% ವೇರ್‌ಹೌಸ್ ರಸೀದಿ (WHR) ಭದ್ರತೆ, PMFBY ಹವಾಮಾನ ಎಚ್ಚರಿಕೆ ಮತ್ತು ಮಣ್ಣು/NDVI ಇತಿಹಾಸವನ್ನು ತಕ್ಷಣ ಪರಿಶೀಲಿಸಿ.',
        primaryCta: 'ಫಾರ್ಮ್ ಪಾಸ್‌ಪೋರ್ಟ್ ಮತ್ತು ಕ್ರೆಡಿಟ್ ನೋಡಿ',
      },
      investor: {
        label: 'ಹೂಡಿಕೆದಾರ & ಪಾಲುದಾರ',
        headline: 'ಭಾರತೀಯ ಗ್ರಾಮೀಣ ಕೃಷಿ ಮತ್ತು ಎಂಬೆಡೆಡ್ ಅಗ್ರಿಫಿನ್‌ಟೆಕ್ ಆಪರೇಟಿಂಗ್ ಸಿಸ್ಟಮ್.',
        kicker: '3.4x–4.2x ಫಿನ್‌ಟೆಕ್ ಟೇಕ್-ರೇಟ್ · 280 ರೈತರು/ಕ್ಲಸ್ಟರ್ · ಭೂ ಒಡೆತನ ಸುರಕ್ಷಿತ.',
        subtext:
          'ಒಂದು ಎಕರೆಯಲ್ಲಿ ನಾಲ್ಕು ಆದಾಯ ಮೂಲಗಳು: ನಿಖರ ಬೆಳೆ ಲಾಭ, ಸೌರ ವಿದ್ಯುತ್, 10 ಕಿ.ಮೀ ಶೀತಲ ಗೃಹ ಲಾಭ ಮತ್ತು T+0 B2B UPI ಪಾವತಿ.',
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
  readPage: string;
  stopReading: string;
  reset: string;
}

export const A11Y_COPY: Record<AppLang, A11yCopy> = {
  en: {
    title: 'Accessibility Controls',
    subtitle: 'WCAG AA contrast, scalable rural typography & voice readout',
    textSize: 'Text Size',
    highContrast: 'High Contrast',
    reducedMotion: 'Reduce Motion',
    readPage: 'Read Plot Advisory Aloud',
    stopReading: 'Stop Voice Readout',
    reset: 'Reset Defaults',
  },
  te: {
    title: 'సౌలభ్య నియంత్రణలు (A11y)',
    subtitle: 'పెద్ద అక్షరాలు, హై కాంట్రాస్ట్ & తెలుగు వాయిస్ పఠనం',
    textSize: 'అక్షరాల పరిమాణం',
    highContrast: 'హై కాంట్రాస్ట్',
    reducedMotion: 'తక్కువ కదలిక',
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
