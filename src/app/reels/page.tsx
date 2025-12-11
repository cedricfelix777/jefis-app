
import { ReelCard } from "@/components/reel-card";

export type Reel = {
    id: string;
    videoUrl: string;
    caption: string;
    likes: number;
    comments: number;
    user: {
        name: string;
        avatarUrl: string;
        avatarHint: string;
    };
    product?: {
        id: string;
        name: string;
    }
}

const reels: Reel[] = [
    {
        id: '1',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        caption: 'Check out the amazing camera on the new Pixel 8 Pro! #pixel8 #techtips',
        likes: 1203,
        comments: 45,
        user: {
            name: 'Gadget World',
            avatarUrl: 'https://images.unsplash.com/photo-1522556189639-b150ed9c4330?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHxtYW4lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjUyODg5NjZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
            avatarHint: 'man portrait',
        },
        product: {
            id: '1',
            name: 'Pixel 8 Pro'
        }
    },
    {
        id: '2',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        caption: 'Unboxing the brand new MacBook Air M2. It\'s so light! 💻✨',
        likes: 2567,
        comments: 123,
        user: {
            name: 'Apple Resellers TZ',
            avatarUrl: 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw1fHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjUzNDA5MTh8MA&ixlib=rb-4.1.0&q=80&w=1080',
            avatarHint: 'person portrait',
        },
        product: {
            id: '7',
            name: 'MacBook Air M2'
        }
    }
]


export default function ReelsPage() {
    return (
        <div className="h-full w-full max-w-md mx-auto snap-y snap-mandatory overflow-y-scroll scrollbar-hide">
           {reels.map(reel => (
               <div key={reel.id} className="h-full snap-center flex items-center justify-center">
                    <ReelCard reel={reel} />
               </div>
           ))}
        </div>
    )
}
