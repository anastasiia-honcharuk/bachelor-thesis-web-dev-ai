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

    async function handleLogout() {
        await supabase.auth.signOut();
        router.push('/login');
    }
    function handleTabChange(t: string) {
        setActiveTab(t);
    }
    return (
    <main className='admin'>
        <header>
            <h1>Admin Panel</h1>
            <button onClick={handleLogout}>Odhlásit se</button>
        </header>
        <nav>
            <button className={activeTab === 'clients' ? 'active' : ''} onClick={() => {handleTabChange('clients')}}>Klienti</button>
            <button className={activeTab === 'competitions' ? 'active' : ''} onClick={() => {handleTabChange('competitions')}}>Závody</button>
            <button className={activeTab === 'payments' ? 'active' : ''} onClick={() => {handleTabChange('payments')}}>Platby</button>
        </nav>
        {activeTab === 'clients' && <ClientsTab/>}
        {activeTab === 'competitions' && <CompetitionsTab/>}        
        {activeTab === 'payments' && <PaymentsTab/>}
    </main>
);
}