import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { listProjects, addProject, deleteProject } from '../storage'

export default function Projects(){
  const [items,setItems]=useState([]); const [name,setName]=useState('')
  const nav = useNavigate()
  const load=async()=>{ setItems(await listProjects()) }
  useEffect(()=>{ load() },[])
  const create=async()=>{ if(!name.trim())return; const id = await addProject(name); setName(''); await load(); nav(`/projects/${id}`) }
  const del=async(id)=>{ if(!confirm('Delete project and all data?')) return; await deleteProject(id); await load() }

  return (
    <div>
      <h2>Projects</h2>
      <div className="card">
        <div className="toolbar">
          <input placeholder="New project name" value={name} onChange={e=>setName(e.target.value)} style={{flex:1}}/>
          <button onClick={create}>Create</button>
        </div>
      </div>
      <div>
        {items.map(p=>(
          <div className="card" key={p.id}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center', gap:12}}>
              <div>
                <div><b>{p.name}</b></div>
                {p.github_repo && <div><a href={p.github_repo} target="_blank">Repo</a></div>}
              </div>
              <div className="toolbar">
                <Link className="secondary" to={`/projects/${p.id}`}>Open</Link>
                <button className="secondary" onClick={()=>del(p.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
