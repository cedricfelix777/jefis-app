
'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";


export default function AboutPage() {

    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">

        <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-headline font-bold text-primary">About Simu Ze2</h1>
        </div>

        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
          Simu Ze2 is your one-stop platform for finding the best deals on electronic devices—from phones and laptops to gadgets and air conditioners—across Africa, starting with our pilot in Tanzania. We connect you directly with a wide network of wholesalers and retailers, ensuring you get the best prices and a vast selection.
        </p>
        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">Our Mission</h2>
        <p className="text-lg text-foreground/80 leading-relaxed">
         Our mission is to bring transparency and convenience to the electronics market. We empower both buyers and sellers by providing a reliable, easy-to-use platform for discovering, discussing, and dealing in electronic devices. Whether you're looking for the latest flagship smartphone or a budget-friendly home appliance, Simu Ze2 is here to help you connect and transact with confidence.
        </p>
        
        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">Community Guidelines</h2>
        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
            We are committed to maintaining a safe and respectful community. There is a zero-tolerance policy for abuse, harassment, hate speech, or any form of harmful content in public posts or comments. Accounts that violate this policy may be suspended or permanently banned. We encourage our users to help us maintain a positive environment by reporting any inappropriate behavior.
        </p>

        <h2 className="text-3xl font-headline font-bold mt-8 mb-4">Contact Us</h2>
        <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
            If you encounter any problems or have questions, please feel free to email us at <a href="mailto:cedricfelix777@gmail.com" className="text-primary hover:underline">cedricfelix777@gmail.com</a>.
        </p>

        <div className="mt-12">
            <h2 className="text-3xl font-headline font-bold mb-4">Leave Feedback</h2>
            <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
                Have a suggestion or want to leave a comment about the app? We'd love to hear from you!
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
