'use client';
import { useState, SubmitEvent, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import type { Tables } from  '../utils/types';

type Client = Tables<'profiles'>;

export default function ClientsTab(){
    const [clients, setClients] = useState<Client[]>([]);
    const [editingClient,setEditingClient] = useState<Client | null>(null);
    const [showAddClient, setShowAddClient] = useState(false);

    async function getClients() {
    const {data: clients, error} = await supabase
    .from('profiles')
    .select('*')
    .eq('role','client')
    .order('is_active', {ascending: false})
    .order('surname', {ascending: true})
    .order('name', {ascending: true});
    
    if (error) {
        console.error(error);
        return;
    }
    setClients(clients);
    }

    useEffect(() => {
    async function getData() {
        await getClients();
    }
    getData();
    }, []);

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
    await getClients();
    }

    async function handleDeleteClient(c:Client) {
        if (!confirm(`Opravdu smazat klienta ${c.name} ${c.surname}?`)) return;
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        const res = await fetch('/api/delete-user', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify({id: c.id})});
        const result = await res.json();
        if (!res.ok){
            console.log(result.error);
            return;
        }
        await getClients();
    }

    async function handleAddClient(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        const form =  e.target;
        const formData = new FormData(form);
        const formJson = Object.fromEntries(formData.entries());
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        const res = await fetch('/api/create-user', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify(formJson)});
        const result = await res.json();
        if (!res.ok){
            console.log(result.error);
            return;
        }
        setShowAddClient(false);
        await getClients();
    }

    return(
        <>
            <h2>Klienti</h2>
            {!editingClient && !showAddClient && <button onClick = {() => setShowAddClient(true)}>Přidat klienta</button>}
            {showAddClient && (<section className='narrow'>
                <h3>Přidat</h3>
                <form onSubmit={handleAddClient}>
                    <div>
                        <label>Jméno<input type = 'text' name = 'name' required/></label>
                    </div>
                    <div>
                        <label>Příjmení<input type = 'text' name = 'surname' required/></label>
                    </div>
                    <div>
                        <label>E-mail<input type = 'email' name = 'email' required/></label>
                    </div>
                    <div>
                        <label>Heslo<input type = "password" name = "password" required minLength={6} /></label>
                    </div>
                    <div>
                        <label>Poplatek<input type = 'number' name = 'monthly_fee' defaultValue={0} min={0} required/></label>
                    </div>
                    <div>
                        <label>Tréninkový plán<input type = 'url' name = 'personal_plan_url'/></label>
                    </div>
                    <div className='actions'>
                        <button type = 'submit'>Přidat</button>
                        <button type = 'button' onClick = {() => setShowAddClient(false)}>Zrušit</button>
                    </div>
                </form>
            </section>)
            }
            {editingClient && (<section className='narrow'>
                <h3>Upravit</h3>
                <form onSubmit={handleSaveClient}>
                    <div>
                        <label>Jméno<input type = 'text' value = {editingClient.name}
                            onChange = {(e) => setEditingClient({...editingClient, name: e.target.value })} required/>
                        </label>
                    </div>
                    <div>
                        <label>Příjmení<input type = 'text' value = {editingClient.surname}
                            onChange = {(e) => setEditingClient({...editingClient, surname: e.target.value})} required/>
                        </label>
                    </div>
                    <div>
                        <label>Poplatek<input type = 'number'
                            value = {editingClient.monthly_fee.toString()} onChange = {(e) => setEditingClient({...editingClient, monthly_fee: Number(e.target.value)})} required/>
                        </label>
                    </div>
                    <div>
                        <label>Tréninkový plán<input type = 'url' 
                            value = {editingClient.personal_plan_url ? editingClient.personal_plan_url:''}
                            onChange = {(e) => setEditingClient({...editingClient, personal_plan_url:e.target.value})}/>
                        </label>
                    </div>
                    <div>
                        <fieldset>
                            <legend>Aktivní</legend>
                            <input type = 'radio' name = 'is_active' id = 'active-true' checked = {editingClient.is_active}
                                onChange = {() => setEditingClient({...editingClient, is_active: true})}/>
                            <label htmlFor = 'active-true'>Ano</label>
                            <input type = 'radio' name = 'is_active' id = 'active-false' checked = {!editingClient.is_active}
                                onChange = {() => setEditingClient({...editingClient, is_active: false})}/>
                            <label htmlFor = 'active-false'>Ne</label>
                        </fieldset>
                    </div>
                    <div className='actions'>
                        <button type = 'submit'>Uložit</button>
                        <button type = 'button' onClick = {() => setEditingClient(null)}>Zrušit</button>
                    </div>
                </form>
                </section>)}
            <section>
                <table className='desktop'>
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
                                <td>{c.name}</td>
                                <td>{c.surname}</td>
                                <td>{c.email}</td>
                                <td>{c.monthly_fee} Kč</td>
                                <td>{c.personal_plan_url ? (<a href={c.personal_plan_url}>Otevřít</a>) : 'Nepřiřazeno'}</td>
                                <td>{c.is_active ? 'Ano' : 'Ne'}</td>
                                <td>
                                    <div className='actions'>
                                        <button onClick = {() => {setEditingClient(c);setShowAddClient(false)}}>Upravit</button>
                                        <button onClick = {() => handleDeleteClient(c)}>Smazat</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className='mobile'>
                    {clients.map( c => (
                            <div key = {c.id} className='card'>
                                <span>{c.name} {c.surname}</span>
                                <div className="card-row small">
                                    <span>{c.email}</span>
                                    <span>{c.monthly_fee} Kč</span>
                                </div>
                                {c?.personal_plan_url && <a href = {c.personal_plan_url} target = "_blank">Tréninkový plán</a>}
                                <div className='actions'>
                                    <button onClick = {() => {setEditingClient(c);setShowAddClient(false)}}>Upravit</button>
                                    <button onClick = {() => handleDeleteClient(c)}>Smazat</button>
                                </div>
                            </div>
                        ))}
                </div>
            </section>
            </>
    )
}