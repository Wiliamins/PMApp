import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getWhiteboard, saveWhiteboard, listWhiteboardFiles, addWhiteboardFile } from '../storage'

export default function Whiteboard(){
  const { pid } = useParams()
  const canvasRef = useRef(null)
  const [color,setColor]=useState('#ffffff')
  const [size,setSize]=useState(4)
  const [strokes,setStrokes]=useState([])
  const [isDown,setIsDown]=useState(false)
  const [files,setFiles]=useState([])

  const drawAll = (ctx)=>{
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
    strokes.forEach(s=>{
      ctx.strokeStyle=s.color; ctx.lineWidth=s.size; ctx.lineCap='round'; ctx.lineJoin='round'
      ctx.beginPath()
      s.points.forEach((p,i)=>{ if(i===0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y) })
      ctx.stroke()
    })
  }

  useEffect(()=>{
    (async()=>{
      const w = await getWhiteboard(pid); setStrokes(w.strokes||[])
      setFiles(await listWhiteboardFiles(pid))
    })()
  },[pid])

  useEffect(()=>{
    const c = canvasRef.current; if(!c) return
    const ctx = c.getContext('2d')
    drawAll(ctx)
  },[strokes])

  const pos = (e)=>{
    const rect = canvasRef.current.getBoundingClientRect()
    const x = (e.touches? e.touches[0].clientX : e.clientX) - rect.left
    const y = (e.touches? e.touches[0].clientY : e.clientY) - rect.top
    return {x,y}
  }

  const down = (e)=>{
    setIsDown(true)
    const p = pos(e)
    const stroke = { color, size, points:[p] }
    setStrokes(prev=>[...prev, stroke])
  }
  const move = (e)=>{
    if(!isDown) return
    const p = pos(e)
    setStrokes(prev=>{
      const arr=[...prev]; arr[arr.length-1].points.push(p); return arr
    })
  }
  const up = async ()=>{
    setIsDown(false)
    await saveWhiteboard(pid, { strokes })
  }

  const undo = async ()=>{
    const next = strokes.slice(0,-1); setStrokes(next); await saveWhiteboard(pid, { strokes: next })
  }
  const clearAll = async ()=>{
    setStrokes([]); await saveWhiteboard(pid, { strokes: [] })
  }
  const onUpload = async (e)=>{
    const f = e.target.files?.[0]; if(!f) return
    await addWhiteboardFile(pid, f); setFiles(await listWhiteboardFiles(pid))
  }

  return (
    <div>
      <h2>Whiteboard — Project #{pid}</h2>
      <div className="card">
        <div className="toolbar" style={{gap:8, flexWrap:'wrap'}}>
          <label>Color <input type="color" value={color} onChange={e=>setColor(e.target.value)} /></label>
          <label>Size <input type="range" min="1" max="30" value={size} onChange={e=>setSize(parseInt(e.target.value))} /></label>
          <button className="secondary" onClick={undo} disabled={!strokes.length}>Undo</button>
          <button className="secondary" onClick={clearAll} disabled={!strokes.length}>Clear</button>
          <input type="file" onChange={onUpload} />
        </div>
        <div style={{marginTop:10, border:'1px solid var(--border)', borderRadius:12, overflow:'hidden'}}>
          <canvas
            ref={canvasRef}
            width={1600}
            height={900}
            style={{width:'100%', height:'auto', background:'var(--surface)', cursor:'crosshair'}}
            onMouseDown={down} onMouseMove={move} onMouseUp={up} onMouseLeave={up}
            onTouchStart={down} onTouchMove={move} onTouchEnd={up}
          />
        </div>
      </div>

      <div className="card">
        <h3>Attached files</h3>
        {!files.length && <div className="badge">No files yet</div>}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:10,marginTop:8}}>
          {files.map(f=>(
            <div key={f.id} className="card" style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div style={{overflow:'hidden',textOverflow:'ellipsis'}}>{f.name}</div>
              <a href={f.dataUrl} download={f.name}>Download</a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
