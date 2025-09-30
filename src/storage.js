import localforage from 'localforage'
const store = localforage.createInstance({ name: 'pm-frontend-ultimate' })

const now = Date.now()
const def = {
  projects: [
    { id: 1, name: 'Demo Project', github_repo: 'https://github.com/example/demo' },
    { id: 2, name: 'Mobile App', github_repo: '' }
  ],
  members: [
    { id: 1, project_id: 1, name: 'Viliamin Stepushenkov', title: 'Product Manager', role: 'owner', area: 'PM', avatar: null },
    { id: 2, project_id: 1, name: 'Alice Johnson', title: 'Frontend Dev', role: 'member', area: 'UI', avatar: null },
    { id: 3, project_id: 1, name: 'Bob Smith', title: 'Backend Dev', role: 'member', area: 'API', avatar: null },
    { id: 4, project_id: 2, name: 'Charlie Lee', title: 'Mobile Dev', role: 'member', area: 'iOS', avatar: null }
  ],
  tasks: [
    { id:1, project_id:1, title:'Landing page', description:'Hero section + CTA', status:'Todo', assignee_id:2, due_date:null, created_at:now-86400000, updated_at:now-86400000, reopened:false },
    { id:2, project_id:1, title:'Auth flow', description:'Login/Signup UI only', status:'In Progress', assignee_id:2, due_date:null, created_at:now-70000000, updated_at:now-30000000, reopened:false },
    { id:3, project_id:1, title:'API contract', description:'Define endpoints for tasks', status:'Review', assignee_id:3, due_date:null, created_at:now-60000000, updated_at:now-10000000, reopened:false },
    { id:4, project_id:1, title:'Board whiteboard', description:'Canvas + autosave + files', status:'Done', assignee_id:2, due_date:null, created_at:now-50000000, updated_at:now-20000000, reopened:false },
    { id:5, project_id:2, title:'Push notifications', description:'Mobile app POC', status:'Todo', assignee_id:4, due_date:null, created_at:now-40000000, updated_at:now-40000000, reopened:false },
  ],
  comments: [
    { id: 1001, task_id: 2, author: 'Viliamin', text: 'Looks good, add loading state.', created_at: now-20000000 },
    { id: 1002, task_id: 3, author: 'Alice', text: 'Endpoints approved.', created_at: now-12000000 }
  ],
  attachments: [],
  meetings: [
    { id: 2001, task_id: 3, title: 'API Review', start_dt: new Date(now+3600000).toISOString(), end_dt: new Date(now+7200000).toISOString(), meet_url:'https://meet.google.com/example', attendees:[] }
  ],
  whiteboards: [
    { project_id:1, strokes:[], bg:null, updated_at:now }
  ],
  whiteboard_files: [],
  notifications: [
    { id: 9001, type:'TASK_CREATED', payload:'{"task_id":4,"title":"Board whiteboard"}', is_read:false, created_at: now-15000000 }
  ]
}

async function ensure(){
  const has = await store.getItem('db')
  if(!has){ await store.setItem('db', def) }
  return store.getItem('db')
}
async function setDB(db){ await store.setItem('db', db); return db }
const uid = () => Date.now() + Math.floor(Math.random()*1000)

// Projects
export async function listProjects(){ const db = await ensure(); return db.projects }
export async function addProject(name){
  const db = await ensure()
  const id = (db.projects.at(-1)?.id || 0) + 1
  db.projects.push({ id, name, github_repo: '' }); await setDB(db); return id
}
export async function getProject(projectId){ const db = await ensure(); return db.projects.find(p=>p.id===Number(projectId)) }
export async function updateProject(projectId, patch){ const db = await ensure(); const p=db.projects.find(x=>x.id===Number(projectId)); if(!p) return null; Object.assign(p, patch); await setDB(db); return p }
export async function setGithubRepo(projectId, url){ return updateProject(projectId, { github_repo: url }) }
export async function deleteProject(projectId){
  const db = await ensure()
  const pid = Number(projectId)
  db.projects = db.projects.filter(p=>p.id!==pid)
  db.members = db.members.filter(m=>m.project_id!==pid)
  const tids = db.tasks.filter(t=>t.project_id===pid).map(t=>t.id)
  db.tasks = db.tasks.filter(t=>t.project_id!==pid)
  db.comments = db.comments.filter(c=>!tids.includes(c.task_id))
  db.attachments = db.attachments.filter(a=>!tids.includes(a.task_id))
  db.meetings = db.meetings.filter(m=>!tids.includes(m.task_id))
  db.whiteboards = db.whiteboards.filter(w=>w.project_id!==pid)
  db.whiteboard_files = db.whiteboard_files.filter(f=>f.project_id!==pid)
  db.notifications.unshift({ id: uid(), type:'PROJECT_DELETED', payload: JSON.stringify({project_id:pid}), is_read:false, created_at:Date.now() })
  await setDB(db); return true
}

