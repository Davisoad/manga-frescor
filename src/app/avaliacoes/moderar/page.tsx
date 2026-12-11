import type { Metadata } from "next";
import { connection } from "next/server";
import { ReviewModerationPanel } from "@/components/reviews/ReviewModerationPanel";

export const metadata: Metadata = {
  title: "Moderação de avaliações | Manga & Frescor",
  robots: { index: false, follow: false, noarchive: true },
};

// A CSP usa nonce por requisição, então a página precisa ser renderizada a cada acesso.
export default async function ReviewModerationPage() {
  await connection();
  return (
    <main className="moderation-page">
      <div className="container moderation-container">
        <a className="moderation-back" href="/">← Voltar ao cardápio</a>
        <ReviewModerationPanel />
      </div>
    </main>
  );
}
