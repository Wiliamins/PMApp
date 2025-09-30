import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { listTasks, createTask, setStatus, assignTask, listTeam, buildProjectICS, getProject, setGithubRepo, deleteTask, markDone } from '../storage'

const cols=['Todo','In Progress','Review','Done']

export default function ProjectView(){
  const { pid } = useParams()
  const [tasks,setTasks]=useState([])
  const [team,setTeam]=useState([])
  const [title,setTitle]=useState('')
  const [desc,setDesc]=useState('')
  const [q,setQ]=useState(''); const [status,setStatusFilter]=useState('')
  const [project,setProject]=useState(null)
  const [repo,setRepo]=useState('')

  const load=async()=>{ 
    setTasks(await listTasks(pid, {q,status})); 
    setTeam(await listTeam(pid));
    const p = await getProject(pid); setProject(p); setRepo(p?.github_repo||'')
  }
  useEffect(()=>{ load() },[pid,q,status])

  const grouped=useMemo(()=>{ const g={'Todo':[],'In Progress':[],'Review':[],'Done':[]}; tasks.forEach(t=>g[t.status]?.push(t)); return g },[tasks])

  const create=async()=>{ if(!title.trim())return; await createTask(pid,{title,description:desc}); setTitle(''); setDesc(''); load() }

  // DnD
  const onDragStart = (e, id) => { e.dataTransfer.setData('text/plain', String(id)) }
  const onDragOver = (e) => { e.preventDefault() }
  const onDrop = async (e, toCol) => {
    e.preventDefault()
    const id = Number(e.dataTransfer.getData('text/plain'))
    const from = tasks.find(t=>t.id===id)?.status
    if(!id || !toCol || from===toCol) return
    setTasks(prev => prev.map(t => t.id===id ? {...t, status: toCol} : t))
    await setStatus(id, toCol)
  }

  const onAssign = async (tid, mid) => { await assignTask(tid, mid); load() }
  const changeStatus = async (tid, s) => { await setStatus(tid, s); load() }

  const downloadProjectICS = async ()=>{
    const ics = await buildProjectICS(pid)
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics],{type:'text/calendar'})); a.download = `project-${pid}.ics`; a.click()
  }

  const saveRepo = async ()=>{ await setGithubRepo(pid, repo); const p=await getProject(pid); setProject(p) }

  return (
    <div>
      <div className="card">
        <h2>Project #{pid}</h2>
        <div className="toolbar" style={{gap:12}}>
          <input placeholder="Search tasks..." value={q} onChange={e=>setQ(e.target.value)} style={{maxWidth:260}}/>
          <select value={status} onChange={e=>setStatusFilter(e.target.value)} style={{maxWidth:160}}>
            <option value="">All statuses</option>
            {cols.map(c=><option key={c} value={c}>{c}</option>)}
          </select>
          <Link to={`/projects/${pid}/team`} className="secondary" style={{padding:'8px 12px'}}>Team</Link>
          <Link to={`/projects/${pid}/whiteboard`} className="secondary" style={{padding:'8px 12px'}}>Whiteboard</Link>
          <button className="secondary" onClick={downloadProjectICS}>Download Project .ics</button>
        </div>
        <div className="toolbar" style={{marginTop:8, gap:8}}>
          <input placeholder="Task title" value={title} onChange={e=>setTitle(e.target.value)} style={{maxWidth:240}}/>
          <input placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} style={{flex:1}}/>
          <button onClick={create}>Create task</button>
        </div>
        <div className="toolbar" style={{marginTop:8, gap:8}}>
          <input placeholder="GitHub repo URL (e.g. https://github.com/user/repo)" value={repo} onChange={e=>setRepo(e.target.value)} style={{flex:1}}/>
          <button className="secondary" onClick={saveRepo}>Save</button>
          {project?.github_repo ? <a className="secondary" href={project.github_repo} target="_blank" style={{padding:'8px 12px'}}>Open Repo</a> : null}
        </div>
      </div>

      <div className="columns">
        {cols.map(col => (
          <div key={col}>
            <div className="col-title"><b>{col}</b><span className="badge">{grouped[col].length}</span></div>
            <div className="kanban-col" onDragOver={onDragOver} onDrop={(e)=>onDrop(e,col)}>
              {grouped[col].map(t => (
                <div key={t.id} className="task-card" draggable onDragStart={(e)=>onDragStart(e,t.id)}>
                  <div style={{display:'flex',justifyContent:'space-between',gap:8}}>
                    <div><Link to={`/tasks/${t.id}`}>#{t.id} {t.title}</Link></div>
                    <div className="badge">{t.status}</div>
                  </div>
                  <div className="toolbar" style={{gap:8, marginTop:6}}>
                    <small>Assignee:</small>
                    <select value={t.assignee_id||''} onChange={e=>onAssign(t.id, e.target.value)}>
                      <option value="">—</option>
                      {team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                    <small>Status:</small>
                    <select value={t.status} onChange={e=>changeStatus(t.id, e.target.value)}>
                      {cols.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button className="secondary" onClick={async()=>{ await markDone(t.id); await load() }}>Mark Done</button>
                    <button className="secondary" onClick={async()=>{ await deleteTask(t.id); await load() }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
