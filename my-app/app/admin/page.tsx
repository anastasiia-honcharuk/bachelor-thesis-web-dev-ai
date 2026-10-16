'use client';
import { useRouter } from 'next/navigation'
import { supabase } from '../utils/supabase';
import { useState, useEffect } from 'react';
import ClientsTab from './ClientsTab';
import CompetitionsTab from './CompetitionsTab';
import PaymentsTab from './PaymentsTab';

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
        {activeTab === 'clients' && <ClientsTab/>}
        {activeTab === 'competitions' && <CompetitionsTab/>}        
        {activeTab === 'payments' && <PaymentsTab/>}
    </main>
);
}