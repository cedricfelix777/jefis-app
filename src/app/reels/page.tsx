
import { ReelCard } from "@/components/reel-card";
import { Comment } from '@/lib/data';


export type Reel = {
    id: string;
    videoUrl: string;
    caption: string;
    likes: number;
    commentsCount: number;
    user: {
        id: string;
        name: string;
        avatarUrl: string;
        avatarHint: string;
    };
    product?: {
        id: string;
        name: string;
    },
    comments: Comment[];
}

const now = new Date();

const reels: Reel[] = [
    {
        id: '1',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        caption: 'Check out the amazing camera on the new Pixel 8 Pro! #pixel8 #techtips',
        likes: 1203,
        commentsCount: 45,
        user: {
            id: 'seller-3',
            name: 'Gadget World',
            avatarUrl: 'https://images.unsplash.com/photo-1522556189639-b150ed9c4330?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHxtYW4lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjUyODg5NjZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
            avatarHint: 'man portrait',
        },
        product: {
            id: '1',
            name: 'Pixel 8 Pro'
        },
        comments: [
            { id: 'c1-1', userId: 'user-1', userName: 'Asha', userAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHx3b21hbiUyMHBvcnRyYWl0fGVufDB8fHx8MTc2NTMyNTc1NHww&ixlib=rb-4.1.0&q=80&w=1080', text: 'Wow, the quality is amazing!', datePublished: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString() },
            { id: 'c1-2', userId: 'user-2', userName: 'Brian', userAvatar: 'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwzfHxwZXJzb24lMjBzbWlsaW5nfGVufDB8fHx8MTc2NTMyMjY2N3ww&ixlib=rb-4.1.0&q=80&w=1080', text: 'Is this available in Mwanza?', datePublished: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString() },
        ]
    },
    {
        id: '2',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        caption: 'Unboxing the brand new MacBook Air M2. It\'s so light! 💻✨',
        likes: 2567,
        commentsCount: 123,
        user: {
            id: 'seller-1',
            name: 'Apple Resellers TZ',
            avatarUrl: 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw1fHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjUzNDA5MTh8MA&ixlib=rb-4.1.0&q=80&w=1080',
            avatarHint: 'person portrait',
        },
        product: {
            id: '7',
            name: 'MacBook Air M2'
        },
        comments: []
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
