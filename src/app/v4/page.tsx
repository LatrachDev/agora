import Image from "next/image";
import MoroccoGrid from "@/components/morocco-grid";
import { ArrowRight, Handshake, Users, UserRound, ChartNoAxesColumnIncreasing, Lightbulb, Building2, MapPin, TrendingUp, ArrowLeftRight, Globe2, Database, Map, MessageCircle, FileText, Compass } from "lucide-react";
import Navigation, { Logo } from "@/components/navigation";
import { ScrollEffects } from "@/components/portfolio-motion";
import SectionMotion from "./section-motion";
import Dynamics from "./dynamics";
import CountUp from "./count-up";
import { InquiryForm } from "./forms";
import c from "@/data/content.json";
import "./v4.css";

const audienceIcons = [UserRound, ChartNoAxesColumnIncreasing, Lightbulb, Users];
const opportunityIcons = [ChartNoAxesColumnIncreasing, Building2, MapPin, TrendingUp, ArrowLeftRight, Users];
const stepIcons = [MessageCircle, FileText, Compass, Users, ChartNoAxesColumnIncreasing];
const statIcons = [Users, Globe2, Database, Map];

function Cta() { return <a className="cta" href="#contact">Parler de votre projet <ArrowRight size={14} aria-hidden="true" /></a>; }
function Waves({ flip = false, footer = false }: { flip?: boolean; footer?: boolean }) {
  return <Image className={"v4-waves" + (flip ? " v4-waves-left" : "") + (footer ? " v4-footer-ornament" : "")} src={footer ? "/images/footer-golden-greek-d-ecorative-waves.png" : "/images/Elegant-golden-wave-lines.png"} width={footer ? 428 : 1151} height={footer ? 189 : 551} sizes="(max-width: 760px) 90vw, 650px" alt="" aria-hidden="true" />;
}
function Words({ text, from = 0 }: { text: string; from?: number }) {
  return <>{text.split(" ").map((word, i) => <span key={i}><span className="v4-word" style={{ "--i": from + i } as React.CSSProperties}><span>{word}</span></span>{" "}</span>)}</>;
}
function Marquee() {
  const items = [...c.opportunities, ...c.opportunities];
  return <div className="v4-marquee" aria-hidden="true"><div className="v4-marquee-track">{[0, 1].map(k => <ul key={k}>{items.map((item, i) => <li key={i}>{item}<span /></li>)}</ul>)}</div></div>;
}
function Heading({ label, children, center = false }: {label:string; children:React.ReactNode; center?:boolean}) {
  return <div className={"v4-heading" + (center ? " v4-centered" : "")}><div className="v4-label">{label}</div><h2>{children}</h2><span className="v4-rule" /></div>;
}
function Photo({ name, alt, className = "" }: {name:string;alt:string;className?:string}) {
  return <div className={"v4-photo " + className}><Image src={`/images/${name}.webp`} fill sizes="(max-width: 760px) 90vw, 42vw" alt={alt}/></div>;
}

