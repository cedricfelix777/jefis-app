
'use client';

export default function TermsPage() {
  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
      <h1 className="text-4xl font-headline font-bold text-primary mb-8">Terms and Conditions</h1>

      <div className="space-y-6 text-foreground/80 leading-relaxed">
        <p>Welcome to Simu Ze2. By creating an account and using our application, you agree to be bound by the following terms and conditions. Please read them carefully.</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">User Accounts</h2>
        <p>You must be at least 18 years old to create an account. You are responsible for maintaining the confidentiality of your account information, including your password, and for all activities that occur under your account.</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">User Content</h2>
        <p>You are solely responsible for the photos, videos, text, and other information (collectively, "Content") that you post on the Service. You grant Simu Ze2 a non-exclusive, worldwide, royalty-free license to use, reproduce, and display your Content in connection with the service.</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">Prohibited Conduct</h2>
        <p>You agree not to engage in any of the following prohibited activities:</p>
        <ul className="list-disc list-inside space-y-2">
            <li>Posting any Content that is illegal, fraudulent, harassing, abusive, or obscene.</li>
            <li>Using the service for any unauthorized commercial purposes.</li>
            <li>Impersonating another person or entity or creating a false identity.</li>
            <li>Violating our Community Guidelines, including policies against hate speech and spam.</li>
        </ul>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">Disclaimers and Limitation of Liability</h2>
        <p>The Service is provided 'as is' without warranties of any kind. Simu Ze2 is not responsible for any transactions between users. We do not guarantee the accuracy, quality, or safety of any items listed.</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">Termination</h2>
        <p>We may terminate or suspend your account at any time, without prior notice or liability, for any reason, including if you breach these Terms.</p>

        <h2 className="text-2xl font-headline font-bold mt-8 mb-4 pt-4 border-t">Changes to Terms</h2>
        <p>We reserve the right to modify these terms at any time. We will provide notice of changes by posting the new terms on this site. Your continued use of the service after any change constitutes your acceptance of the new Terms.</p>
      </div>
    </div>
  );
}
