
'use client';

import React, { createContext, useState, ReactNode } from 'react';

type Language = 'en' | 'hi';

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
