
'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/context/language-context";


export default function AboutPage() {
    const { t } = useLanguage();

    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">

        <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-headline font-bold text-primary">{t('about.title')}</h1>
        </div>

        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
          {t('about.p1')}
        </p>
        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">{t('about.missionTitle')}</h2>
        <p className="text-lg text-foreground/80 leading-relaxed">
         {t('about.missionP1')}
        </p>
        
        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">{t('about.guidelinesTitle')}</h2>
        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
            {t('about.guidelinesP1')}
        </p>

        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">{t('about.contactTitle')}</h2>
        <p className="text-lg text-foreground/80 mb-6 leading-relaxed" dangerouslySetInnerHTML={{ __html: t('about.contactP1') }} />

        <div className="mt-12">
            <h2 className="text-3xl font-headline font-bold mb-4">{t('about.feedbackTitle')}</h2>
            <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
                {t('about.feedbackP1')}
            </p>
            <form className="space-y-4">
                <div>
                    <Label htmlFor="name" className="text-lg">{t('about.yourName')}</Label>
                    <Input id="name" placeholder={t('about.namePlaceholder')} className="mt-2" />
                </div>
                <div>
                    <Label htmlFor="feedback" className="text-lg">{t('about.yourFeedback')}</Label>
                    <Textarea id="feedback" placeholder={t('about.feedbackPlaceholder')} className="mt-2" />
                </div>
                <Button>{t('about.submitFeedback')}</Button>
            </form>
        </div>
      </div>
    );
  }