// Team
export async function listTeam(projectId){
  const db = await ensure()
  return db.members.filter(m => m.project_id === Number(projectId))
}
export async function addMember(projectId, {name, title, role='member', area, avatar}){
  const db = await ensure()
  const id = (db.members.at(-1)?.id || 0) + 1
  db.members.push({ id, project_id:Number(projectId), name, title, role, area, avatar: avatar||null })
  await setDB(db); return id
}

// Tasks
export async function listTasks(projectId, {q='', status=''} = {}){
  const db = await ensure()
  let items = db.tasks.filter(t => t.project_id === Number(projectId))
  if (q) {
    const needle = q.toLowerCase()
    items = items.filter(t => (t.title+t.description).toLowerCase().includes(needle))
  }
  if (status) items = items.filter(t => t.status === status)
  return items
}
export async function createTask(projectId, data){
  const db = await ensure()
  const id = (db.tasks.at(-1)?.id || 0) + 1
  db.tasks.push({
    id, project_id:Number(projectId), title:data.title.trim(),
    description:data.description?.trim()||'',
    status:'Todo', assignee_id:data.assignee_id||null,
    due_date:data.due_date||null, reopened:false,
    created_at:Date.now(), updated_at:Date.now()
  })
  db.notifications.unshift({ id: uid(), type:'TASK_CREATED', payload: JSON.stringify({task_id:id, title:data.title}), is_read:false, created_at:Date.now() })
  await setDB(db); return id
}
export async function getTask(id){ const db = await ensure(); return db.tasks.find(t=>t.id===Number(id)) }

export async function setStatus(id, to){
  const db = await ensure(); const t = db.tasks.find(x=>x.id===Number(id)); if(!t) return
  t.status = to; t.reopened = false; t.updated_at = Date.now()
  db.notifications.unshift({ id: uid(), type:'STATUS_CHANGED', payload: JSON.stringify({task_id:id, to}), is_read:false, created_at:Date.now() })
  await setDB(db); return t
}
export async function reopenTask(id, reason=''){
  const db = await ensure(); const t = db.tasks.find(x=>x.id===Number(id)); if(!t) return
  t.status = 'In Progress'; t.reopened = true; t.updated_at = Date.now()
  db.notifications.unshift({ id: uid(), type:'TASK_REOPENED', payload: JSON.stringify({task_id:id, reason}), is_read:false, created_at:Date.now() })
  await setDB(db); return t
}
export async function assignTask(id, member_id){
  const db = await ensure(); const t = db.tasks.find(x=>x.id===Number(id)); if(!t) return
  t.assignee_id = Number(member_id)||null; t.updated_at = Date.now()
  db.notifications.unshift({ id: uid(), type:'TASK_ASSIGNED', payload: JSON.stringify({task_id:id, assignee_id: t.assignee_id}), is_read:false, created_at:Date.now() })
  await setDB(db); return t
}
export async function deleteTask(id){
  const db = await ensure();
  db.tasks = db.tasks.filter(t=>t.id!==Number(id))
  db.comments = db.comments.filter(c=>c.task_id!==Number(id))
  db.attachments = db.attachments.filter(a=>a.task_id!==Number(id))
  db.meetings = db.meetings.filter(m=>m.task_id!==Number(id))
  db.notifications.unshift({ id: uid(), type:'TASK_DELETED', payload: JSON.stringify({task_id:id}), is_read:false, created_at:Date.now() })
  await setDB(db); return true
}
export async function markDone(id){ return setStatus(id, 'Done') }

// Comments
export async function listComments(taskId){ const db = await ensure(); return db.comments.filter(c=>c.task_id===Number(taskId)) }
export async function addComment(taskId, text){
  const db = await ensure(); const id = uid()
  db.comments.push({ id, task_id:Number(taskId), author:'Supervisor', text, created_at:Date.now() })
  db.notifications.unshift({ id: uid(), type:'TASK_COMMENT', payload: JSON.stringify({task_id:taskId}), is_read:false, created_at:Date.now() })
  await setDB(db); return id
}

