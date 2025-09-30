import React, { createContext, useContext, useEffect, useState } from 'react'
const ThemeCtx = createContext({ theme: 'dark', toggle: () => {} })
export function ThemeProvider({ children }){
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')
  useEffect(()=>{ localStorage.setItem('theme', theme); document.documentElement.classList.toggle('light', theme==='light') }, [theme])
  return <ThemeCtx.Provider value={{ theme, toggle: () => setTheme(t=>t==='dark'?'light':'dark') }}>{children}</ThemeCtx.Provider>
}
export const useTheme = () => useContext(ThemeCtx)
