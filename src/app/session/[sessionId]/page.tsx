import { redirect } from "next/navigation";
import { getUser } from "../../../lib/auth/server";
import { SessionPlayer } from "../../../components/learning/session-player";

export const dynamic = "force-dynamic";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const user = await getUser();
  if (!user) redirect("/login");

  return (
    <div className="container">
      <SessionPlayer sessionId={sessionId} />
    </div>
  );
}
