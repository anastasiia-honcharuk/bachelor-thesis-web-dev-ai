"use client";
import { useRouter } from 'next/navigation'
import { supabase } from "../utils/supabase";
import React, { useState, SubmitEvent, useEffect } from 'react';

export default function AdminPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('clients');
    useEffect(() => {
        async function checkAuth() {
            const {data:{user}} = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }
            const { data: profile} = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();
            if (profile?.role !== 'admin') {
                router.push('/dashboard');
                return;
            }
        }
        checkAuth();
    }, [router]);
    function handleLogout() {
        supabase.auth.signOut();
        router.push('/login');
    }
    function handleTabChange(t: string) {
        setActiveTab(t);
    }
    return (
    <main>
        <header>
            <h1>Admin Panel</h1>
            <button onClick={handleLogout}>Odhlásit se</button>
        </header>
        <nav>
            <button onClick={() => {handleTabChange('clients')}}>Klienti</button>
            <button onClick={() => {handleTabChange('competitions')}}>Závody</button>
            <button onClick={() => {handleTabChange('payments')}}>Platby</button>
        </nav>
        {activeTab === 'clients' && (
            <section>
                <h2>Klienti</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Jméno</th>
                            <th>Příjmení</th>
                            <th>E-mail</th>
                            <th>Poplatek</th>
                            <th>Tréninkový plán</th>
                            <th>Aktivní</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {}
                        <tr>
                            <td><div><button>Upravit</button><button>Smazat</button></div></td>
                        </tr>
                    </tbody>
                </table>
            </section>
        )}
        {activeTab === 'competitions' && (
            <section>
                <h2>Závody</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Název závodu</th>
                            <th>Datum</th>
                            <th>Místo</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </section>
        )}
        {activeTab === 'payments' && (
            <section>
                <h2>Platby</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Klient</th>
                            <th>Měsíc</th>
                            <th>Částka</th>
                            <th>Stav</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </section>
        )}

    </main>
    
);
}