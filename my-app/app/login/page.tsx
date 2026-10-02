"use client";
import React, { useState, SubmitEvent } from 'react'

export default function Page() {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      console.log(email, password);
      setLoading(false);
    }, 500);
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