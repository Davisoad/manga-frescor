import type { Metadata } from "next";
import { ReviewModerationPanel } from "@/components/reviews/ReviewModerationPanel";

export const metadata: Metadata = {
  title: "Moderação de avaliações | Manga & Frescor",
  robots: { index: false, follow: false, noarchive: true },
};

export default function ReviewModerationPage() {
  return (
    <main className="moderation-page">
      <div className="container moderation-container">
        <a className="moderation-back" href="/">← Voltar ao cardápio</a>
        <ReviewModerationPanel />
      </div>
    </main>
  );
}
