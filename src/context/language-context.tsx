
'use client';

import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react';
import { translateText } from '@/ai/flows/translate-text';
import { Loader2 } from 'lucide-react';

type Language = 'English' | 'Swahili';

// Helper to get nested property from object
const get = (obj: any, path: string, defaultValue = '') => {
    const keys = path.split('.');
    let result = obj;
    for (const key of keys) {
        if (result === undefined || result === null) return defaultValue;
        result = result[key];
    }
    return result === undefined ? defaultValue : result;
};


const translations = {
    English: {
        nav: {
            home: 'Home',
            reels: 'Reels',
            publish: 'Publish',
            messages: 'Messages',
            chat: 'Chat',
            profile: 'Profile',
            myProfile: 'My Profile',
            publishItem: 'Publish Item',
            settings: 'Settings',
            logout: 'Log out',
        },
        categories: {
            all: 'All',
            phones: 'Phones',
            pcs: 'PCs',
            gadgets: 'Gadgets',
            clothes: 'Clothes/Fittings',
            shoes: 'Shoes',
            appliances: 'Home Appliances',
            furniture: 'Furniture',
            hardware: 'Hardware',
        },
        about: {
            title: "About Simu Ze2",
            p1: "Simu Ze2 is your one-stop platform for finding the best deals on electronic devices—from phones and laptops to gadgets and air conditioners—across Africa, starting with our pilot in Tanzania. We connect you directly with a wide network of wholesalers and retailers, ensuring you get the best prices and a vast selection.",
            missionTitle: "Our Mission",
            missionP1: "Our mission is to bring transparency and convenience to the electronics market. We empower both buyers and sellers by providing a reliable, easy-to-use platform for discovering, discussing, and dealing in electronic devices. Whether you're looking for the latest flagship smartphone or a budget-friendly home appliance, Simu Ze2 is here to help you connect and transact with confidence.",
            guidelinesTitle: "Community Guidelines",
            guidelinesP1: "We are committed to maintaining a safe and respectful community. There is a zero-tolerance policy for abuse, harassment, hate speech, or any form of harmful content in public posts or comments. Accounts that violate this policy may be suspended or permanently banned. We encourage our users to help us maintain a positive environment by reporting any inappropriate behavior.",
            contactTitle: "Contact Us",
            contactP1: 'If you encounter any problems or have questions, please feel free to email us at <a href="mailto:cedricfelix777@gmail.com" class="text-primary hover:underline">cedricfelix777@gmail.com</a>.',
            feedbackTitle: "Leave Feedback",
            feedbackP1: "Have a suggestion or want to leave a comment about the app? We'd love to hear from you!",
            yourName: "Your Name",
            namePlaceholder: "John Doe",
            yourFeedback: "Your Feedback",
            feedbackPlaceholder: "What's on your mind?",
            submitFeedback: "Submit Feedback"
        }
    },
    Swahili: {
        nav: {},
        categories: {},
        about: {},
    },
};

interface LanguageContextType {
    language: Language;
    setLanguage: (language: Language) => void;
    t: (key: string) => string;
    isTranslating: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguageState] = useState<Language>('English');
    const [isTranslating, setIsTranslating] = useState(false);
    const [tCache, setTCache] = useState<typeof translations>(translations);

    useEffect(() => {
        const storedLang = localStorage.getItem('language') as Language | null;
        if (storedLang && storedLang !== language) {
            handleSetLanguage(storedLang);
        }
    }, []);

    const translateAndCache = async (targetLanguage: Language) => {
        if (Object.keys(tCache[targetLanguage].nav).length > 0) return; // Already translated

        setIsTranslating(true);
        try {
            const newCache = { ...tCache };
            
            const translateObject = async (obj: Record<string, string>, path: string) => {
                const translatedObj: Record<string, string> = {};
                for (const key in obj) {
                    const { translation } = await translateText({ text: obj[key], targetLanguage });
                    translatedObj[key] = translation;
                }
                const pathKeys = path.split('.');
                let currentLevel = newCache[targetLanguage];
                for(let i=0; i<pathKeys.length-1; i++) {
                    currentLevel = currentLevel[pathKeys[i]];
                }
                currentLevel[pathKeys[pathKeys.length-1]] = translatedObj;
            };

            await Promise.all([
                translateObject(translations.English.nav, 'nav'),
                translateObject(translations.English.categories, 'categories'),
                translateObject(translations.English.about, 'about'),
            ]);

            // A small hack to preserve the link in translation for the 'about' page
            newCache.Swahili.about.contactP1 = `Ukikumbana na matatizo yoyote au una maswali, tafadhali jisikie huru kututumia barua pepe kwa <a href="mailto:cedricfelix777@gmail.com" class="text-primary hover:underline">cedricfelix777@gmail.com</a>.`;

            setTCache(newCache);
        } catch (error) {
            console.error("Failed to translate content:", error);
            // Optionally, revert to English if translation fails
            setLanguageState('English');
        } finally {
            setIsTranslating(false);
        }
    };
    
    const handleSetLanguage = async (newLanguage: Language) => {
        if (language === newLanguage && !isTranslating) return;

        setLanguageState(newLanguage);
        localStorage.setItem('language', newLanguage);

        if (newLanguage === 'Swahili') {
            await translateAndCache(newLanguage);
        }
    };
    
    const t = useCallback((key: string): string => {
        return get(tCache[language], key, key);
    }, [language, tCache]);


    return (
        <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t, isTranslating }}>
            {isTranslating && (
                <div className="fixed inset-0 bg-background/80 flex items-center justify-center z-50">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                </div>
            )}
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage(): LanguageContextType {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
