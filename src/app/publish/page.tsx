

'use client';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Image as ImageIcon, ShoppingBag, Video } from 'lucide-react';
import Link from 'next/link';

export default function PublishPage() {
  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-headline font-bold text-primary">What would you like to publish?</h1>
        <p className="text-lg text-muted-foreground mt-2">Choose between listing an item, sharing a social post, or uploading a business reel.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <Link href="/publish/item">
          <Card className="h-full hover:shadow-lg hover:-translate-y-1 transition-all">
            <CardHeader className="text-center">
                <ShoppingBag className="mx-auto h-12 w-12 text-primary mb-4" />
              <CardTitle className="text-xl">List an Item for Sale</CardTitle>
              <CardDescription>
                Sell your products on the marketplace. Your listing will appear on the Home feed.
              </CardDescription>
            </CardHeader>
            <div className="text-center pb-6 text-primary font-semibold flex items-center justify-center">
              Start Selling <ArrowRight className="ml-2 h-4 w-4" />
            </div>
          </Card>
        </Link>
        <Link href="/publish/reel">
          <Card className="h-full hover:shadow-lg hover:-translate-y-1 transition-all">
            <CardHeader className="text-center">
                <Video className="mx-auto h-12 w-12 text-blue-500 mb-4" />
              <CardTitle className="text-xl">Publish a Business Reel</CardTitle>
              <CardDescription>
                Create a short video to showcase your product. Reels appear on the home page and reels tab.
              </CardDescription>
            </CardHeader>
             <div className="text-center pb-6 text-blue-500 font-semibold flex items-center justify-center">
              Create a Reel <ArrowRight className="ml-2 h-4 w-4" />
            </div>
          </Card>
        </Link>
        <Link href="/publish/post">
          <Card className="h-full hover:shadow-lg hover:-translate-y-1 transition-all">
            <CardHeader className="text-center">
                <ImageIcon className="mx-auto h-12 w-12 text-accent mb-4" />
              <CardTitle className="text-xl">Create a Social Post</CardTitle>
              <CardDescription>
                Share an update with your followers. Your post will appear on the Socialize feed.
              </CardDescription>
            </CardHeader>
             <div className="text-center pb-6 text-accent font-semibold flex items-center justify-center">
              Share an Update <ArrowRight className="ml-2 h-4 w-4" />
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
