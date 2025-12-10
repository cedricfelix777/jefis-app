
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { comments, phones, loggedInUser } from "@/lib/data";
import { MapPin, Phone as PhoneIcon, Send } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";

export default function PhoneDetailPage({ params }: { params: { id: string } }) {
  const phone = phones.find((p) => p.id === params.id);
  const phoneComments = comments.filter((c) => c.phoneId === params.id);

  if (!phone) {
    notFound();
  }

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4 pb-24">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div className="relative aspect-[3/4] rounded-lg overflow-hidden shadow-lg">
          <Image
            src={phone.imageUrl}
            alt={`${phone.brand} ${phone.model}`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            data-ai-hint={phone.imageHint}
          />
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold font-headline">{phone.brand} {phone.model}</h1>
            <p className="text-2xl font-bold text-primary mt-2">
              {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: phone.currency }).format(phone.price)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant={phone.status === 'New' ? 'default' : 'secondary'}>{phone.status}</Badge>
                <Badge variant="outline">{phone.color}</Badge>
                <Badge variant="outline">{phone.storage}</Badge>
            </div>
          </div>
          
          <p className="text-foreground/80 leading-relaxed">{phone.description}</p>
          
          <Card>
            <CardHeader>
              <CardTitle>Seller Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={phone.seller.avatarUrl} alt={phone.seller.name} data-ai-hint={phone.seller.avatarHint} />
                  <AvatarFallback>{phone.seller.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="font-semibold">{phone.seller.name}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{phone.seller.location}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <PhoneIcon className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${phone.seller.contact}`} className="hover:underline">{phone.seller.contact}</a>
              </div>
            </CardContent>
          </Card>
          <Button size="lg">Contact Seller</Button>
        </div>
      </div>
      
      <Separator className="my-12" />

      <div>
        <h2 className="text-2xl font-bold font-headline mb-6">Comments & Chat</h2>
        <div className="space-y-6">
          {phoneComments.map(comment => (
            <div key={comment.id} className="flex items-start gap-4">
              <Avatar>
                <AvatarImage src={comment.user.avatarUrl} alt={comment.user.name} data-ai-hint={comment.user.avatarHint} />
                <AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{comment.user.name}</p>
                  <p className="text-xs text-muted-foreground">{comment.timestamp}</p>
                </div>
                <p className="text-foreground/90 mt-1">{comment.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-start gap-4">
            <Avatar>
                <AvatarImage src={loggedInUser.avatarUrl} alt={loggedInUser.name} data-ai-hint={loggedInUser.avatarHint}/>
                <AvatarFallback>{loggedInUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="relative flex-1">
                <Textarea placeholder="Write a comment..." className="pr-12"/>
                <Button variant="ghost" size="icon" className="absolute right-2 top-2 h-8 w-8">
                    <Send className="h-4 w-4"/>
                    <span className="sr-only">Send comment</span>
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}
