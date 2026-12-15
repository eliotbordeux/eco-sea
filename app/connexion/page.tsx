'use client';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Erreur } from '@/components/Feedback';
import { IconCheck } from '@/components/Icons';
import { api, isDemo } from '@/lib/data';
import type { Role } from '@/lib/types';

export default function Connexion() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [mode, setMode] = useState<'connexion' | 'inscription'>('connexion');
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  const apres = () => {
    const next = new URLSearchParams(window.location.search).get('next');
    router.push(next && next.startsWith('/') ? next : '/carte');
  };
  const agir = async (f: () => Promise<Awaited<ReturnType<typeof api.signIn>>>) => {
    setErreur(''); setOccupe(true);
    try { setUser(await f()); apres(); }
    catch (e) { setErreur((e as Error).message); }
    finally { setOccupe(false); }
  };
  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email')), password = String(f.get('password'));
    if (mode === 'connexion') return agir(() => api.signIn(email, password));
    return agir(() => api.signUp({ email, password, nom: String(f.get('nom')), role: (String(f.get('role') ?? 'benevole') as Role) }));
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="titre text-4xl">{mode === 'connexion' ? 'Connexion' : 'Créer mon compte'}</h1>

      <div role="tablist" className="segments">
        {(['connexion', 'inscription'] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setErreur(''); }}
            type="button">{m === 'connexion' ? 'Se connecter' : "S'inscrire"}</button>
        ))}
      </div>

      <form onSubmit={envoyer} className="carte space-y-5">
        {mode === 'inscription' && (
          <div><label className="label" htmlFor="nom">Votre prénom</label>
            <input id="nom" name="nom" required autoComplete="given-name" className="champ" /></div>
        )}
        <div><label className="label" htmlFor="email">Adresse e-mail</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="champ" /></div>
        <div><label className="label" htmlFor="password">Mot de passe {mode === 'inscription' && '(6 caractères minimum)'}</label>
          <input id="password" name="password" type="password" required minLength={6} autoComplete={mode === 'connexion' ? 'current-password' : 'new-password'} className="champ" /></div>
        {mode === 'inscription' && isDemo && (
          <fieldset><legend className="label">Je suis</legend>
            <div className="grid grid-cols-2 gap-3">
              <label className="pastille radio"><input type="radio" name="role" value="benevole" defaultChecked />Bénévole<span className="coche" aria-hidden><IconCheck size={16} /></span></label>
              <label className="pastille radio"><input type="radio" name="role" value="organisateur" />Organisateur<span className="coche" aria-hidden><IconCheck size={16} /></span></label>
            </div></fieldset>
        )}
        <Erreur>{erreur}</Erreur>
        <button type="submit" disabled={occupe} className="btn btn-primaire w-full">{mode === 'connexion' ? 'Me connecter' : 'Créer mon compte'}</button>
      </form>

      {isDemo && (
        <section className="carte space-y-3 bg-mer-50 border-2 border-dashed border-mer-600/50 shadow-none" aria-labelledby="demo">
          <h2 id="demo" className="titre text-2xl">Essayer sans compte (démo)</h2>
          <p>Mode démonstration : les données restent sur votre appareil.</p>
          <button className="btn btn-vert w-full" disabled={occupe} onClick={() => agir(() => api.signInDemo('jm'))}>Me connecter en tant que Jean-Michel (bénévole)</button>
          <button className="btn btn-contour w-full" disabled={occupe} onClick={() => agir(() => api.signInDemo('org'))}>Organisatrice démo</button>
        </section>
      )}
    </div>
  );
}
