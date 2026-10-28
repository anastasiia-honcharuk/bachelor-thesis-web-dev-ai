'use client';
import { useState, SubmitEvent, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import type { Tables } from  '../utils/types';
import moment from 'moment';

type Competition = Tables<'competitions'>;

export default function CompetitionsTab(){
    const [competitions,setCompetitions] = useState<Competition[]>([]);
    const [editingComp, setEditingComp] = useState<Competition | null>(null);
    const [showAddComp, setShowAddComp] = useState(false);

    async function getCompetitions() {
        const {data: competitions, error} = await supabase
        .from('competitions')
        .select('*')
        .gte('date', moment().format('YYYY-MM-DD'))
        .order('date')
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
        if (!confirm(`Opravdu smazat závod ${c.name}?`)) return;
        const {error} = await supabase
        .from('competitions')
        .delete()
        .eq('id',c.id)
        if (error){
            console.error(error);
            return;
        }
        await getCompetitions()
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
        await getCompetitions();
    }
    return(
    <>
        <h2>Nadcházející závody</h2>
        {!editingComp && !showAddComp && <button onClick = {() => setShowAddComp(true)}>Přidat závod</button>}
        {showAddComp && <section className='narrow'>
            <h3>Přidat</h3>
            <form onSubmit={handleAddComp}>
                <div>
                    <label>Název<input type = 'text' name = 'name' required/></label>
                </div>
                <div>
                    <label>Datum<input type = 'date' name = 'date' required/></label>
                </div>
                <div>
                    <label>Místo<input type = 'text' name = 'location'/></label>
                </div>
                <div className='actions'>
                    <button type = 'submit'>Přidat</button>
                    <button type = 'button' onClick = {() => setShowAddComp(false)}>Zrušit</button>
                </div>
            </form>
            </section>}
        {editingComp && (<section className='narrow'>
            <h3>Upravit</h3>
            <form onSubmit={handleSaveComp}>
                <div>
                    <label>Název<input type = 'text' value = {editingComp.name}
                        onChange = {(e)=>setEditingComp({...editingComp,name:e.target.value})} required/>
                    </label>
                </div>
                <div>
                    <label>Datum<input type = 'date' value = {editingComp.date}
                        onChange = {(e) => setEditingComp({...editingComp,date:e.target.value})} required/>
                    </label>
                </div>
                <div>
                    <label>Místo<input type='text' value={editingComp.location ? editingComp.location : ''}
                        onChange = {(e) => setEditingComp({...editingComp,location:e.target.value})}/>
                    </label>
                </div>
                <div className='actions'>
                    <button type = 'submit'>Uložit</button>
                    <button type = 'button' onClick={() => setEditingComp(null)}>Zrušit</button>
                </div>
            </form>
        </section>)}
        <section>
            <table className='desktop'>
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
                            <td>{moment(c.date).format('D.M.YYYY')}</td>
                            <td>{c.location}</td>
                            <td>
                                <div className='actions'>
                                    <button onClick = {() => {setEditingComp(c); setShowAddComp(false)}}>Upravit</button>
                                    <button onClick = {() => handleDeleteComp(c)}>Smazat</button>
                                </div>
                            </td>
                        </tr>
                    )
                    )}
                </tbody>
            </table>
            <div className='mobile'>
                {competitions.map((c) => (
                    <div key = {c.id} className='card'>
                        <span>{c.name}</span>
                        <div className='card-row small'>
                            <span>{moment(c.date).format('D.M.YYYY')}</span>
                            <span>{c.location}</span>
                        </div>
                        <div className='actions'>
                            <button onClick = {() => {setEditingComp(c); setShowAddComp(false)}}>Upravit</button>
                            <button onClick = {() => handleDeleteComp(c)}>Smazat</button>
                        </div>
                    </div>))}
            </div>
            </section>
    </>
    )}
    