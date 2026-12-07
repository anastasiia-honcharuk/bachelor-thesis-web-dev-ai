"use client";
import { supabase } from "../utils/supabase";
import React, { useState, SubmitEvent , useEffect } from 'react';
import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter();
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);

  useEffect(() => {
        async function getUser() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user){return;}
            const {data: profile} = await supabase
            .from('profiles')
            .select('role')
            .eq('id',user.id)
            .single()
            router.push(profile?.role === 'admin' ? '/admin' : '/dashboard')
        }
        getUser();
        }, [router]);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
    } else {
      const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();
      router.push(profile?.role === 'admin' ? '/admin' : '/dashboard');
    }
    setLoading(false);
  }
  return (
    <main className="login">
      <form onSubmit = {handleSubmit}>
        <h1>Přihlášení</h1>
        <div>
          <label>E-mail
            <input type = "email" required placeholder = "vas@email.cz" onChange={(e) => (setEmail(e.target.value))}/>
          </label>
        </div>
        <div>
          <label>Heslo
            <input type = "password" required placeholder = "Zadejte heslo" onChange={(e) => (setPassword(e.target.value))}/>
          </label>
        </div>
        <button type = "submit" disabled={loading}>Přihlásit se</button>
        {loading && <p>Načítání...</p>}
        {error && <p>{error}</p>}
      </form>
    </main>
  );
}