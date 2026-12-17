import "./v2.css";
import BackgroundFilm from "./background-film";
import Image from "next/image";
import MoroccoGrid from "@/components/morocco-grid";
import { ArrowUpRight } from "lucide-react";
import Navigation, { Logo } from "@/components/navigation";
import OpportunityRibbon from "@/components/opportunity-ribbon";
import {
  PortfolioHero,
  ScrollEffects,
  TransitionSection,
} from "@/components/portfolio-motion";
import ServiceJourney from "@/components/service-journey";
import Reveal from "@/components/reveal";
import { InquiryForm } from "@/components/forms";
import c from "@/data/content.json";

function Label({ children }: { children: React.ReactNode }) {
  return <div className="eyebrow">{children}</div>;
}
function Cta() {
  return (
    <a className="cta" href="#contact">
      Parler de votre projet <ArrowUpRight size={18} />
    </a>
  );
}
function Photo({
  name,
  alt,
  priority = false,
}: {
  name: string;
  alt: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={"/images/" + name + ".webp"}
      fill
      sizes="(max-width: 760px) 95vw, 50vw"
      alt={alt}
      preload={priority}
    />
  );
}

export default function VersionTwo() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Agora Invest Méditerranée",
            description: c.about[0],
          }),
        }}
      />
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <Navigation />
      <main id="contenu" className="agora-v2">
        <ScrollEffects />
        <PortfolioHero
          art={
            <div className="v2-panorama">
              <Image
                src="/images/agora-bg.png"
                fill
                preload
                sizes="100vw"
                alt=""
              />
            </div>
          }
        >
          {" "}
          <h1>
            <Reveal>
              Entreprenez en <em>Méditerranée</em>
            </Reveal>{" "}
            <Reveal delay={0.06}>
              avec un réseau qui ouvre les bonnes portes.
            </Reveal>
          </h1>
          <Reveal delay={0.12}>
            <p>{c.hero}</p>
            <Cta />
          </Reveal>
        </PortfolioHero>
        <div className="portfolio-body">
          <OpportunityRibbon />
          <TransitionSection id="association" className="wash">
            <div className="wrap section association-layout">
              <figure>
                <div className="photo association-photo">
                  <Photo
                    name="passage"
                    alt="Un ferry franchit les digues d’un port méditerranéen"
                  />
                </div>
              </figure>
              <div>
                <Label>01 / Qui sommes-nous ?</Label>
                <h2>Une passerelle entre la France et la Méditerranée</h2>
                {c.about.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </TransitionSection>
          <TransitionSection className="wrap section v2-services">
            <Label>02 / Qu’est-ce qu’on fait ?</Label>
            <div className="split">
              <h2>Nous vous aidons à faire avancer votre projet</h2>
              <div>
                {c.servicesIntro.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <Cta />
          </TransitionSection>
          <ServiceJourney />
          <TransitionSection className="wash" id="apres-services">
            <div className="wrap section split audience-layout">
              <div className="photo audience-photo">
                <Photo
                  name="professionnels"
                  alt="Professionnels réunis autour d’un projet"
                />
              </div>
              <div>
                <Label>03 / À qui s’adresse Agora Invest Méditerranée ?</Label>
                <h2>Pour les professionnels basés en France</h2>
                <p>{c.audienceIntro}</p>
                <div className="audiences">
                  {c.audience.map(([title, desc], i) => (
                    <article key={title}>
                      <span>0{i + 1}</span>
                      <div>
                        <h3>{title}</h3>
                        <p>{desc}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </TransitionSection>
          <div className="v2-sea">
            <BackgroundFilm />
            <TransitionSection className="wrap section v2-sea-copy">
              <Label>04 / Pourquoi la Méditerranée ?</Label>
              <h2>Des territoires différents, de nombreuses possibilités</h2>
              <p>{c.sea}</p>
              <div className="v2-opportunities">
                <p>Elle offre notamment des possibilités de :</p>
                <ul className="opps">
                  {c.opportunities.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              </div>
              <p className="v2-sea-end">{c.seaEnd}</p>
            </TransitionSection>
          </div>
          <TransitionSection className="band">
            <div className="wrap">
              <h2>La Méditerranée en quelques chiffres</h2>
              <dl>
                {c.stats.map(([value, desc]) => (
                  <div key={value}>
                    <dt>{value}</dt>
                    <dd>{desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </TransitionSection>
          <TransitionSection className="wrap section split">
            <MoroccoGrid />
            <div>
              <Label>05 / Le Maroc : un territoire de référence</Label>
              <h2>Une expertise particulièrement développée au Maroc</h2>
              {c.morocco.map((v) => (
                <p key={v}>{v}</p>
              ))}
              <Cta />
            </div>
          </TransitionSection>
          {/* 06 / Comment travaillons-nous ensemble ? — now shown in the horizontal ServiceJourney section.
          <TransitionSection className="wash">
            <div className="wrap section">
              <Label>06 / Comment travaillons-nous ensemble ?</Label>
              <h2>Un accompagnement qui commence par votre projet</h2>
              <ol className="steps">
                {c.steps.map(([title, desc], i) => (
                  <li key={title}>
                    <Reveal delay={i * 0.04}>
                      <span>0{i + 1}</span>
                      <h3>{title}</h3>
                      <p>{desc}</p>
                    </Reveal>
                  </li>
                ))}
              </ol>
              <aside className="field-note">
                <div className="photo field-photo">
                  <Photo
                    name="terrain"
                    alt="Vue sur les installations portuaires depuis le quai"
                  />
                </div>
                <div className="field-copy">
                  <h3>Et lorsque le terrain compte</h3>
                  <p>{c.trips}</p>
                  <Cta />
                </div>
              </aside>
            </div>
          </TransitionSection>
          */}
          <TransitionSection id="contact" className="wrap section split">
            <div>
              <Label>07 / Votre projet</Label>
              <h2>Parlons de votre projet en Méditerranée</h2>
              {c.contact.map((v) => (
                <p key={v}>{v}</p>
              ))}
              <div className="photo contact-photo">
                <Photo name="contact" alt="Deux entrepreneurs échangent sur leur projet avec un conseiller, en terrasse face à la Méditerranée" />
              </div>
            </div>
            <InquiryForm configured={!!process.env.CONTACT_WEBHOOK_URL} />
          </TransitionSection>
        </div>
      </main>
      <footer>
        <div className="wrap">
          <div className="footgrid">
            <div>
              <a href="#accueil" className="footlogo">
                <Logo white />
              </a>
              <p>{c.audienceIntro}</p>
              <nav>
                <a href="#accueil">Accueil</a>
                <a href="#actualites">Actualités</a>
              </nav>
            </div>
            <div id="actualites">
              <h2>Newsletter</h2>
              <p>{c.newsletter}</p>
              <InquiryForm
                short
                configured={!!process.env.NEWSLETTER_WEBHOOK_URL}
              />
            </div>
          </div>
          <div className="legal">
            © 2026 AGORA INVEST MÉDITERRANÉE - Tous droits réservés.
          </div>
        </div>
      </footer>
    </>
  );
}
