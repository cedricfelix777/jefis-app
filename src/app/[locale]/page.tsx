import {MarketFeed} from '@/components/marketplace/MarketFeed';
import {routing} from '@/i18n/routing';
export async function generateStaticParams(){return routing.locales.map((locale)=>({locale}));}
export default function Page(){
  return (<main className="min-h-screen"><MarketFeed /></main>);
}
