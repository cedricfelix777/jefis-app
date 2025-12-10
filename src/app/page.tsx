import { PhoneCard } from "@/components/phone-card";
import { phones } from "@/lib/data";

export default function Home() {
  return (
    <div className="container py-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pb-20">
        {phones.map((phone) => (
          <PhoneCard key={phone.id} phone={phone} />
        ))}
      </div>
    </div>
  );
}
