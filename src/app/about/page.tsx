
'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AboutPage() {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">

        <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-headline font-bold text-primary">About Jefis</h1>
        </div>

        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
          Jefis is your premier Digital Lifestyle Ecosystem. We have evolved beyond a simple marketplace to provide an all-in-one platform for commerce, social interaction, gaming, and daily life management for the GLOBAL DIGITAL COMMUNITY.
        </p>
        
        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">Our Mission</h2>
        <p className="text-lg text-foreground/80 leading-relaxed">
         Our mission is to bring transparency, convenience, and community to the digital world. Jefis empowers users by providing a reliable platform for discovering high-quality goods, engaging in real-time social discussions, enjoying competitive games, and managing complex business workflows with the help of Estel, our intelligent AI assistant.
        </p>
        
        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">A Holistic Ecosystem</h2>
        <div className="grid sm:grid-cols-2 gap-6 mt-6">
            <div className="bg-muted/30 p-6 rounded-3xl border border-dashed">
                <h3 className="font-black italic uppercase tracking-tighter text-primary mb-2">Commerce</h3>
                <p className="text-sm">Consolidated marketplace featuring Electronics, Fashion, Trade, and Life services with high-precision pricing.</p>
            </div>
            <div className="bg-muted/30 p-6 rounded-3xl border border-dashed">
                <h3 className="font-black italic uppercase tracking-tighter text-primary mb-2">Social</h3>
                <p className="text-sm">Engage through immersive 9:16 reels, 24-hour moments, and 72-hour community chatrooms.</p>
            </div>
            <div className="bg-muted/30 p-6 rounded-3xl border border-dashed">
                <h3 className="font-black italic uppercase tracking-tighter text-primary mb-2">Gaming</h3>
                <p className="text-sm">Test your tactical skills in Checkers, Last Card, or X and O with local AI and synchronous multiplayer support.</p>
            </div>
            <div className="bg-muted/30 p-6 rounded-3xl border border-dashed">
                <h3 className="font-black italic uppercase tracking-tighter text-primary mb-2">Lifestyle</h3>
                <p className="text-sm">Manage your routines with our integrated budgeting, scheduler, and business progress appraisal tools.</p>
            </div>
        </div>

        <h2 className="text-3xl font-headline font-bold mt-12 mb-4">Community Guidelines</h2>
        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
            We are committed to maintaining a safe and respectful community. There is a zero-tolerance policy for abuse, harassment, or hate speech within the Jefis ecosystem. Accounts that violate these policies may be permanently banned to protect our members.
        </p>

        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">Contact Us</h2>
        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
            If you have questions or want to partner with us, please reach out at <a href="mailto:cedricfelix777@gmail.com" className="text-primary hover:underline">cedricfelix777@gmail.com</a>.
        </p>

        <div className="mt-12">
            <h2 className="text-3xl font-headline font-bold mb-4">Ecosystem Feedback</h2>
            <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
                Have a suggestion on how we can improve the Jefis experience? We'd love to hear from you!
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
