
'use client';

import React, { createContext, useState, ReactNode } from 'react';

type Language = 'en' | 'hi' | 'te';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
});

interface LanguageProviderProps {
  children: ReactNode;
}

export const translations = {
    en: {
        heroTitle: "Adopt a Crop, Empower a Farmer",
        heroSubtitle: "Join AgriAdopt to directly support rural farmers. Your sponsorship helps provide essential resources, fostering sustainable agriculture and empowering communities.",
        exploreCrops: "Explore Crops",
        learnMore: "Learn More",
        howItWorksTitle: "How It Works",
        howItWorksSubtitle: "A simple path to make a meaningful difference in just four steps.",
        step1Title: "Choose Your Crop",
        step1Description: "Browse our catalog and connect with a farmer’s story.",
        step2Title: "Support the Farmer",
        step2Description: "Your adoption provides vital resources for the upcoming season.",
        step3Title: "Track the Growth",
        step3Description: "Receive real-time updates and photos from the field.",
        step4Title: "Share the Harvest",
        step4Description: "Choose to receive a sample or donate your share to the community.",
        whyChooseTitle: "Why Choose AgriAdopt?",
        whyChooseSubtitle: "We bridge the gap between conscientious consumers and hardworking farmers.",
        feature1Title: "Direct Support",
        feature1Description: "Your funds go directly to the farmers, providing them with the financial stability to grow and thrive.",
        feature2Title: "Transparent Impact",
        feature2Description: "Follow your crop's journey from seed to harvest with updates and see the tangible impact of your support.",
        feature3Title: "Community Focused",
        feature3Description: "By supporting a farmer, you are helping to strengthen local economies and promote sustainable agriculture.",
        meetFarmersTitle: "Meet Our Farmers",
        meetFarmersSubtitle: "The heart and soul of our platform. Read their stories and discover the crops they cultivate with passion.",
        meetAllFarmers: "Meet All Farmers & View Crops",
        ourMissionTitle: "Our Mission",
        ourMissionDescription1: "AgriAdopt was founded on a simple idea: to cultivate connections between the people who grow our food and the people who consume it. We believe in a world where every farmer has the resources they need to flourish and every consumer can play a direct role in building a more sustainable and equitable food system.",
        ourMissionDescription2: "We are more than a platform; we are a community dedicated to positive change, one crop at a time.",
        newsletterTitle: "Stay in the Loop",
        newsletterSubtitle: "Subscribe to our newsletter for the latest updates, farmer stories, and new crop listings.",
        newsletterPlaceholder: "Enter your email",
        subscribe: "Subscribe",
        loginTitle: "Sign in to your account",
        loginSubtitlePre: "Or ",
        loginSubtitleLink: "start your journey with us",
        cardTitle: "Welcome Back!",
        cardDescription: "Enter your credentials to access your dashboard.",
        emailLabel: "Email address",
        passwordLabel: "Password",
        forgotPassword: "Forgot your password?",
        signInButton: "Sign in",
    },
    hi: {
        heroTitle: "एक फसल अपनाएं, एक किसान को सशक्त बनाएं",
        heroSubtitle: "ग्रामीण किसानों का सीधे समर्थन करने के लिए एग्रीएडॉप्ट से जुड़ें। आपकी प्रायोजकता आवश्यक संसाधन प्रदान करने में मदद करती है, स्थायी कृषि को बढ़ावा देती है और समुदायों को सशक्त बनाती है।",
        exploreCrops: "फसलें देखें",
        learnMore: " और जानें",
        howItWorksTitle: "यह कैसे काम करता है",
        howItWorksSubtitle: "केवल चार चरणों में एक सार्थक अंतर लाने का एक सरल मार्ग।",
        step1Title: "अपनी फसल चुनें",
        step1Description: "हमारी सूची ब्राउज़ करें और एक किसान की कहानी से जुड़ें।",
        step2Title: "किसान का समर्थन करें",
        step2Description: "आपका गोद लेना आगामी सीजन के लिए महत्वपूर्ण संसाधन प्रदान करता है।",
        step3Title: "विकास को ट्रैक करें",
        step3Description: "खेत से वास्तविक समय के अपडेट और तस्वीरें प्राप्त करें।",
        step4Title: "फसल साझा करें",
        step4Description: "एक नमूना प्राप्त करना चुनें या अपना हिस्सा समुदाय को दान करें।",
        whyChooseTitle: "एग्रीएडॉप्ट क्यों चुनें?",
        whyChooseSubtitle: "हम कर्तव्यनिष्ठ उपभोक्ताओं और मेहनती किसानों के बीच की खाई को पाटते हैं।",
        feature1Title: "प्रत्यक्ष समर्थन",
        feature1Description: "आपका धन सीधे किसानों तक जाता है, जिससे उन्हें बढ़ने और पनपने के लिए वित्तीय स्थिरता मिलती है।",
        feature2Title: "पारदर्शी प्रभाव",
        feature2Description: "बीज से फसल तक अपनी फसल की यात्रा का पालन करें और अपने समर्थन के ठोस प्रभाव को देखें।",
        feature3Title: "समुदाय केंद्रित",
        feature3Description: "एक किसान का समर्थन करके, आप स्थानीय अर्थव्यवस्थाओं को मजबूत करने और स्थायी कृषि को बढ़ावा देने में मदद कर रहे हैं।",
        meetFarmersTitle: "हमारे किसानों से मिलें",
        meetFarmersSubtitle: "हमारे मंच का दिल और आत्मा। उनकी कहानियाँ पढ़ें और उन फसलों की खोज करें जिन्हें वे जुनून से उगाते हैं।",
        meetAllFarmers: "सभी किसानों से मिलें और फसलें देखें",
        ourMissionTitle: "हमारा विशेष कार्य",
        ourMissionDescription1: "एग्रीएडॉप्ट की स्थापना एक साधारण विचार पर हुई थी: जो लोग हमारा भोजन उगाते हैं और जो लोग इसका उपभोग करते हैं, उनके बीच संबंध विकसित करना। हम एक ऐसी दुनिया में विश्वास करते हैं जहां हर किसान के पास फलने-फूलने के लिए आवश्यक संसाधन हों और हर उपभोक्ता अधिक टिकाऊ और न्यायसंगत खाद्य प्रणाली के निर्माण में सीधी भूमिका निभा सके।",
        ourMissionDescription2: "हम एक मंच से बढ़कर हैं; हम एक समय में एक फसल, सकारात्मक बदलाव के लिए समर्पित एक समुदाय हैं।",
        newsletterTitle: "सूचित रहें",
        newsletterSubtitle: "नवीनतम अपडेट, किसान कहानियों और नई फसल लिस्टिंग के लिए हमारे न्यूज़लेटर की सदस्यता लें।",
        newsletterPlaceholder: "अपना ईमेल दर्ज करें",
        subscribe: "सदस्यता लें",
        loginTitle: "अपने खाते में साइन इन करें",
        loginSubtitlePre: "या ",
        loginSubtitleLink: "हमारे साथ अपनी यात्रा शुरू करें",
        cardTitle: "वापసీ पर स्वागत है!",
        cardDescription: "अपने डैशबोर्ड तक पहुंचने के लिए अपनी क्रेडेंशियल दर्ज करें।",
        emailLabel: "ईमेल पता",
        passwordLabel: "पासवर्ड",
        forgotPassword: "क्या आप अपना पासवर्ड भूल गए?",
        signInButton: "साइन इन करें",
    },
    te: {
        heroTitle: "పంటను దత్తత తీసుకోండి, రైతును శక్తివంతం చేయండి",
        heroSubtitle: "గ్రామీణ రైతులకు నేరుగా మద్దతు ఇవ్వడానికి అగ్రిఅడాప్ట్‌లో చేరండి. మీ స్పాన్సర్‌షిప్ అవసరమైన వనరులను అందించడంలో సహాయపడుతుంది, స్థిరమైన వ్యవసాయాన్ని ప్రోత్సహిస్తుంది మరియు సంఘాలను శక్తివంతం చేస్తుంది.",
        exploreCrops: "పంటలను అన్వేషించండి",
        learnMore: "మరింత తెలుసుకోండి",
        howItWorksTitle: "ఇది ఎలా పని చేస్తుంది",
        howItWorksSubtitle: "కేవలం నాలుగు దశల్లో ఒక అర్ధవంతమైన మార్పును తీసుకురావడానికి ఒక సులభమైన మార్గం.",
        step1Title: "మీ పంటను ఎంచుకోండి",
        step1Description: "మా కేటలాగ్‌ను బ్రౌజ్ చేయండి మరియు ఒక రైతు కథతో కనెక్ట్ అవ్వండి.",
        step2Title: "రైతుకు మద్దతు ఇవ్వండి",
        step2Description: "మీ దత్తత రాబోయే సీజన్‌కు కీలకమైన వనరులను అందిస్తుంది.",
        step3Title: "వృద్ధిని ట్రాక్ చేయండి",
        step3Description: "పొలం నుండి వాస్తవ-సమయ నవీకరణలు మరియు ఫోటోలను స్వీకరించండి.",
        step4Title: "పంటను పంచుకోండి",
        step4Description: "ఒక నమూనాను స్వీకరించడానికి ఎంచుకోండి లేదా మీ వాటాను సమాజానికి దానం చేయండి.",
        whyChooseTitle: "అగ్రిఅడాప్ట్‌ను ఎందుకు ఎంచుకోవాలి?",
        whyChooseSubtitle: "మేము మనస్సాక్షి గల వినియోగదారులకు మరియు కష్టపడి పనిచేసే రైతులకు మధ్య అంతరాన్ని పూడ్చుతాము.",
        feature1Title: "ప్రత్యక్ష మద్దతు",
        feature1Description: "మీ నిధులు నేరుగా రైతులకు వెళ్తాయి, వారికి పెరగడానికి మరియు అభివృద్ధి చెందడానికి ఆర్థిక స్థిరత్వాన్ని అందిస్తాయి.",
        feature2Title: "పారదర్శక ప్రభావం",
        feature2Description: "విత్తనం నుండి పంట వరకు మీ పంట ప్రయాణాన్ని నవీకరణలతో అనుసరించండి మరియు మీ మద్దతు యొక్క స్పష్టమైన ప్రభావాన్ని చూడండి.",
        feature3Title: "సంఘం కేంద్రీకృతం",
        feature3Description: "ఒక రైతుకు మద్దతు ఇవ్వడం ద్వారా, మీరు స్థానిక ఆర్థిక వ్యవస్థలను బలోపేతం చేయడానికి మరియు స్థిరమైన వ్యవసాయాన్ని ప్రోత్సహించడానికి సహాయపడుతున్నారు.",
        meetFarmersTitle: "మా రైతులను కలవండి",
        meetFarmersSubtitle: "మా ప్లాట్‌ఫారమ్ యొక్క గుండె మరియు ఆత్మ. వారి కథలను చదవండి మరియు వారు అభిరుచితో పండించే పంటలను కనుగొనండి.",
        meetAllFarmers: "అందరు రైతులను కలవండి & పంటలను వీక్షించండి",
        ourMissionTitle: "మా లక్ష్యం",
        ourMissionDescription1: "అగ్రిఅడాప్ట్ ఒక సాధారణ ఆలోచనపై స్థాపించబడింది: మా ఆహారాన్ని పండించే వ్యక్తులు మరియు దానిని వినియోగించే వ్యక్తుల మధ్య సంబంధాలను పెంపొందించడం. ప్రతి రైతుకు అభివృద్ధి చెందడానికి అవసరమైన వనరులు ఉన్న ప్రపంచంలో మేము నమ్ముతున్నాము మరియు ప్రతి వినియోగదారుడు మరింత స్థిరమైన మరియు సమానమైన ఆహార వ్యవస్థను నిర్మించడంలో ప్రత్యక్ష పాత్ర పోషించగలడు.",
        ourMissionDescription2: "మేము ఒక ప్లాట్‌ఫారమ్ కంటే ఎక్కువ; మేము ఒకేసారి ఒక పంట, సానుకూల మార్పుకు అంకితమైన సంఘం.",
        newsletterTitle: "సమాచారం పొందండి",
        newsletterSubtitle: "తాజా నవీకరణలు, రైతు కథలు మరియు కొత్త పంట జాబితాల కోసం మా వార్తాలేఖకు సభ్యత్వాన్ని పొందండి.",
        newsletterPlaceholder: "మీ ఇమెయిల్‌ను నమోదు చేయండి",
        subscribe: "సభ్యత్వాన్ని పొందండి",
        loginTitle: "మీ ఖాతాలోకి సైన్ ఇన్ చేయండి",
        loginSubtitlePre: "లేదా ",
        loginSubtitleLink: "మాతో మీ ప్రయాణాన్ని ప్రారంభించండి",
        cardTitle: " తిరిగి స్వాగతం!",
        cardDescription: "మీ డాష్‌బోర్డ్‌ను యాక్సెస్ చేయడానికి మీ ఆధారాలను నమోదు చేయండి.",
        emailLabel: "ఈమెయిలు చిరునామా",
        passwordLabel: "పాస్వర్డ్",
        forgotPassword: "మీ పాస్వర్డ్ మర్చిపోయారా?",
        signInButton: "సైన్ ఇన్ చేయండి",
    }
};


export const LanguageProvider = ({ children }: LanguageProviderProps) => {
  const [language, setLanguage] = useState<Language>('en');

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};
