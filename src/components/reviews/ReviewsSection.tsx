"use client";

import { MessageSquareText, ShieldCheck, Star } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { PublicReview, PublicReviewsResponse } from "@/types/reviews";

function Stars({ rating, size = 17 }: { rating: number; size?: number }) {
  return (
    <span className="review-stars" role="img" aria-label={`${rating} de 5 estrelas`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} size={size} aria-hidden="true" fill={index < rating ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

function ReviewCard({ review }: { review: PublicReview }) {
  const dateLabel = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(new Date(review.createdAt));

  return (
    <article className="review-card">
      <div className="review-card-top">
        <div className="review-card-author">
          <h3>{review.name}</h3>
          <Stars rating={review.rating} size={15} />
        </div>
        <time dateTime={review.createdAt}>{dateLabel}</time>
      </div>
      <blockquote>{review.comment}</blockquote>
    </article>
  );
}

export function ReviewsSection() {
  const [items, setItems] = useState<PublicReview[]>([]);
  const [count, setCount] = useState(0);
  const [average, setAverage] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/reviews", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("reviews_unavailable");
        return response.json() as Promise<PublicReviewsResponse>;
      })
      .then((data) => {
        setItems(Array.isArray(data.items) ? data.items : []);
        setCount(Number(data.count) || 0);
        setAverage(typeof data.average === "number" ? data.average : null);
        setLoadError(false);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setLoadError(true);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, rating, comment, website }),
      });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error || "Não foi possível enviar agora. Tente novamente.");
      setName("");
      setRating(5);
      setComment("");
      setWebsite("");
      setNotice({ kind: "success", text: "Obrigada! Sua avaliação foi recebida e aparecerá no site depois da aprovação." });
    } catch (error) {
      setNotice({
        kind: "error",
        text: error instanceof Error ? error.message : "Não foi possível enviar agora. Tente novamente.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="reviews-section" id="avaliacoes" aria-labelledby="reviews-title">
      <div className="container">
        <div className="reviews-layout">
          <div className="reviews-intro" data-reveal>
            <span className="eyebrow">A experiência de quem escolhe</span>
            <h2 className="display-type" id="reviews-title">O frescor também se <em>conta.</em></h2>
            <p>Sua opinião ajuda outras pessoas a escolher e ajuda a gente a seguir evoluindo. As avaliações são revisadas antes de aparecer no site.</p>

            {count > 0 && average !== null ? (
              <div className="reviews-rating-summary" aria-live="polite">
                <strong>{new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(average)}</strong>
                <div>
                  <Stars rating={Math.round(average)} />
                  <span>{count} {count === 1 ? "avaliação publicada" : "avaliações publicadas"}</span>
                </div>
              </div>
            ) : (
              <div className="reviews-trust-note">
                <span className="reviews-trust-icon"><ShieldCheck size={18} aria-hidden="true" /></span>
                <p><strong>Transparência em primeiro lugar.</strong><br />Só avaliações aprovadas são exibidas.</p>
              </div>
            )}
          </div>

          <div className="reviews-content" data-reveal>
            <div className="reviews-list-heading">
              <div>
                <span className="eyebrow">Opiniões publicadas</span>
                <h3>Experiências compartilhadas</h3>
              </div>
              {count > 0 && <span className="review-count-pill">{count} {count === 1 ? "avaliação" : "avaliações"}</span>}
            </div>

            <div className="reviews-list" aria-live="polite" aria-busy={loading}>
              {loading && <p className="review-state-message">Carregando avaliações…</p>}
              {!loading && loadError && <p className="review-state-message">As avaliações não puderam ser carregadas agora. Você ainda pode enviar a sua.</p>}
              {!loading && !loadError && items.length === 0 && (
                <p className="review-state-message">
                  <MessageSquareText size={19} aria-hidden="true" />
                  <span>Ainda não há avaliações publicadas. Se já fez um pedido, conte como foi.</span>
                </p>
              )}
              {items.map((review) => <ReviewCard key={review.id} review={review} />)}
            </div>

            <form className="review-form" onSubmit={handleSubmit}>
              <div className="review-form-heading">
                <div>
                  <span className="eyebrow">Compartilhe sua experiência</span>
                  <h3>Conte para a gente</h3>
                </div>
                <span className="review-form-no-account"><ShieldCheck size={14} aria-hidden="true" />Sem cadastro</span>
              </div>
              <p className="review-form-lead">É simples: deixe seu nome, escolha uma nota e escreva o que achou.</p>

              <label className="review-field">
                <span>Seu nome</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  maxLength={60}
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Como podemos chamar você?"
                />
              </label>

              <fieldset className="review-rating-field">
                <legend>Sua nota</legend>
                <div className="review-star-picker">
                  {Array.from({ length: 5 }, (_, index) => {
                    const value = index + 1;
                    return (
                      <label key={value} className={value <= rating ? "is-selected" : ""}>
                        <input
                          className="sr-only"
                          type="radio"
                          name="rating"
                          value={value}
                          checked={rating === value}
                          onChange={() => setRating(value)}
                          aria-label={`${value} ${value === 1 ? "estrela" : "estrelas"}`}
                        />
                        <Star size={23} fill={value <= rating ? "currentColor" : "none"} aria-hidden="true" />
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <label className="review-field">
                <span>Sua avaliação</span>
                <textarea
                  name="comment"
                  rows={4}
                  maxLength={600}
                  required
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="O que você mais gostou?"
                />
                <small>{comment.length}/600</small>
              </label>

              <label className="review-honeypot" aria-hidden="true">
                Não preencha este campo
                <input
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </label>

              {notice && <p className={`review-notice ${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>{notice.text}</p>}
              <button className="review-submit" type="submit" disabled={submitting}>
                {submitting ? "Enviando…" : "Enviar avaliação"}
              </button>
              <p className="review-privacy-note">Seu nome e comentário só serão exibidos após a aprovação da Manga & Frescor.</p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
