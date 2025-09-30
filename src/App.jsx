
import React from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Projects from './pages/Projects'
import ProjectView from './pages/ProjectView'
import TaskView from './pages/TaskView'
import MyTasks from './pages/MyTasks'
import Team from './pages/Team'
import Whiteboard from './pages/Whiteboard'
import Notifications from './components/Notifications'
import { ThemeProvider, useTheme } from './theme/Theme'
import './style.css'

function TopBar(){
  const { theme, toggle } = useTheme()
  return (
    <header>
      <div className="toolbar">
        <Link to="/projects"><b>PM App — Viliamin Stepushenkov</b></Link>
        <Link to="/my">My tasks</Link>
      </div>
      <div className="toolbar">
        <Notifications/>
        <button className="toggle" onClick={toggle}>{theme==='dark'?'🌙 Dark':'🌞 Light'}</button>
      </div>
    </header>
  )
}

export default function App(){
  return (
    <ThemeProvider>
      <TopBar/>
      <main className="container">
        <Routes>
          <Route path="/projects" element={<Projects/>} />
          <Route path="/projects/:pid" element={<ProjectView/>} />
          <Route path="/projects/:pid/team" element={<Team/>} />
          <Route path="/projects/:pid/whiteboard" element={<Whiteboard/>} />
          <Route path="/tasks/:tid" element={<TaskView/>} />
          <Route path="/my" element={<MyTasks/>} />
          <Route path="*" element={<Projects/>} />
        </Routes>
      </main>
    </ThemeProvider>
  )
}
