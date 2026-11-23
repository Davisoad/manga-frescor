"use client";

import Image from "next/image";
import { ArrowRight, ShoppingBag, X, Menu } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  itemCount: number;
  onOpenCart: () => void;
}

const links = [
  { href: "#inicio", label: "Início" },
  { href: "#cardapio", label: "Cardápio" },
  { href: "#categorias", label: "Categorias" },
  { href: "#avaliacoes", label: "Avaliações" },
  { href: "#contato", label: "Contato" },
];

export function Header({ itemCount, onOpenCart }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand-link" href="#inicio" aria-label="Manga & Frescor — início">
          <Image src="/brand/logo.svg" alt="Manga & Frescor" width={480} height={132} priority />
        </a>

        <nav className="header-nav" aria-label="Navegação principal">
          {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>

        <div className="header-actions">
          <button className="cart-trigger" type="button" onClick={onOpenCart} aria-label={`Abrir carrinho, ${itemCount} itens`}>
            <ShoppingBag size={17} strokeWidth={1.8} />
            <span className="cart-trigger-label">Carrinho</span>
            <span className="cart-count" aria-live="polite">{itemCount}</span>
          </button>
          <button className="header-order" type="button" onClick={onOpenCart}>
            Pedir agora <ArrowRight size={15} />
          </button>
          <button
            className="mobile-nav-toggle"
            type="button"
            aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="mobile-nav-panel" aria-label="Navegação móvel">
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>{link.label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}
