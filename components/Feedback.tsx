export function Erreur({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return <p role="alert" className="rounded-xl border-2 border-corail bg-red-50 p-3 text-base font-semibold text-corail">{children}</p>;
}
export function Succes({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return <p role="status" className="rounded-xl border-2 border-algue-700 bg-algue-100 p-3 text-base font-semibold text-algue-700">{children}</p>;
}
export function Chargement({ texte = 'Chargement…' }: { texte?: string }) {
  return <p role="status" className="py-8 text-center text-lg">{texte}</p>;
}
