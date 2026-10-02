"use client";
import { supabase } from "../utils/supabase";
import React, { useState, SubmitEvent } from 'react';
import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter();
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);
  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
    } else {
      const { data: profile, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();
      router.push(profile?.role === 'admin' ? '/admin' : '/dashboard');
    }
    setLoading(false);
  }
  return (
    <main>
      <h1>Přihlášení</h1>
      <form onSubmit = {handleSubmit}>
        <div>
          <label>E-mail:</label>
          <input type = "email" placeholder = "vas@email.cz" onChange={(e) => (setEmail(e.target.value))}/>
        </div>
        <div>
          <label>Heslo:</label>
          <input type = "password" placeholder = "Zadejte heslo" onChange={(e) => (setPassword(e.target.value))}/>
        </div>
        <button type = "submit" disabled={loading}>Přihlásit se</button>
        {loading && <p>Načítání...</p>}
        {error && <p>{error}</p>}
      </form>
    </main>
  );
}