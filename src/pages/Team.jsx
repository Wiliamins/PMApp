import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { listTeam, addMember } from '../storage'

export default function Team(){
  const { pid } = useParams()
  const [items,setItems]=useState([])
  const [first,setFirst]=useState(''); const [last,setLast]=useState(''); const [title,setTitle]=useState(''); const [area,setArea]=useState(''); const [avatar,setAvatar]=useState(null)

  const load = async ()=> setItems(await listTeam(pid))
  useEffect(()=>{ load() },[pid])

  const onAvatar = (e)=>{ const f = e.target.files?.[0]; if(!f) return; const r = new FileReader(); r.onload = ev => setAvatar(ev.target.result); r.readAsDataURL(f) }
  const add = async ()=>{ const name = (first+' '+last).trim(); if(!name) return; await addMember(pid, {name, title, role:'member', area, avatar}); setFirst(''); setLast(''); setTitle(''); setArea(''); setAvatar(null); load() }

  return (
    <div>
      <h2>Project team</h2>
      <div className="card">
        <div className="toolbar" style={{gap:8}}>
          <input placeholder="First name" value={first} onChange={e=>setFirst(e.target.value)} />
          <input placeholder="Last name" value={last} onChange={e=>setLast(e.target.value)} />
          <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <input placeholder="Area" value={area} onChange={e=>setArea(e.target.value)} />
          <input type="file" accept="image/*" onChange={onAvatar}/>
          <button onClick={add}>Add member</button>
        </div>
      </div>
      <div className="columns">
        {items.map(m=> (
          <div key={m.id} className="card">
            <div className="toolbar">
              {m.avatar ? <img src={m.avatar} width={48} height={48} style={{borderRadius:10}}/> : <div className="badge">No photo</div>}
              <div>
                <div><strong>{m.name}</strong></div>
                <div>{m.title || '—'}</div>
              </div>
            </div>
            <div>Role: {m.role}</div>
            <div>Area: {m.area || '—'}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
