import Game from "./game";
import { connection } from "next/server";
export default async function Page() {
  await connection();
  return (
    <Game
      aiAvailable={Boolean(
        process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN,
      )}
    />
  );
}
