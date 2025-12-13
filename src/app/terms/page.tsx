
'use client';

import { useLanguage } from "@/context/language-context";

export default function TermsPage() {
    const { t } = useLanguage();
  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
      <h1 className="text-4xl font-headline font-bold text-primary mb-8">{t('terms.title')}</h1>

      <div className="space-y-6 text-foreground/80 leading-relaxed">
        <p>{t('terms.p1')}</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">{t('terms.userAccountsTitle')}</h2>
        <p>{t('terms.userAccountsP1')}</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">{t('terms.userContentTitle')}</h2>
        <p>{t('terms.userContentP1')}</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">{t('terms.prohibitedConductTitle')}</h2>
        <p>{t('terms.prohibitedConductP1')}</p>
        <ul className="list-disc list-inside space-y-2">
            <li>{t('terms.prohibitedConductL1')}</li>
            <li>{t('terms.prohibitedConductL2')}</li>
            <li>{t('terms.prohibitedConductL3')}</li>
            <li>{t('terms.prohibitedConductL4')}</li>
        </ul>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">{t('terms.disclaimersTitle')}</h2>
        <p>{t('terms.disclaimersP1')}</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">{t('terms.terminationTitle')}</h2>
        <p>{t('terms.terminationP1')}</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">{t('terms.changesTitle')}</h2>
        <p>{t('terms.changesP1')}</p>
      </div>
    </div>
  );
}
