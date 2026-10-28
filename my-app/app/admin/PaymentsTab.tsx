'use client';
import { useState, SubmitEvent, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import type { Tables } from  '../utils/types';
import moment from 'moment';

type Client = Tables<'profiles'>;
type Payment = Tables<'payments'>;

export default function PaymentsTab(){
    const [clients, setClients] = useState<Client[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
    const [paymentMonth,setPaymentMonth] = useState(moment().format("YYYY-MM"));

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
        .select('*')
        .order('period', {ascending: false})
        if (error){
            console.error(error)
            return;
        }
        setPayments(payments);
    }

    useEffect(() => {
    async function getData() {
        await getClients();
        await getPayments();
    }
    getData();
    }, []);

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
        await getPayments();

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
        await getPayments();
    }

    async function generatePayments() {
        const date = `${paymentMonth}-01`;
        const activeClients = clients.filter((c) => c.is_active === true && c.monthly_fee > 0)
        if (activeClients.length === 0){
            window.alert('Žádní aktivní klienti s poplatkem');
            return;
        } 
        const data = activeClients.map((c) => ({user_id: c.id, amount: c.monthly_fee, period: date}));
        const {error, count} = await supabase
        .from('payments')
        .upsert(data, {onConflict: 'user_id,period', ignoreDuplicates: true, count : 'exact'})
        if (error){
            console.error(error);
            return;
        }
        window.alert(`Vytvořeno plateb: ${count}`);
        await getPayments();
    }
    return(
        <>
            <h2>Platby</h2>
            {!editingPayment && 
            <section className='generatePayments narrow'>
                <h3>Generovat platby</h3>
                <input type='month' value={paymentMonth}
                    onChange={(e) => setPaymentMonth(e.target.value)}/>
                <button onClick={generatePayments}>Generovat</button>
            </section>}
            {editingPayment && (
                <section className='narrow'>
                    <h3>Upravit</h3>
                    <form onSubmit={handleSavePayment}>
                        <div>
                            <label>Částka<input type= 'number' value={editingPayment.amount.toString()} min = {0} 
                                onChange={(e) => setEditingPayment({...editingPayment,amount:Number(e.target.value)})}/>
                            </label>
                        </div>
                        <div>
                            <label htmlFor = 'status'>Stav
                            <select name = 'status' id='status' onChange={(e) => setEditingPayment({...editingPayment,status: e.target.value})} value={editingPayment.status} required>
                                <option value = 'pending'>Čekající</option>
                                <option value = 'paid'>Zaplacena</option>
                            </select>
                            </label>
                        </div>
                        <div className='actions'>
                            <button type='submit'>Uložit</button>
                            <button type = 'button' onClick={() => setEditingPayment(null)}>Zrušit</button>
                        </div>
                    </form>
                </section>
            )}
            <section>
                <table className='payments desktop'>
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
                                <td>{moment(p.period).format('MM/YYYY')}</td>
                                <td>{p.amount} Kč</td>
                                <td>{p.status === 'paid' ? <span className="badge green">Zaplacena</span> : <span className="badge red">Čekající</span>}</td>
                                <td>
                                    <div className='actions'>
                                        <button onClick={() => setEditingPayment(p)}>Upravit</button>
                                        <button onClick={() => handleDeletePayment(p)}>Smazat</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className='mobile'>
                    {payments.map( p => (
                            <div key={p.id} className='card'>
                                <div className="card-row">
                                    <span>{clients.find((client) => client.id === p.user_id)?.name} {clients.find((client) => client.id === p.user_id)?.surname}</span>
                                    {p.status === 'paid' ? <span className="badge green">Zaplacena</span> : <span className="badge red">Čekající</span>}
                                </div>
                                <div className="card-row small">
                                    <span>{moment(p.period).format('MM/YYYY')}</span>
                                    <span>{p.amount} Kč</span>
                                </div>
                                <div className='actions'>
                                        <button onClick={() => setEditingPayment(p)}>Upravit</button>
                                        <button onClick={() => handleDeletePayment(p)}>Smazat</button>
                                </div>
                            </div>
                        ))}
                </div>
            </section>
        </>
    )
}