export default function VersionFour() {
  return <div className="agora-v4">
    <a className="skip" href="#contenu">Aller au contenu</a>
    <Navigation />
    <main id="contenu">
      <div className="v4-progress" aria-hidden="true"><i /></div>
      <ScrollEffects /><SectionMotion /><Dynamics />
      <section className="v4-hero">
        <Image className="v4-hero-art" src="/images/coast.webp" fill preload sizes="100vw" alt="Une arche blanche ouverte sur la Méditerranée et un olivier" />
        <div className="v4-container v4-hero-copy"><div><h1><Words text="Entreprenez En" /><em><Words text="Méditerranée" from={2} /></em><br/><Words text="Avec Un Réseau Qui Ouvre" from={3} /><br/><Words text="Les Bonnes Portes." from={8} /></h1></div><div><p>{c.hero}</p><Cta /></div></div>
      </section>
      <Marquee />
      <section className="v4-section v4-about">
        <Waves flip/><div className="v4-container"><Heading label="01 / Qui sommes-nous ?" center>Une Passerelle Entre La{" "}<br/>France Et La Méditerranée</Heading><div className="v4-grid-two">{c.about.map((text,i)=>{const Icon=i===0?Handshake:Users;return <article className="v4-card v4-about-card" key={text}><span className="v4-icon"><Icon aria-hidden="true"/></span><p>{text}</p></article>})}</div></div>
      </section>
      <section className="v4-section"><Waves/><div className="v4-container v4-split v4-services"><div><Heading label="02 / Qu’est-ce qu’on fait ?">Nous Vous Aidons À Faire Avancer Votre Projet</Heading><p className="v4-lead">{c.servicesIntro[0]}</p><p className="v4-aside">{c.servicesIntro[1]}</p><Cta/></div><div className="v4-service-grid">{c.services.map(([title,desc])=><article className="v4-card" key={title}><h3>{title}</h3><p>{desc}</p></article>)}</div></div></section>
      <section className="v4-section"><Waves flip/><div className="v4-container v4-split audience-layout"><Photo name="professionnels" alt="Une équipe de professionnels échange autour d’un projet" className="v4-team"/><div><Heading label="03 / À qui s’adresse Agora Invest Méditerranée ?">Pour Les Professionnels Basés En France</Heading><p>{c.audienceIntro}</p><div className="v4-audiences">{c.audience.map(([title,desc],i)=>{const Icon=audienceIcons[i];return <article className="v4-card" key={title}><span className="v4-icon"><Icon aria-hidden="true"/></span><div><h3>{title}</h3><p>{desc}</p></div></article>})}</div></div></div></section>
      <section className="v4-section v4-sea"><Waves/><div className="v4-container"><Heading label="04 / Pourquoi la Méditerranée ?" center>Des Territoires Différents, De{" "}<br/>Nombreuses Possibilités</Heading><div className="v4-split"><div><p>{c.sea}</p><p>Elle offre notamment des possibilités de :</p><ul className="v4-opportunities">{c.opportunities.map((title,i)=>{const Icon=opportunityIcons[i];return <li className="v4-card" key={title}><span className="v4-icon"><Icon aria-hidden="true"/></span><h3>{title}</h3></li>})}</ul></div><Photo name="bassin" alt="Carte du bassin méditerranéen entre l’Europe, l’Afrique et le Moyen-Orient" className="v4-map"/></div><aside className="v4-territory"><p>{c.seaEnd}</p></aside><div className="v4-statistics"><Image className="v4-statistics-art" src="/images/Mediterranean Cliffs and Turquoise Waters.png" fill sizes="82vw" alt="" aria-hidden="true"/><h3>La Méditerranée en quelques chiffres</h3><dl>{c.stats.map(([value,desc],i)=>{const Icon=statIcons[i];return <div key={value}><Icon aria-hidden="true"/><div><dt><CountUp value={value} /></dt><dd>{desc}</dd></div></div>})}</dl></div></div></section>
      <section className="v4-section"><Waves flip/><div className="v4-container v4-split"><MoroccoGrid /><div><Heading label="05 / Le Maroc : un territoire de référence">Une Expertise Particulièrement Développée Au Maroc</Heading>{c.morocco.map(text=><p key={text}>{text}</p>)}<Cta/></div></div></section>
      <section className="v4-section"><Waves/><div className="v4-container"><Heading label="06 / Comment travaillons-nous ensemble ?">Un Accompagnement Qui{" "}<br/>Commence Par Votre Projet</Heading><ol className="v4-process">{c.steps.map(([title,desc],i)=>{const Icon=stepIcons[i];return <li className="v4-card" key={title}><span className="v4-number">{i+1}</span><div><h3>{title}</h3><p>{desc}</p></div><span className="v4-icon"><Icon aria-hidden="true"/></span></li>})}</ol><div className="v4-trips"><h3>Et lorsque le terrain compte</h3><p>{c.trips}</p><Cta/></div></div></section>
      <section id="contact" className="v4-section v4-contact"><Waves/><div className="v4-container v4-split"><div><Heading label="07 / Votre projet">Parlons De Votre Projet En Méditerranée</Heading>{c.contact.map(text=><p key={text}>{text}</p>)}</div><InquiryForm configured={!!process.env.CONTACT_WEBHOOK_URL}/></div></section>
    </main>
    <footer className="v4-footer"><Waves flip footer/><Waves footer/><div className="v4-container v4-footer-grid"><div><a href="#accueil"><Logo/></a><p>{c.audienceIntro}</p></div><nav aria-label="Navigation de pied de page"><a href="#accueil">Accueil</a><a href="#actualites">Actualités</a></nav><div id="actualites"><h3>Newsletter</h3><p>{c.newsletter}</p><InquiryForm short configured={!!process.env.NEWSLETTER_WEBHOOK_URL}/></div></div><div className="v4-copyright">© 2026 AGORA INVEST MÉDITERRANÉE - Tous droits réservés.</div></footer>
  </div>;
}


