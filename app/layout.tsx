import type { Metadata, Viewport } from 'next';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import AuthProvider from '@/components/AuthProvider';
import Nav from '@/components/Nav';
import ConsentBanner from '@/components/ConsentBanner';

export const metadata: Metadata = {
  title: 'Eco-Sea · Agir aujourd’hui, préserver demain',
  description: 'Les bénévoles de la rade de Brest se retrouvent pour ramasser les déchets du littoral. Trouvez un ramassage, inscrivez-vous, mesurez votre impact.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg', apple: '/icon-192.png' },
};
export const viewport: Viewport = { themeColor: '#0b5c78', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen pb-24 md:pb-0">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-[2000] focus:bg-white focus:p-3">Aller au contenu</a>
        <AuthProvider>
          <Nav />
          <main id="contenu" className="mx-auto max-w-5xl px-4 py-6">{children}</main>
          <footer className="mx-auto max-w-5xl px-4 pb-10 text-base text-mer-900">
            <p>Eco-Sea · Rade de Brest · <a className="underline" href="/confidentialite">Confidentialité</a> · <a className="underline" href="/meteo">Météo des déchets</a></p>
          </footer>
          <ConsentBanner />
        </AuthProvider>
      </body>
    </html>
  );
}
