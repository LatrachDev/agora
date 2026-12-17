import Image from "next/image";

const tiles = [
  "Port de Tanger Med et porte-conteneurs",
  "Riad marocain avec bassin intérieur",
  "Tour Mohammed VI à Rabat",
  "Escalier bleu de Chefchaouen",
  "Quartier d’affaires de Casablanca",
  "Désert du Sahara et tapis rouge",
];

/** Six photos of Morocco in a fixed 3 × 2 grid, identical on every version and screen size. */
export default function MoroccoGrid({ className = "" }: { className?: string }) {
  return (
    <div
      className={"morocco-grid " + className}
      role="group"
      aria-label="Le Maroc en six vues"
    >
      {tiles.map((alt, i) => (
        <figure key={i} className="morocco-tile">
          <Image
            src={`/images/lemaroc/tile-${i + 1}.webp`}
            fill
            sizes="(max-width: 760px) 30vw, 16vw"
            alt={alt}
          />
        </figure>
      ))}
    </div>
  );
}
