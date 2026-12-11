import Image from "next/image";
import { ArrowDown, Leaf, MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import { SETTINGS } from "@/data/settings";

interface HeroSectionProps {
  productCount: number;
  cartItemCount: number;
  onOpenCart: () => void;
}

/** Cada palavra sobe de dentro de uma máscara; o índice define a ordem. */
function Word({ index, children }: { index: number; children: ReactNode }) {
  return <span className="hero-word" data-i={index}><span>{children}</span></span>;
}

const openingMessage = encodeURIComponent("Olá! Gostaria de fazer um pedido na Manga & Frescor!");

export function HeroSection({ productCount, cartItemCount, onOpenCart }: HeroSectionProps) {
  return (
    <section className="hero-section" id="inicio" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Cardápio digital · {SETTINGS.serviceArea}</p>
          <h1 className="display-type hero-title" id="hero-title">
            <Word index={0}>Seu</Word> <Word index={1}>dia</Word> <Word index={2}>merece</Word> <Word index={3}>mais</Word>{" "}
            <em><Word index={4}>sabor</Word> <Word index={5}>e</Word> <Word index={6}>frescor.</Word></em>
          </h1>
          <p className="hero-description">
            Saladas fresquinhas, sucos naturais, açaí e combinações deliciosas para deixar sua rotina mais leve e saborosa.
          </p>
          <div className="hero-actions">
            <a className="button-primary" href="#cardapio">
              Explorar cardápio <ArrowDown size={16} />
            </a>
            {cartItemCount > 0 ? (
              <button className="button-secondary" type="button" onClick={onOpenCart}>
                <MessageCircle size={16} /> Ver pedido e finalizar ({cartItemCount})
              </button>
            ) : (
              <a
                className="button-secondary"
                href={`${SETTINGS.whatsappUrl}?text=${openingMessage}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={16} /> Pedir pelo WhatsApp
              </a>
            )}
          </div>
          <div className="hero-footnote">
            <Leaf size={16} aria-hidden="true" />
            <span>{productCount} produtos no catálogo · pedido confirmado com atendimento humano</span>
          </div>
        </div>

        <div
          className="hero-media-wrap"
          role="img"
          aria-label="Fotografias do mockup de cardápio fornecido no PDF: salada, suco verde e açaí"
        >
          <div className="hero-image-frame">
            <Image
              className="hero-photo hero-photo-salad"
              src="/products/saladas/salada-pdf-reference.jpg"
              alt=""
              width={900}
              height={720}
              sizes="(max-width: 820px) 61vw, 34vw"
              priority
            />
            <Image
              className="hero-photo hero-photo-juice"
              src="/products/sucos/suco-verde-pdf-clean.jpg"
              alt=""
              width={522}
              height={908}
              sizes="(max-width: 820px) 28vw, 15vw"
              priority
            />
            <Image
              className="hero-photo hero-photo-acai"
              src="/products/acai/acai-pdf-clean.jpg"
              alt=""
              width={660}
              height={550}
              sizes="(max-width: 820px) 37vw, 21vw"
            />
          </div>
          <div className="hero-stamp" aria-hidden="true">
            <strong>Mais sabor<br />no seu dia</strong>
            <span>Manga & Frescor</span>
          </div>
        </div>
      </div>
    </section>
  );
}
