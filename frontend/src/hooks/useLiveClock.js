import { useState, useEffect } from 'react'
export function useLiveClock() {
  const [t, setT] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i) }, [])
  const pad = n => String(n).padStart(2,'0')
  const h = t.getHours(), ampm = h>=12?'PM':'AM', h12=h%12||12
  return {
    timeStr: `${pad(h12)}:${pad(t.getMinutes())}:${pad(t.getSeconds())} ${ampm}`,
    dateStr: t.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'}),
    greeting: h<12?'Good Morning':h<17?'Good Afternoon':'Good Evening',
    emoji: h<12?'☀️':h<17?'🌤️':'🌙',
  }
}
