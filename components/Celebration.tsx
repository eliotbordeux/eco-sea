/** Petite pluie de confettis (CSS seul, ~1,8 s, masquée si « réduire les animations »). Déterministe : pas de souci d'hydratation. */
const COULEURS = ['#ff6b4a', '#ffb627', '#1fa463', '#12b5c4', '#0877a3', '#ffffff'];
export default function Celebration({ n = 28 }: { n?: number }) {
  return (
    <div className="confettis" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 3) * 0.4;
        const force = 120 + ((i * 53) % 140);
        return <i key={i} style={{ ['--x' as string]: `${Math.round(Math.cos(a) * force)}px`, ['--y' as string]: `${Math.round(Math.sin(a) * force - 120)}px`, ['--r' as string]: `${(i % 2 ? 1 : -1) * (240 + ((i * 37) % 300))}deg`, ['--dl' as string]: `${(i % 6) * 40}ms`, background: COULEURS[i % COULEURS.length] }} />;
      })}
    </div>
  );
}
