'use client';
import { useState, SubmitEvent, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import type { Tables } from  '../utils/types';

type Competition = Tables<'competitions'>;

export default function CompetitionsTab(){
    const [competitions,setCompetitions] = useState<Competition[]>([]);
    const [editingComp, setEditingComp] = useState<Competition | null>(null);
    const [showAddComp, setShowAddComp] = useState(false);

    async function getCompetitions() {
        const {data: competitions, error} = await supabase
        .from('competitions')
        .select('*')
        if (error) {
            console.error(error);
            return;
        }
        setCompetitions(competitions);
    }

    useEffect(() => {
    async function getData() {
        await getCompetitions();
    }
    getData();
    }, []);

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

    async function handleAddComp(e: SubmitEvent<HTMLFormElement>){
        e.preventDefault();
        const formData = new FormData(e.target);
        const formJson = Object.fromEntries(formData.entries());
        const {error} = await supabase
        .from('competitions')
        .insert({name: String(formJson.name),
            date: String(formJson.date),
            location: String(formJson.location)
        });
        if (error){
            console.error(error);
            return;
        }
        setShowAddComp(false);
        getCompetitions();
    }
    return(
    <>
        <h2>Závody</h2>
        {!editingComp && !showAddComp && <button onClick={() => setShowAddComp(true)}>Přidat závod</button>}
        {showAddComp && <section>
            <h3>Přidat</h3>
            <form onSubmit={handleAddComp}>
                <div>
                    <label>Název</label>
                    <input type='text' name='name' required/>
                </div>
                <div>
                    <label>Datum</label>
                    <input type='date' name='date' required/>
                </div>
                <div>
                    <label>Místo</label>
                    <input type='text' name='location'/>
                </div>
                <button type='submit'>Přidat</button>
                <button type='button' onClick={() => setShowAddComp(false)}>Zrusit</button>
            </form>
            </section>}
        {editingComp && (<section>
            <h3>Upravit</h3>
            <form onSubmit={handleSaveComp}>
                <div>
                    <label>Název</label>
                    <input type = 'text' value={editingComp.name}
                    onChange={(e)=>setEditingComp({...editingComp,name:e.target.value})} required/>
                </div>
                <div>
                    <label>Datum</label>
                    <input type='date' value={editingComp.date}
                    onChange={(e) => setEditingComp({...editingComp,date:e.target.value})} required/>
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
                            <td>{c.date}</td>
                            <td>{c.location}</td>
                            <td>
                                <div>
                                    <button onClick={() => {setEditingComp(c); setShowAddComp(false)}}>Upravit</button>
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
    