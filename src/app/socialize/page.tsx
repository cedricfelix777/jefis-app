
import { SocialPostCard } from "@/components/social-post-card";
import { socialPosts } from "@/lib/social-data";

export default function SocializePage() {
    return (
      <div className="container max-w-xl mx-auto py-8 px-4 pb-24">
        <h1 className="text-4xl font-headline font-bold mb-8 text-primary">Socialize</h1>
        <div className="space-y-6">
            {socialPosts.map(post => (
                <SocialPostCard key={post.id} post={post} />
            ))}
        </div>
      </div>
    );
  }
