
'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';
const findImageHint = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageHint || '';


const instructions = [
    {
      title: "Finding Products",
      content: "Use the search bar at the top of the Home page to find items by brand, model, or location. You can also swipe left and right between the Home, Reels, Publish, and Messages tabs.",
      screenshotId: "screenshot-home",
    },
    {
      title: "Viewing Product Details",
      content: "Tap on any product card to see more details. On the detail page, you can swipe through multiple images, read the description, see seller information, and start a chat with them.",
      screenshotId: "screenshot-product",
    },
    {
      title: "Contacting & Following a Seller",
      content: "On the product detail page, tap the 'Contact' button to start a chat. You can also follow the seller to keep up with their new listings by tapping the 'Follow' button near their profile.",
      screenshotId: "screenshot-chat",
    },
    {
      title: "Publishing Your Own Item",
      content: "Navigate to the 'Publish' tab using the bottom navigation bar. Fill out the form with your item's details, use your camera to take a photo or record a short video, and hit 'Publish Listing' to put your item up for sale.",
      screenshotId: "screenshot-publish",
    },
    {
      title: "Watching Reels",
      content: "Go to the 'Reels' tab to watch short videos from sellers showcasing their products. You can like, comment, share, and download reels. Swipe up and down to see the next or previous video.",
      screenshotId: "screenshot-reels",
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
                        <p className="text-base text-foreground/80 leading-relaxed">{item.content}</p>
                        <div className="relative aspect-video w-full overflow-hidden rounded-lg border shadow-sm">
                            <Image 
                                src={findImage(item.screenshotId)} 
                                alt={`Screenshot for ${item.title}`} 
                                fill
                                className="object-contain"
                                data-ai-hint={findImageHint(item.screenshotId)}
                            />
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
      </div>
    );
  }
