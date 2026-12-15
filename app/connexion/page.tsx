'use client';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Erreur } from '@/components/Feedback';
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
      <h1 className="titre text-4xl font-bold">{mode === 'connexion' ? 'Connexion' : 'Créer mon compte'}</h1>

      <div role="tablist" className="grid grid-cols-2 gap-2">
        {(['connexion', 'inscription'] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setErreur(''); }}
            className={`btn ${mode === m ? 'btn-primaire' : 'btn-contour'}`}>{m === 'connexion' ? 'Se connecter' : "S'inscrire"}</button>
        ))}
      </div>

      <form onSubmit={envoyer} className="carte space-y-4">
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
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="carte flex min-h-14 cursor-pointer items-center gap-3"><input type="radio" name="role" value="benevole" defaultChecked className="h-6 w-6" /> Bénévole</label>
              <label className="carte flex min-h-14 cursor-pointer items-center gap-3"><input type="radio" name="role" value="organisateur" className="h-6 w-6" /> Organisateur</label>
            </div></fieldset>
        )}
        <Erreur>{erreur}</Erreur>
        <button type="submit" disabled={occupe} className="btn btn-primaire w-full">{mode === 'connexion' ? 'Me connecter' : 'Créer mon compte'}</button>
      </form>

      {isDemo && (
        <section className="carte space-y-3 border-2 border-dashed border-mer-600" aria-labelledby="demo">
          <h2 id="demo" className="titre text-2xl font-bold">Essayer sans compte (démo)</h2>
          <p>Mode démonstration : les données restent sur votre appareil.</p>
          <button className="btn btn-vert w-full" disabled={occupe} onClick={() => agir(() => api.signInDemo('jm'))}>Me connecter en tant que Jean-Michel (bénévole)</button>
          <button className="btn btn-contour w-full" disabled={occupe} onClick={() => agir(() => api.signInDemo('org'))}>Organisatrice démo</button>
        </section>
      )}
    </div>
  );
}
