"use client";

import { useEffect } from "react";

/**
 * Revela elementos marcados com `data-reveal` quando entram na tela.
 * O que já está visível ao carregar não é escondido, então não há piscada;
 * sem JavaScript ou com movimento reduzido, tudo fica visível.
 */
export function useRevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-revealed", "reveal-play");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

    const tracked = new WeakSet<Element>();
    const track = (element: Element, initial: boolean) => {
      if (tracked.has(element) || element.classList.contains("is-revealed")) return;
      tracked.add(element);
      if (initial && element.getBoundingClientRect().top < window.innerHeight) {
        element.classList.add("is-revealed");
        return;
      }
      observer.observe(element);
    };

    document.querySelectorAll("[data-reveal]").forEach((element) => track(element, true));
    root.classList.add("motion-ready");

    // Cards que aparecem depois (filtro e busca) entram animados.
    const mutations = new MutationObserver(() => {
      document.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach((element) => track(element, false));
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      root.classList.remove("motion-ready");
    };
  }, []);
}