// Meetings
export async function getMeeting(taskId){ const db = await ensure(); return db.meetings.find(m=>m.task_id===Number(taskId)) }
export async function setMeeting(taskId, meet){
  const db = await ensure(); const ex = db.meetings.find(m=>m.task_id===Number(taskId))
  if(ex){ Object.assign(ex, meet) } else { db.meetings.push({ id: uid(), task_id:Number(taskId), ...meet }) }
  await setDB(db); return getMeeting(taskId)
}

// Attachments
export async function listAttachments(taskId){ const db = await ensure(); return db.attachments.filter(a=>a.task_id===Number(taskId)) }
export async function addAttachment(taskId, file){
  const dataUrl = await new Promise(res => { const r = new FileReader(); r.onload = e => res(e.target.result); r.readAsDataURL(file) })
  const db = await ensure(); const id = uid()
  db.attachments.push({ id, task_id:Number(taskId), name:file.name, mime:file.type||'application/octet-stream', dataUrl, created_at:Date.now() })
  db.notifications.unshift({ id: uid(), type:'FILE_UPLOADED', payload: JSON.stringify({task_id:taskId, name:file.name}), is_read:false, created_at:Date.now() })
  await setDB(db); return id
}

// Whiteboard
export async function getWhiteboard(projectId){
  const db = await ensure();
  return db.whiteboards.find(w=>w.project_id===Number(projectId)) || { project_id:Number(projectId), strokes:[], bg:null, updated_at:0 }
}
export async function saveWhiteboard(projectId, data){
  const db = await ensure();
  const ex = db.whiteboards.find(w=>w.project_id===Number(projectId))
  if(ex){ ex.strokes = data.strokes||ex.strokes; ex.bg = data.bg||ex.bg; ex.updated_at = Date.now() }
  else { db.whiteboards.push({ project_id:Number(projectId), strokes:data.strokes||[], bg:data.bg||null, updated_at:Date.now() }) }
  await setDB(db); return getWhiteboard(projectId)
}
export async function listWhiteboardFiles(projectId){ const db = await ensure(); return db.whiteboard_files.filter(f=>f.project_id===Number(projectId)) }
export async function addWhiteboardFile(projectId, file){
  const dataUrl = await new Promise(res => { const r = new FileReader(); r.onload = e => res(e.target.result); r.readAsDataURL(file) })
  const db = await ensure(); const id = uid()
  db.whiteboard_files.push({ id, project_id:Number(projectId), name:file.name, mime:file.type||'application/octet-stream', dataUrl, created_at:Date.now() })
  await setDB(db); return id
}

// Notifications
export async function listNotifications(){ const db = await ensure(); return db.notifications.filter(n=>!n.is_read) }
export async function markRead(ids){ const db = await ensure(); db.notifications.forEach(n=>{ if(ids.includes(n.id)) n.is_read=true }); await setDB(db) }

// ICS helpers
function fmt(dt){ const d=new Date(dt); const p=n=>String(n).padStart(2,'0'); return d.getUTCFullYear()+p(d.getUTCMonth()+1)+p(d.getUTCDate())+'T'+p(d.getUTCHours())+p(d.getUTCMinutes())+'00Z' }
export function buildICS(title, startISO, endISO, description='', location=''){
  const vevent = [
    'BEGIN:VEVENT',
    `UID:${uid()}@pm-frontend`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(startISO)}`,
    `DTEND:${fmt(endISO)}`,
    `SUMMARY:${title}`,
    description?`DESCRIPTION:${description}`:'',
    location?`LOCATION:${location}`:'',
    'END:VEVENT'
  ].filter(Boolean).join('\\n')
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//pm-frontend//EN',vevent,'END:VCALENDAR'].join('\\n')
}
export async function buildProjectICS(projectId){
  const tasks = await listTasks(projectId)
  const events = tasks.filter(t=>t.due_date).map(t=>[
    'BEGIN:VEVENT',
    `UID:${uid()}@pm-frontend`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(t.due_date)}`,
    `DTEND:${fmt(t.due_date)}`,
    `SUMMARY:[${t.status}] ${t.title}`,
    `DESCRIPTION:Task #${t.id}`,
    'END:VEVENT'
  ].join('\\n'))
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//pm-frontend//EN', ...events, 'END:VCALENDAR'].join('\\n')
}
