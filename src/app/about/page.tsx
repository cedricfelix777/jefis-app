
'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { translateText } from "@/ai/flows/translate-text";
import { type TranslateTextInput } from "@/ai/schemas/translate-text-schemas";
import { Loader2 } from "lucide-react";

const originalContent = {
    title: "About Simu Ze2",
    p1: "Simu Ze2 is your one-stop platform for finding the best deals on electronic devices—from phones and laptops to gadgets and air conditioners—across Africa, starting with our pilot in Tanzania. We connect you directly with a wide network of wholesalers and retailers, ensuring you get the best prices and a vast selection.",
    missionTitle: "Our Mission",
    missionP1: "Our mission is to bring transparency and convenience to the electronics market. We empower both buyers and sellers by providing a reliable, easy-to-use platform for discovering, discussing, and dealing in electronic devices. Whether you're looking for the latest flagship smartphone or a budget-friendly home appliance, Simu Ze2 is here to help you connect and transact with confidence.",
    guidelinesTitle: "Community Guidelines",
    guidelinesP1: "We are committed to maintaining a safe and respectful community. There is a zero-tolerance policy for abuse, harassment, hate speech, or any form of harmful content in public posts or comments. Accounts that violate this policy may be suspended or permanently banned. We encourage our users to help us maintain a positive environment by reporting any inappropriate behavior.",
    contactTitle: "Contact Us",
    contactP1: 'If you encounter any problems or have questions, please feel free to email us at <a href="mailto:cedricfelix777@gmail.com" className="text-primary hover:underline">cedricfelix777@gmail.com</a>.',
    feedbackTitle: "Leave Feedback",
    feedbackP1: "Have a suggestion or want to leave a comment about the app? We'd love to hear from you!"
};

export default function AboutPage() {
    const [content, setContent] = useState(originalContent);
    const [isLoading, setIsLoading] = useState(false);
    const [currentLang, setCurrentLang] = useState<'English' | 'Swahili'>('English');

    const handleTranslate = async (targetLanguage: 'English' | 'Swahili') => {
        if (currentLang === targetLanguage) return;

        setIsLoading(true);
        setCurrentLang(targetLanguage);

        if (targetLanguage === 'English') {
            setContent(originalContent);
            setIsLoading(false);
            return;
        }

        try {
            const textsToTranslate = Object.values(originalContent);
            const translationPromises = textsToTranslate.map(text => 
                translateText({ text, targetLanguage })
            );
            const translatedResults = await Promise.all(translationPromises);
            
            const translatedContent = {
                title: translatedResults[0].translation,
                p1: translatedResults[1].translation,
                missionTitle: translatedResults[2].translation,
                missionP1: translatedResults[3].translation,
                guidelinesTitle: translatedResults[4].translation,
                guidelinesP1: translatedResults[5].translation,
                contactTitle: translatedResults[6].translation,
                contactP1: translatedResults[7].translation,
                feedbackTitle: translatedResults[8].translation,
                feedbackP1: translatedResults[9].translation,
            };

            // A small hack to preserve the link in translation
            translatedContent.contactP1 = `Ukikumbana na matatizo yoyote au una maswali, tafadhali jisikie huru kututumia barua pepe kwa <a href="mailto:cedricfelix7t77@gmail.com" className="text-primary hover:underline">cedricfelix777@gmail.com</a>.`;

            setContent(translatedContent);

        } catch (error) {
            console.error("Translation failed:", error);
            // Revert to original on error
            setContent(originalContent);
            setCurrentLang('English');
        } finally {
            setIsLoading(false);
        }
    };


    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">

        <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-headline font-bold text-primary">{content.title}</h1>
            <div className="flex gap-2 items-center">
                {isLoading && <Loader2 className="h-5 w-5 animate-spin" />}
                <Button variant={currentLang === 'English' ? 'default' : 'outline'} size="sm" onClick={() => handleTranslate('English')} disabled={isLoading}>English</Button>
                <Button variant={currentLang === 'Swahili' ? 'default' : 'outline'} size="sm" onClick={() => handleTranslate('Swahili')} disabled={isLoading}>Swahili</Button>
            </div>
        </div>

        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
          {content.p1}
        </p>
        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">{content.missionTitle}</h2>
        <p className="text-lg text-foreground/80 leading-relaxed">
         {content.missionP1}
        </p>
        
        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">{content.guidelinesTitle}</h2>
        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
            {content.guidelinesP1}
        </p>

        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">{content.contactTitle}</h2>
        <p className="text-lg text-foreground/80 mb-6 leading-relaxed" dangerouslySetInnerHTML={{ __html: content.contactP1 }} />

        <div className="mt-12">
            <h2 className="text-3xl font-headline font-bold mb-4">{content.feedbackTitle}</h2>
            <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
                {content.feedbackP1}
            </p>
            <form className="space-y-4">
                <div>
                    <Label htmlFor="name" className="text-lg">Your Name</Label>
                    <Input id="name" placeholder="John Doe" className="mt-2" />
                </div>
                <div>
                    <Label htmlFor="feedback" className="text-lg">Your Feedback</Label>
                    <Textarea id="feedback" placeholder="What's on your mind?" className="mt-2" />
                </div>
                <Button>Submit Feedback</Button>
            </form>
        </div>
      </div>
    );
  }
