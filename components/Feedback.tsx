import { IconAlerte, IconCheck } from './Icons';

export function Erreur({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return <p role="alert" className="retour retour-err"><span className="rond"><IconAlerte /></span><span>{children}</span></p>;
}
export function Succes({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return <p role="status" className="retour retour-ok"><span className="rond"><IconCheck anime /></span><span>{children}</span></p>;
}
export function Chargement({ texte = 'Chargement…' }: { texte?: string }) {
  return <p role="status" className="flex items-center justify-center gap-3 py-12 text-lg text-[#4a6370]"><span className="rond-attente" aria-hidden />{texte}</p>;
}
