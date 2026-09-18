import InfoClient from "./InfoClient";

export const dynamic = "force-static";

export async function generateStaticParams() {
  return [{ conversationId: "default" }];
}

export default function Page() {
  return <InfoClient />;
}
