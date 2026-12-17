'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/browser';

export default function PageConnexion() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');

  async function connecter(e: React.FormEvent) {
    e.preventDefault();
    setErreur('');
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim(), password });
    if (error) return setErreur('Identifiants incorrects.');
    router.push('/espace');
    router.refresh();
  }

  return (
    <main>
      <h1>Connexion</h1>
      <form onSubmit={connecter} className="carte">
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Mot de passe</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Se connecter</button>
        {erreur && <p className="message-err">{erreur}</p>}
      </form>
    </main>
  );
}
