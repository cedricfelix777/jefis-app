export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }

export const dynamic = "force-static";

export async function generateStaticParams() {
  return [];
}
