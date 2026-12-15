// US15 - Pied de page avec le lien vers la politique de confidentialité
import Link from "next/link";

export default function PiedDePage() {
  return (
    <footer className="mt-8 flex flex-wrap justify-center gap-4 border-t px-4 py-6 text-gray-600">
      <span>Eco-Sea – Agir aujourd&apos;hui, préserver demain</span>
      <Link href="/confidentialite" className="underline">Confidentialité</Link>
    </footer>
  );
}
