import type { Metadata, Viewport } from 'next';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import AuthProvider from '@/components/AuthProvider';
import Nav from '@/components/Nav';
import ConsentBanner from '@/components/ConsentBanner';
import PageTransition from '@/components/PageTransition';

export const metadata: Metadata = {
  title: 'Eco-Sea · Agir aujourd’hui, préserver demain',
  description: 'Les bénévoles de la rade de Brest se retrouvent pour ramasser les déchets du littoral. Trouvez un ramassage, inscrivez-vous, mesurez votre impact.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Eco-Sea', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  other: { 'apple-mobile-web-app-capable': 'yes' },
};
export const viewport: Viewport = { themeColor: '#f2f6f8', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-dvh pb-[calc(var(--onglets)+max(14px,env(safe-area-inset-bottom))+1.25rem)]">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-[2000] focus:m-2 focus:rounded-xl focus:bg-white focus:p-3">Aller au contenu</a>
        <AuthProvider>
          <Nav />
          <main id="contenu" className="mx-auto max-w-5xl px-4 py-6 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
            <PageTransition>{children}</PageTransition>
          </main>
          <footer className="mx-auto max-w-5xl px-5 pb-6 text-center text-base text-[#4a6370]">
            <p>Eco-Sea · Rade de Brest · <a className="underline" href="/confidentialite">Confidentialité</a> · <a className="underline" href="/meteo">Météo des déchets</a></p>
          </footer>
          <ConsentBanner />
        </AuthProvider>
      </body>
    </html>
  );
}
