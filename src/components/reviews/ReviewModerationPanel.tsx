"use client";

import { Check, LogOut, RefreshCw, ShieldCheck, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { ModeratedReview } from "@/types/reviews";

const actionHeader = { "X-Mangaef-Admin-Action": "1" };

function StarLine({ rating }: { rating: number }) {
  return <span className="moderation-stars" aria-label={`${rating} de 5 estrelas`}>{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>;
}

function formattedDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data indisponível" : new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function ReviewModerationPanel() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [reviews, setReviews] = useState<ModeratedReview[]>([]);
  const [password, setPassword] = useState("");
  const [busyId, setBusyId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const sessionExpiryTimer = useRef<number | null>(null);

  const clearSessionExpiry = useCallback(() => {
    if (sessionExpiryTimer.current !== null) {
      window.clearTimeout(sessionExpiryTimer.current);
      sessionExpiryTimer.current = null;
    }
  }, []);

  const expireSession = useCallback(() => {
    clearSessionExpiry();
    setAuthenticated(false);
    setReviews([]);
    setPassword("");
    setNotice("");
    setError("Sua sessão expirou. Entre novamente.");
  }, [clearSessionExpiry]);

  const scheduleSessionExpiry = useCallback((expiresIn: number) => {
    clearSessionExpiry();
    sessionExpiryTimer.current = window.setTimeout(expireSession, Math.max(0, expiresIn) * 1_000);
  }, [clearSessionExpiry, expireSession]);

  useEffect(() => () => clearSessionExpiry(), [clearSessionExpiry]);

  const loadReviews = useCallback(async () => {
    const response = await fetch("/api/admin/reviews", { cache: "no-store", headers: actionHeader });
    if (response.status === 401) {
      clearSessionExpiry();
      setAuthenticated(false);
      setReviews([]);
      return;
    }
    const result = await response.json() as { items?: ModeratedReview[]; error?: string };
    if (!response.ok) throw new Error(result.error || "Não foi possível carregar as avaliações.");
    setReviews(Array.isArray(result.items) ? result.items : []);
    setAuthenticated(true);
  }, [clearSessionExpiry]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/session", { cache: "no-store", headers: actionHeader, signal: controller.signal })
      .then(async (response) => {
        const result = await response.json() as { authenticated?: boolean; expiresIn?: number; error?: string };
        if (!response.ok) throw new Error(result.error || "Painel temporariamente indisponível.");
        return result;
      })
      .then(async (result) => {
        const expiresIn = result.expiresIn;
        if (result.authenticated !== true || typeof expiresIn !== "number" || !Number.isSafeInteger(expiresIn) || expiresIn <= 0) {
          clearSessionExpiry();
          setAuthenticated(false);
          setReviews([]);
          return;
        }
        scheduleSessionExpiry(expiresIn);
        await loadReviews();
      })
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name === "AbortError") return;
        setError(reason instanceof Error ? reason.message : "Painel temporariamente indisponível.");
      })
      .finally(() => setChecking(false));
    return () => controller.abort();
  }, [clearSessionExpiry, loadReviews, scheduleSessionExpiry]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { ...actionHeader, "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json() as { authenticated?: boolean; expiresIn?: number; error?: string };
      if (!response.ok || !result.authenticated) throw new Error(result.error || "Não foi possível entrar.");
      if (typeof result.expiresIn !== "number" || !Number.isSafeInteger(result.expiresIn) || result.expiresIn <= 0) {
        throw new Error("Não foi possível validar a duração da sessão.");
      }
      setPassword("");
      setAuthenticated(true);
      scheduleSessionExpiry(result.expiresIn);
      await loadReviews();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível entrar.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setError("");
    try {
      const response = await fetch("/api/admin/session", { method: "DELETE", credentials: "same-origin", headers: actionHeader });
      if (!response.ok) throw new Error("Não foi possível encerrar a sessão agora.");
      clearSessionExpiry();
      setAuthenticated(false);
      setReviews([]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível encerrar a sessão agora.");
    }
  }

  async function moderate(review: ModeratedReview, action: "approve" | "reject") {
    setBusyId(review.id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/reviews/${encodeURIComponent(review.id)}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { ...actionHeader, "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Não foi possível atualizar esta avaliação.");
      setNotice(action === "approve" ? "Avaliação aprovada e publicada." : "Avaliação rejeitada e mantida fora do site.");
      await loadReviews();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível atualizar esta avaliação.");
    } finally {
      setBusyId("");
    }
  }

  const pendingCount = reviews.filter((review) => review.status === "pending").length;

  return (
    <section className="moderation-card" aria-labelledby="moderation-title">
      <div className="moderation-heading">
        <span className="moderation-shield"><ShieldCheck size={21} /></span>
        <div>
          <span className="eyebrow">Área privada</span>
          <h1 className="display-type" id="moderation-title">Avaliações</h1>
          <p>Revise os comentários antes de publicá-los no cardápio.</p>
        </div>
      </div>

      {checking ? (
        <p className="moderation-state">Verificando acesso…</p>
      ) : !authenticated ? (
        <form className="moderation-login" onSubmit={handleLogin}>
          <label className="review-field">
            <span>Senha de administradora</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error && <p className="review-notice error" role="alert">{error}</p>}
          <button className="review-submit" type="submit" disabled={submitting}>
            {submitting ? "Entrando…" : "Acessar avaliações"}
          </button>
          <p className="review-privacy-note">Acesso reservado à responsável pelo estabelecimento.</p>
        </form>
      ) : (
        <div className="moderation-content">
          <div className="moderation-toolbar">
            <p><strong>{pendingCount}</strong> {pendingCount === 1 ? "avaliação aguardando" : "avaliações aguardando"}</p>
            <div>
              <button className="moderation-quiet-button" type="button" onClick={() => void loadReviews()} aria-label="Atualizar avaliações">
                <RefreshCw size={16} /> Atualizar
              </button>
              <button className="moderation-quiet-button" type="button" onClick={() => void handleLogout()}>
                <LogOut size={16} /> Sair
              </button>
            </div>
          </div>
          {error && <p className="review-notice error" role="alert">{error}</p>}
          {notice && <p className="review-notice success" role="status">{notice}</p>}
          {reviews.length === 0 ? (
            <p className="moderation-empty">Ainda não há avaliações enviadas.</p>
          ) : (
            <div className="moderation-list">
              {reviews.map((review) => (
                <article className="moderation-review" key={review.id}>
                  <div className="moderation-review-top">
                    <div>
                      <h2>{review.name}</h2>
                      <StarLine rating={review.rating} />
                    </div>
                    <span className={`moderation-status ${review.status}`}>
                      {review.status === "pending" ? "Pendente" : review.status === "approved" ? "Aprovada" : "Rejeitada"}
                    </span>
                  </div>
                  <p className="moderation-comment">{review.comment}</p>
                  <time dateTime={review.createdAt}>{formattedDate(review.createdAt)}</time>
                  {review.status === "pending" && (
                    <div className="moderation-review-actions">
                      <button type="button" className="moderation-approve" disabled={busyId === review.id} onClick={() => void moderate(review, "approve")}>
                        <Check size={16} /> {busyId === review.id ? "Salvando…" : "Aprovar e publicar"}
                      </button>
                      <button type="button" className="moderation-reject" disabled={busyId === review.id} onClick={() => void moderate(review, "reject")}>
                        <X size={16} /> Rejeitar
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
