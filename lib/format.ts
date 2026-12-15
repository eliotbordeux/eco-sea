export const formatDate = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const formatKg = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
export const aujourdhui = () => new Date().toISOString().slice(0, 10);
