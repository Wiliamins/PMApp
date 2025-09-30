import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  getTask, listComments, addComment,
  getMeeting, setMeeting, buildICS,
  reopenTask, listAttachments, addAttachment, listTeam, assignTask
} from '../storage'

export default function TaskView(){
  const { tid } = useParams()
  const [task,setTask]=useState(null)
  const [comments,setComments]=useState([])
  const [text,setText]=useState('')
  const [meeting,setM]=useState(null)
  const [mtitle,setMtitle]=useState(''); const [mstart,setMstart]=useState(''); const [mend,setMend]=useState(''); const [murl,setMurl]=useState('')
  const [files,setFiles]=useState([])
  const [team,setTeam]=useState([])

  const load = async ()=>{
    const t = await getTask(tid)
    setTask(t)
    setComments(await listComments(tid))
    setM(await getMeeting(tid))
    setFiles(await listAttachments(tid))
    if (t) setTeam(await listTeam(t.project_id))
  }
  useEffect(()=>{ load() },[tid])

  const add = async ()=>{ if(!text.trim())return; await addComment(tid, text); setText(''); load() }
  const createMeeting = async ()=>{ if(!mtitle||!mstart||!mend){ alert('Fill title/start/end'); return } await setMeeting(tid, { title: mtitle, start_dt: mstart, end_dt: mend, meet_url: murl, attendees: [] }); setMtitle(''); setMstart(''); setMend(''); setMurl(''); load() }
  const downloadICS = ()=>{ if(!meeting) return; const ics = buildICS(meeting.title, meeting.start_dt, meeting.end_dt, `Task #${tid}: ${task?.title}`, meeting.meet_url||''); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'})); a.download=`meeting-${tid}.ics`; a.click() }
  const doReopen = async ()=>{ const reason = prompt('Reason to reopen?') || ''; await reopenTask(tid, reason); load() }
  const onUpload = async (e)=>{ const f = e.target.files?.[0]; if(!f) return; await addAttachment(tid, f); load() }
  const onAssign = async (e)=>{ await assignTask(tid, e.target.value); load() }

  return (
    <div className="container">
      {task && (
        <div className="card">
          <h2>#{task.id} {task.title}</h2>
          <div className="badge">{task.status}{task.reopened?' · reopened':''}</div>
          <p>{task.description}</p>
          <div className="toolbar">
            <small>Assignee:</small>
            <select value={task.assignee_id||''} onChange={onAssign}>
              <option value="">—</option>
              {team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <button className="secondary" onClick={doReopen}>Reopen</button>
          </div>
        </div>
      )}

      <div className="card">
        <h3>Attachments</h3>
        <input type="file" onChange={onUpload}/>
        <div style={{marginTop:8}}>
          {files.map(f => (
            <div key={f.id} className="card" style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>{f.name}</div>
              <a href={f.dataUrl} download={f.name}>Download</a>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Comments</h3>
        {comments.map(c => (<div key={c.id} className="card"><b>{c.author}</b><div>{c.text}</div></div>))}
        <textarea placeholder="New comment" value={text} onChange={e=>setText(e.target.value)}></textarea>
        <button onClick={add}>Send</button>
      </div>

      <div className="card">
        <h3>Meeting</h3>
        {meeting ? (
          <div>
            <div><b>{meeting.title}</b></div>
            <div>Start: {new Date(meeting.start_dt).toLocaleString()}</div>
            <div>End: {new Date(meeting.end_dt).toLocaleString()}</div>
            {meeting.meet_url && <a href={meeting.meet_url} target="_blank">Join</a>}
            <button className="secondary" style={{marginLeft:8}} onClick={downloadICS}>Download .ics</button>
          </div>
        ) : (
          <div className="toolbar">
            <input placeholder="Title" value={mtitle} onChange={e=>setMtitle(e.target.value)} />
            <input type="datetime-local" value={mstart} onChange={e=>setMstart(e.target.value)} />
            <input type="datetime-local" value={mend} onChange={e=>setMend(e.target.value)} />
            <input placeholder="Meet URL (optional)" value={murl} onChange={e=>setMurl(e.target.value)} />
            <button onClick={createMeeting}>Schedule</button>
          </div>
        )}
      </div>
    </div>
  )
}
