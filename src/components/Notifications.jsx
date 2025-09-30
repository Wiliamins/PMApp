import React, { useEffect, useState } from 'react'
import { listNotifications, markRead } from '../storage'

const labels = {
  TASK_CREATED:'Task created',
  STATUS_CHANGED:'Status changed',
  TASK_REOPENED:'Task reopened',
  TASK_ASSIGNED:'Task assigned',
  TASK_COMMENT:'New comment',
  FILE_UPLOADED:'File uploaded',
  TASK_DELETED:'Task deleted',
  PROJECT_DELETED:'Project deleted'
}

export default function Notifications(){
  const [items,setItems]=useState([]); const [open,setOpen]=useState(false)
  const load=async()=>{ setItems(await listNotifications()) }
  useEffect(()=>{ load() },[])
  const onToggle=async()=>{ setOpen(o=>!o) }
  const markAll = async ()=>{ if(items.length){ await markRead(items.map(x=>x.id)); await load() } }
  return (<div className="bell" style={{position:'relative'}}>
    <button className="icon-btn" onClick={onToggle}>🔔</button>
    {items.length>0 && <span className="bell-badge">{items.length}</span>}
    {open && (
      <div className="dropdown" onClick={e=>e.stopPropagation()}>
        <div className="toolbar" style={{justifyContent:'space-between',padding:'8px 10px'}}>
          <b>Notifications</b>
          <button className="secondary" onClick={markAll} disabled={!items.length}>Mark all read</button>
        </div>
        <hr/>
        {items.length===0 && <div className="item">No notifications</div>}
        {items.map(n=> <div key={n.id} className="item">
          <div><b>{labels[n.type]||n.type}</b></div>
          <div style={{fontSize:12,opacity:.8,wordBreak:'break-word'}}>{n.payload}</div>
        </div>)}
      </div>
    )}
  </div>)
}
