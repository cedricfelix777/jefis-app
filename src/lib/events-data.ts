
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

export type Event = {
    id: string;
    title: string;
    venue: string;
    price: number;
    currency: string;
    time: string;
    imageUrl: string;
    organizer: string;
};

export const events: Event[] = [
    {
        id: 'evt-1',
        title: 'Sauti za Busara 2025',
        venue: 'Stone Town, Zanzibar',
        price: 50000,
        currency: 'TZS',
        time: 'Feb 14-16, 2025',
        imageUrl: 'https://picsum.photos/seed/festival1/600/400',
        organizer: 'Busara Promotions'
    },
    {
        id: 'evt-2',
        title: 'Kilimanjaro Marathon',
        venue: 'Moshi, Tanzania',
        price: 40000,
        currency: 'TZS',
        time: 'Mar 2, 2025',
        imageUrl: 'https://picsum.photos/seed/marathon1/600/400',
        organizer: 'Kili Marathon'
    },
    {
        id: 'evt-3',
        title: 'Nyama Choma Festival',
        venue: 'Dar es Salaam',
        price: 20000,
        currency: 'TZS',
        time: 'Aug 10, 2024',
        imageUrl: 'https://picsum.photos/seed/nyamachoma/600/400',
        organizer: 'Clouds Media'
    },
    {
        id: 'evt-4',
        title: 'Serengeti Cultural Festival',
        venue: 'Serengeti National Park',
        price: 100000,
        currency: 'TZS',
        time: 'Sep 20-22, 2024',
        imageUrl: 'https://picsum.photos/seed/serengeti/600/400',
        organizer: 'TANAPA'
    }
];
