'use client';
import { useRouter } from 'next/navigation'
import { supabase } from '../utils/supabase';
import React, { useState, SubmitEvent, useEffect } from 'react';
import type { Tables } from  '../utils/types';
import moment from 'moment';

export default function AdminPage() {
    type Client = Tables<'profiles'>;
    type Competition = Tables<'competitions'>;
    type Payment = Tables<'payments'>;
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('clients');
    const [clients, setClients] = useState<Client[]>([]);
    const [competitions,setCompetitions] = useState<Competition[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [editingClient,setEditingClient] = useState<Client | null>();
    const [editingComp, setEditingComp] = useState<Competition | null>();
    const [editingPayment,setEditingPayment] = useState<Payment | null>();

    async function getClients() {
    const {data: clients, error} = await supabase
    .from('profiles')
    .select('*')
    .eq('role','client');
    if (error) {
        console.error(error);
        return;
    }
    setClients(clients);
    }
    async function getPayments(){
        const {data: payments, error} = await supabase
        .from('payments')
        .select('*, profiles(name, surname)')
        if (error){
            console.error(error)
            return;
        }
        setPayments(payments);
    }
    async function getCompetitions() {
        const {data: competitions, error} = await supabase
        .from('competitions')
        .select('*')
        if (error) {
            console.error(error);
            return;
        }
        setCompetitions(competitions)
    }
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
        async function getData() {
            await getClients();
            await getCompetitions();
            await getPayments();
        }
        checkAuth();
        getData();
    }, [router]);

    function handleLogout() {
        supabase.auth.signOut();
        router.push('/login');
    }
    function handleTabChange(t: string) {
        setActiveTab(t);
    }
    async function handleSaveClient(e: SubmitEvent<HTMLFormElement>){
        e.preventDefault();
        if (!editingClient){
            return;
        }
        const {error} = await supabase
        .from('profiles')
        .update({
            name: editingClient?.name,
            surname: editingClient?.surname,
            monthly_fee: editingClient?.monthly_fee,
            personal_plan_url: editingClient?.personal_plan_url,
            is_active: editingClient?.is_active
        })
        .eq('id',editingClient.id)
        if (error){
            console.error(error);
            return;
        }
        setEditingClient(null);
        getClients();
    }
    async function handleDeleteClient(c:Client) {
        if (!confirm(`Opravdu smazat klienta ${c.name} ${c.surname}?`)) return;
        const {error} = await supabase
        .from('profiles')
        .delete()
        .eq('id',c.id)
        if (error){
            console.error(error);
            return;
        }
        getClients();
    }
    async function handleSaveComp(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!editingComp){
            return;
        }
        const {error} = await supabase
        .from('competitions')
        .update({
            name: editingComp.name,
            date: editingComp.date,
            location: editingComp.location
        })
        .eq('id',editingComp.id)
        if (error) {
            console.error(error);
            return;
        }
        setEditingComp(null);
        getCompetitions();
    }
    async function handleDeleteComp(c:Competition) {
        if (!confirm(`Opravdu smazat zavod ${c.name}?`)) return;
        const {error} = await supabase
        .from('competitions')
        .delete()
        .eq('id',c.id)
        if (error){
            console.error(error);
            return;
        }
        getCompetitions()
    }

    async function handleSavePayment(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!editingPayment){
            return;
        }
        const {error} = await supabase
        .from('payments')
        .update({
            amount:editingPayment.amount,
            status: editingPayment.status
        })
        .eq('id',editingPayment.id)
        if (error){
            console.error(error);
            return;
        }
        setEditingPayment(null);
        getPayments();

    }
    async function handleDeletePayment(p:Payment) {
        if (!confirm(`Opravdu smazat platbu?`)) return;
        const {error} = await supabase
        .from('payments')
        .delete()
        .eq('id',p.id)
        if (error){
            console.error(error);
            return;
        }
        getPayments();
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
            <>
            <h2>Klienti</h2>
            {editingClient && (<section>
                <h3>Upravit</h3>
                <form onSubmit={handleSaveClient}>
                    <div>
                        <label>Jméno</label>
                        <input type='text'value={editingClient.name}
                        onChange={(e) => setEditingClient({...editingClient, name: e.target.value })}/>
                    </div>
                    <div>
                        <label>Příjmení</label>
                        <input type='text' value={editingClient.surname}
                        onChange={(e) => setEditingClient({...editingClient, surname: e.target.value})}/>
                    </div>
                    <div>
                        <label>Poplatek</label>
                        <input type='number' value={editingClient.monthly_fee}
                        onChange={(e) => setEditingClient({...editingClient, monthly_fee: Number(e.target.value)})}/>
                    </div>
                    <div>
                        <label>Tréninkový plán</label>
                        <input type='url' value={editingClient.personal_plan_url ? editingClient.personal_plan_url:''}
                        onChange={(e) => setEditingClient({...editingClient, personal_plan_url:e.target.value})}/>
                    </div>
                    <div>
                        <label>Aktivní</label>
                        <input type='radio' name ='is_active' id='active-true' checked={editingClient.is_active}
                        onChange={(e) => setEditingClient({...editingClient, is_active: true})}/>
                        <label htmlFor='active-true'>Ano</label>
                        <input type='radio' name ='is_active' id='active-false' checked={!editingClient.is_active}
                        onChange={(e) => setEditingClient({...editingClient, is_active: false})}/>
                        <label htmlFor='active-false'>Ne</label>
                    </div>
                    <button type='submit'>Ulozit</button>
                    <button type='button' onClick={() => setEditingClient(null)}>Zrusit</button>
                </form>
                </section>)}
            <section>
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
                        {clients.map( c => (
                            <tr key = {c.id}>
                                <td>{c.name ?? '-'}</td>
                                <td>{c.surname ?? '-'}</td>
                                <td>{c.email}</td>
                                <td>{c.monthly_fee} KČ</td>
                                <td>{c.personal_plan_url ? (<a href={c.personal_plan_url}>Otevřít</a>) : 'Nepřiřazeno'}</td>
                                <td>{c.is_active ? 'Ano' : 'Ne'}</td>
                                <td>
                                    <div>
                                        <button onClick={() => setEditingClient(c)}>Upravit</button>
                                        <button onClick={() => handleDeleteClient(c)}>Smazat</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
            </>
        )}
        {activeTab === 'competitions' && (
            <>
            <h2>Závody</h2>
            {editingComp && (<section>
                <h3>Upravit</h3>
                <form onSubmit={handleSaveComp}>
                    <div>
                        <label>Název</label>
                        <input type = 'text' value={editingComp.name}
                        onChange={(e)=>setEditingComp({...editingComp,name:e.target.value})}/>
                    </div>
                    <div>
                        <label>Datum</label>
                        <input type='date' value={editingComp.date}
                        onChange={(e) => setEditingComp({...editingComp,date:e.target.value})}/>
                    </div>
                    <div>
                        <label>Místo</label>
                        <input type='text' value={editingComp.location ? editingComp.location : ''}
                        onChange={(e) => setEditingComp({...editingComp,location:e.target.value})}/>
                    </div>
                    <button type='submit'>Upravit</button>
                    <button type='button' onClick={() => setEditingComp(null)}>Zrusit</button>
                </form>
            </section>)}
            <section>
                <table>
                    <thead>
                        <tr>
                            <th>Název</th>
                            <th>Datum</th>
                            <th>Místo</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {competitions.map( c => (
                            <tr key={c.id}>
                                <td>{c.name}</td>
                                <td>{moment(c.date).format('YYYY-MM')}</td>
                                <td>{c.location}</td>
                                <td>
                                    <div>
                                        <button onClick={() => setEditingComp(c)}>Upravit</button>
                                        <button onClick={() => handleDeleteComp(c)}>Smazat</button>
                                    </div>
                                </td>
                            </tr>
                        )
                        )}
                    </tbody>
                </table>
            </section>
            </>
        )}
        {activeTab === 'payments' && (
            <>
            <h2>Platby</h2>
            {editingPayment && (
                <section>
                    <h3>Upravit</h3>
                    <form onSubmit={handleSavePayment}>
                        <div>
                            <label>Částka</label>
                            <input type= 'number' value={editingPayment.amount} onChange={(e) => setEditingPayment({...editingPayment,amount:Number(e.target.value)})}/>
                        </div>
                        <div>
                            <label htmlFor = 'status' defaultValue={editingPayment.status}>Stav</label>
                            <select name = 'status' id='status' onChange={(e) => setEditingPayment({...editingPayment,status: e.target.value})}>
                                <option value = 'pending'>Cekajici</option>
                                <option value = 'paid'>Zaplacena</option>
                            </select>
                        </div>
                        <button type='submit'>Upravit</button>
                        <button onChange={() => setEditingPayment(null)}>Zrusit</button>
                    </form>
                </section>
            )}
            <section>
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
                    <tbody>
                        {payments.map( p => (
                            <tr key={p.id}>
                                <td>{clients.find((client) => client.id === p.user_id)?.name} {clients.find((client) => client.id === p.user_id)?.surname}</td>
                                <td>{p.period}</td>
                                <td>{p.amount}</td>
                                <td>{p.status}</td>
                                <td>
                                    <div>
                                        <button onClick={() => setEditingPayment(p)}>Upravit</button>
                                        <button onClick={() => handleDeletePayment(p)}>Smazat</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
            </>
        )}

    </main>
    
);
}