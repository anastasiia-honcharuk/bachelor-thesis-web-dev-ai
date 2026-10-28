"use client";
import { useRouter } from 'next/navigation'
import { supabase } from '../utils/supabase';
import { useState, useEffect, SubmitEvent } from 'react';
import type { Tables } from  '../utils/types';
import moment from 'moment';

type Client = Tables<'profiles'>;
type PR = Tables<'personal_records'>;
type Competition = Tables<'competitions'>;
type Payment = Tables<'payments'>;

function countdownDays(days: number) {
  if (days === 0) return 'Dnes!';
  if (days === 1) return 'Zítra';
  if (days >= 2 && days <= 4) return `${days} dny`;
  return `${days} dní`;
}

export default function Dashboard() {
  const [client, setClient] = useState<Client | null>(null);
  const [prs,setPrs] = useState<PR |null>(null);
  const [competitions,setCompetitions] = useState<Competition[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [editingPrs, setEditingPrs] = useState<PR | null>(null)

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login')
  }

  async function getComps(){
    const {data, error} = await supabase
        .from('competitions')
        .select('*')
        .gte('date', moment().format('YYYY-MM-DD'))
        .order('date',{ascending: true});
    if (error) {
        console.error(error);
        return;
    }
    setCompetitions(data);
  }
  
  async function getPrs(id:string) {
    const {data, error} = await supabase
        .from('personal_records')
        .select('*')
        .eq('user_id',id)
        .single()
        if (error) {
            console.error(error);
            return;
        }
    setPrs(data);
  }

  async function getPayments(id:string) {
    const {data, error} = await supabase
        .from('payments')
        .select('*')
        .eq('user_id', id)
        .order('period', {ascending: false})
    if (error) {
            console.error(error);
            return;
        }
    setPayments(data);
  }

  const router = useRouter();
  useEffect(() => {
    async function checkAuth() {
        const {data:{user}} = await supabase.auth.getUser();
        if (!user) {
            router.push('/login');
            return;
        }
        const { data: profile} = await supabase
        .from('profiles')
        .select('*')
        .eq('id',user.id)
        .single()
        if (profile?.role === 'admin') {
            router.push('/admin');
            return;
        }
        async function getData(id:string) {
          await getComps();
          await getPrs(id);
          await getPayments(id);}
        setClient(profile);
        await getData(user.id);
      }   
      checkAuth();
  }, [router]);
  
  async function handleEditPrs(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingPrs) {return;}
    const {error} = await supabase
    .from('personal_records')
    .update({
      'bench_kg':editingPrs?.bench_kg,
      'bench_rpe':editingPrs?.bench_rpe,
      'squat_kg': editingPrs?.squat_kg,
      'squat_rpe': editingPrs?.squat_rpe,
      'deadlift_kg': editingPrs?.deadlift_kg,
      'deadlift_rpe': editingPrs?.deadlift_rpe
    })
    .eq('user_id',editingPrs?.user_id);
    if (error) {
            console.error(error);
            return;
        }
    await getPrs(editingPrs.user_id);
    setEditingPrs(null);
  }
  async function handleCheckout(p:Payment) {
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    const res = await fetch('/api/checkout', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              id: p.id,
              full_name:`${client?.name} ${client?.surname}`
            })});
    const result = await res.json();
    if (!res.ok){
        console.log(result.error);
        return;
    }
    if (result.url) {
      window.location.assign(result.url);
    }
  }

  return (
    <main className='dashboard'>
      <header>
        <h1>Dashboard</h1>
        <button onClick={handleLogout}>Odhlásit se</button>
      </header>
      <div className="row">
      <section>
        <h2>Profil</h2>
        <p>Jméno: {client?.name} {client?.surname}</p>
        <p>E-mail: {client?.email}</p>
        <p>Měsíční poplatek: {client?.monthly_fee} Kč</p>
        {client?.personal_plan_url && <p><a href = {client.personal_plan_url} target = "_blank">Tréninkový plán</a></p>}
      </section>
      {editingPrs ? (<section>
        <form onSubmit={handleEditPrs}>
          <div>
            <label>Dřep (kg)
              <input type = 'number' value = {editingPrs?.squat_kg ?? ''} step = {0.5} min = {20}
              onChange={(e) => setEditingPrs({...editingPrs, squat_kg: e.target.value === '' ? null : Number(e.target.value)})}/>
            </label>
          </div>
          <div>
            <label>Dřep RPE
              <input type = 'number' value = {editingPrs?.squat_rpe ?? ''} step = {0.5} min = {6} max = {10}
              onChange={(e) => setEditingPrs({...editingPrs, squat_rpe: e.target.value === '' ? null : Number(e.target.value)})}/>
            </label>
          </div>
          <div>
            <label>Bench press (kg)
              <input type = 'number' value = {editingPrs?.bench_kg ?? ''} step = {0.5} min = {20}
              onChange={(e) => setEditingPrs({...editingPrs, bench_kg: e.target.value === '' ? null : Number(e.target.value)})}/>
            </label>
          </div>
          <div>
            <label>Bench press RPE
              <input type = 'number' value = {editingPrs?.bench_rpe ?? ''} step = {0.5} min = {6} max = {10}
              onChange={(e) => setEditingPrs({...editingPrs, bench_rpe: e.target.value === '' ? null : Number(e.target.value)})}/>
            </label>
          </div>
          <div>
            <label>Mrtvý tah (kg)
              <input type = 'number' value = {editingPrs?.deadlift_kg ?? ''} step = {0.5} min = {20}
              onChange={(e) => setEditingPrs({...editingPrs, deadlift_kg: e.target.value === '' ? null : Number(e.target.value)})}/>
            </label>
          </div>
          <div>
            <label>Mrtvý tah RPE
              <input type = 'number' value = {editingPrs?.deadlift_rpe ?? ''} step = {0.5} min = {6} max = {10}
              onChange={(e) => setEditingPrs({...editingPrs, deadlift_rpe: e.target.value === '' ? null : Number(e.target.value)})}/>
            </label>
          </div>
          <div className="actions">
            <button type='submit'>Uložit</button>
            <button type='button' onClick={() => setEditingPrs(null)}>Zrušit</button>
          </div>
        </form>
      </section>) : (
      <section>
        <h2>Osobní rekordy (1 RM)</h2>
        <table>
          <thead>
            <tr>
              <th>Cvik</th>
              <th>Váha (kg)</th>
              <th>RPE</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Dřep</td><td>{prs?.squat_kg}</td><td>{prs?.squat_rpe}</td></tr>
            <tr><td>Bench press</td><td>{prs?.bench_kg}</td><td>{prs?.bench_rpe}</td></tr>
            <tr><td>Mrtvý tah</td><td>{prs?.deadlift_kg}</td><td>{prs?.deadlift_rpe}</td></tr>            
          </tbody>
        </table>
        <button onClick={() => setEditingPrs(prs)}>Upravit</button>
      </section>)}
      </div>
      <section>
        <h2>Nadcházející závody</h2>
        <table className='desktop'>
          <thead>
            <tr>
              <th>Název</th>
              <th>Datum</th>
              <th>Místo</th>
              <th>Odpočet</th>
            </tr>
          </thead>
          <tbody>
            {competitions.map((c) => (<tr key = {c.id}>
              <td>{c.name}</td>
              <td>{moment(c.date).format('D.M.YYYY')}</td>
              <td>{c.location}</td>
              <td>{countdownDays(moment(c.date).diff(moment().startOf('day'), 'days'))}</td>
            </tr>))}
          </tbody>
        </table>
        <div className='mobile'>
          {competitions.map((c) => (<div key = {c.id} className='card'>
              <span>{c.name}</span>
              <div className='card-row small'>
              <span>{moment(c.date).format('D.M.YYYY')}</span>
              <span>{c.location}</span>
              </div>
              <span className='red-text'>{countdownDays(moment(c.date).diff(moment().startOf('day'), 'days'))}</span>
            </div>))}
        </div>
      </section>
      <section>
        <h2>Platby</h2>
        <table className='payments desktop'>
          <thead>
            <tr>
              <th>Měsíc</th>
              <th>Částka</th>
              <th>Stav</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (<tr key={p.id}>
              <td>{moment(p.period).format('MM/YYYY')}</td>
              <td>{p.amount} Kč</td>
              <td>{p.status === 'paid' ? <span className="badge green">Zaplacena</span> : <span className="badge red">Čekající</span>}</td>
              <td>{p.status === 'pending' && (<button onClick={() => handleCheckout(p)}>Zaplatit</button>)}</td>
            </tr>))}
          </tbody>
        </table>
        <div className='mobile'>
          {payments.map((p) => (<div key={p.id} className='card'>
            <div className="card-row">
              <span>{moment(p.period).format('MM/YYYY')}</span>
              <span>{p.amount} Kč</span>
            </div>
            <div className="card-row">
              {p.status === 'paid' ? <span className="badge green">Zaplacena</span> : <span className="badge red">Čekající</span>}
              {p.status === 'pending' && (<button onClick={() => handleCheckout(p)}>Zaplatit</button>)}
            </div>
          </div>))}
        </div>
      </section>
    </main>
  );
}