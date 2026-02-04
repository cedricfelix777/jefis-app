
'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const instructions = [
    {
      title: "Navigating the App",
      content: "Use the bottom navigation bar to switch between the main sections: Home, Reels, Publish, Socialize, and Messages. On the Home, Reels, and Socialize pages, you can also swipe left or right to move between them for quick navigation.",
    },
    {
      title: "Exploring the Home Feed",
      content: "The Home feed is your marketplace. Use the category tabs at the top (Phones, Cars, Events, etc.) to filter what you see. Some categories have sub-category filters below them for more specific browsing. Scroll down to discover product listings and rows of Business Reels.",
    },
    {
      title: "Publishing Your Content",
      content: "Tap the central 'Publish' button on the bottom bar. You'll have three options:\n- List an Item: Sell products in the marketplace. Fill in details, add photos, and set your price.\n- Publish a Reel: Create a short video. You can tag it as a 'Business Reel' to promote a product or a 'Social Reel' to share with followers.\n- Create a Social Post: Share text-based updates, photos, or documents on the 'Socialize' feed.",
    },
    {
      title: "Watching & Interacting with Reels",
      content: "The 'Reels' tab is a vertical, full-screen video feed. It contains both Business and Social reels. Swipe up and down to watch. You can like, comment on, share, or download any reel using the buttons on the side.",
    },
    {
      title: "Socializing with the Community",
      content: "The 'Socialize' tab is for connecting with others. Here you'll find posts from users you follow and other community members. You can interact by liking, commenting, and sharing posts. You'll also find rows of Social Reels here.",
    },
    {
        title: "Interacting with Posts and Products",
        content: "On any product or post, you can use the action buttons to:\n- Like: Show your appreciation.\n- Comment: Ask questions or share your thoughts.\n- Share: Send the post to others.\n- Save: Bookmark items or posts to view later in the 'Saved' section (accessible from the main menu)."
    },
    {
      title: "Communicating with Others",
      content: "On a product or profile page, you can tap 'Message' to start a private chat. All your conversations are stored in the 'Messages' tab. You can also make audio or video calls directly from a product page or the call history tab in your messages.",
    },
    {
        title: "Using the Lifestyle Tools",
        content: "Tap the ✨ icon on the home screen to access your personal Lifestyle Tools. This includes:\n- Budgeting: Track your daily income and expenses.\n- Scheduler: Plan your tasks and set reminders.\n- Notes: Write and organize your personal or Bible study notes."
    },
    {
        title: "Getting Help from Estel, your AI Assistant",
        content: "Tap the floating robot icon to chat with Estel. You can ask for product recommendations, get help summarizing conversations, or receive suggestions for writing posts. Estel is here to make your app experience smoother."
    },
  ];

export default function HowToUsePage() {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
        <h1 className="text-4xl font-headline font-bold mb-8 text-primary">How to Use Simu Ze2</h1>
        <p className="text-lg text-muted-foreground mb-8">
            Welcome! Here's a quick guide to help you get the most out of the app.
        </p>
        
        <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
            {instructions.map((item, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger className="text-xl font-semibold">{item.title}</AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-2">
                        <p className="text-base text-foreground/80 leading-relaxed whitespace-pre-line">{item.content}</p>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
      </div>
    );
  }
