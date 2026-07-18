import { BriefingClient } from "@/components/BriefingClient";

export default async function BriefingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BriefingClient sessionId={id} />;
}
