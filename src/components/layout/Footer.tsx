import Image from "next/image";
import { ArrowUp, ArrowUpRight, AtSign, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { SETTINGS } from "@/data/settings";

export function Footer() {
  return (
    <footer className="site-footer" id="contato">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="footer-logo-link" href="#inicio" aria-label="Voltar ao início — Manga & Frescor">
              <Image src="/brand/logo.svg" alt="Manga & Frescor" width={480} height={132} />
            </a>
            <p className="footer-note">Sua pausa refrescante do dia.</p>
            <p className="footer-order-note">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Pedidos confirmados pelo atendimento humano.</span>
            </p>
          </div>

          <div className="footer-column">
            <h2 className="footer-label">Nosso endereço</h2>
            <div className="footer-address-row">
              <MapPin size={19} aria-hidden="true" />
              <div>
                <address>
                  {SETTINGS.businessAddress}
                  <span>{SETTINGS.serviceArea}</span>
                </address>
                <a className="footer-directions" href={SETTINGS.mapsUrl} target="_blank" rel="noopener noreferrer">
                  Como chegar <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="footer-column">
            <h2 className="footer-label">Fale com a gente</h2>
            <div className="footer-contact-list">
              <a className="footer-contact-link" href={SETTINGS.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label={`Conversar pelo WhatsApp: ${SETTINGS.whatsappNumber}`}>
                <MessageCircle size={18} aria-hidden="true" />
                <span>
                  <strong>WhatsApp</strong>
                  <small>{SETTINGS.whatsappNumber}</small>
                </span>
                <ArrowUpRight className="footer-contact-arrow" size={16} aria-hidden="true" />
              </a>
              <a className="footer-contact-link" href={SETTINGS.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${SETTINGS.instagramHandle}`}>
                <AtSign size={18} aria-hidden="true" />
                <span>
                  <strong>Instagram</strong>
                  <small>{SETTINGS.instagramHandle}</small>
                </span>
                <ArrowUpRight className="footer-contact-arrow" size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{SETTINGS.brandName} · {SETTINGS.serviceArea}</span>
          <a href="#inicio">Voltar ao início <ArrowUp size={14} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}
