import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listTasks } from '../storage'
export default function MyTasks(){
  const [items,setItems]=useState([])
  const load=async()=>{ setItems(await listTasks(1)) }
  useEffect(()=>{ load() },[])
  return (<div><h2>My tasks</h2>{items.map(t=>(<div className="card" key={t.id}><div><Link to={`/tasks/${t.id}`}>#{t.id} {t.title}</Link></div><div className="badge">{t.status}</div></div>))}</div>)
}
