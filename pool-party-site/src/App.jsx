import React, { useEffect, useMemo, useState } from 'react'

// ===================== CONFIGURAÇÕES RÁPIDAS =====================
// Edite aqui e o site já fica com a sua cara.
const eventInfo = {
  title: 'Pool Party Mahogany 2025',
  tagline: 'Sol, música e muita diversão!',
  dateISO: '2025-12-14',     // formato YYYY-MM-DD
  startTime: '15:00',         // 24h
  endTime: '22:00',           // 24h
  address: 'Rua das Palmeiras, 123 – São Paulo, SP',
  mapsUrl: 'https://maps.google.com',
  rsvpUrl: 'https://forms.gle/seu-formulario',
  whatsappUrl: 'https://wa.me/5500000000000',
  dressCode: 'Resort chic com toque tropical. Traje de banho permitido.',
  bringList: ['Protetor solar', 'Toalha', 'Chinelo/sandália', 'Óculos de sol'],
  schedule: [
    { time: '15:00', title: 'Abertura do evento' },
    { time: '16:00', title: 'DJ set – Summer Hits' },
    { time: '18:00', title: 'Sunset & Brindes' },
    { time: '20:30', title: 'Encerramento na piscina' },
  ],
  // Spotify: pegue o ID da playlist na URL do Spotify (ex.: https://open.spotify.com/playlist/XXXXXXXX)
  spotifyPlaylistId: '37i9dQZF1DXa8Dl0NnEjSe',

  // Coordenadas para previsão do tempo (Open‑Meteo, sem precisar de chave)
  coords: { latitude: -23.5505, longitude: -46.6333 }, // São Paulo como padrão
}
// =================================================================

function fmtDateLong(dISO){
  const d = new Date(dISO + 'T00:00:00')
  return d.toLocaleDateString('pt-BR', { day:'2-digit', month:'long', year:'numeric' })
}

function makeDateTimeISO(dateISO, timeHHMM){
  return new Date(`${dateISO}T${timeHHMM}:00`)
}

function weatherIcon(code){
  // mapeamento simples baseado no WMO weather codes
  const map = {
    0:'☀️', 1:'🌤️', 2:'⛅', 3:'☁️',
    45:'🌫️', 48:'🌫️',
    51:'🌦️', 53:'🌦️', 55:'🌦️',
    61:'🌧️', 63:'🌧️', 65:'🌧️',
    71:'🌨️', 73:'🌨️', 75:'🌨️',
    80:'🌧️', 81:'🌧️', 82:'🌧️',
    95:'⛈️', 96:'⛈️', 99:'⛈️'
  }
  return map[code] ?? '🌡️'
}

export default function App () {
  const dateLong = fmtDateLong(eventInfo.dateISO)
  const timeRange = `${eventInfo.startTime} — ${eventInfo.endTime}`
  const startDate = makeDateTimeISO(eventInfo.dateISO, eventInfo.startTime)
  const endDate = makeDateTimeISO(eventInfo.dateISO, eventInfo.endTime)

  // -------- Countdown --------
  const [remain, setRemain] = useState({d:0,h:0,m:0,s:0, finished:false})
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const diff = startDate - now
      if (diff <= 0) {
        setRemain({d:0,h:0,m:0,s:0, finished:true})
        return
      }
      const d = Math.floor(diff / (1000*60*60*24))
      const h = Math.floor((diff / (1000*60*60)) % 24)
      const m = Math.floor((diff / (1000*60)) % 60)
      const s = Math.floor((diff / 1000) % 60)
      setRemain({d,h,m,s, finished:false})
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [eventInfo.dateISO, eventInfo.startTime])

  // -------- Weather (Open‑Meteo) --------
  const [weather, setWeather] = useState(null)
  useEffect(() => {
    const { latitude, longitude } = eventInfo.coords
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&forecast_days=1&timezone=auto`
    fetch(url).then(r => r.json()).then(data => {
      setWeather(data?.current ?? null)
    }).catch(() => setWeather(null))
  }, [])

  // -------- ICS Download --------
  const icsHref = useMemo(() => {
    const start = startDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
    const end   = endDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
    const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Pool Party//Mahogany//PT-BR
BEGIN:VEVENT
UID:${Date.now()}@mahogany
DTSTAMP:${start}
DTSTART:${start}
DTEND:${end}
SUMMARY:${eventInfo.title}
LOCATION:${eventInfo.address}
DESCRIPTION:${eventInfo.tagline}
END:VEVENT
END:VCALENDAR`
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    return URL.createObjectURL(blob)
  }, [])

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-glow" />
        <div className="hero-inner">
          <div className="brand">🌴💦 Pool Party</div>
          <h1>{eventInfo.title}</h1>
          <p className="tagline">{eventInfo.tagline}</p>

          {/* Countdown */}
          <div className="countdown">
            {remain.finished ? (
              <span className="countdone">É hoje! 🎉</span>
            ) : (
              <>
                <div className="box"><b>{String(remain.d).padStart(2,'0')}</b><span>dias</span></div>
                <div className="box"><b>{String(remain.h).padStart(2,'0')}</b><span>h</span></div>
                <div className="box"><b>{String(remain.m).padStart(2,'0')}</b><span>min</span></div>
                <div className="box"><b>{String(remain.s).padStart(2,'0')}</b><span>s</span></div>
              </>
            )}
          </div>

          <div className="cta-row">
            <a className="btn primary" href={eventInfo.rsvpUrl} target="_blank" rel="noreferrer">Confirmar presença (RSVP)</a>
            <a className="btn ghost" href={icsHref} download="pool-party.ics">Adicionar ao calendário</a>
          </div>

          <div className="chips">
            <span className="chip">📅 {dateLong}</span>
            <span className="chip">🕒 {timeRange}</span>
            <a className="chip link" href={eventInfo.mapsUrl} target="_blank" rel="noreferrer">📍 {eventInfo.address}</a>
          </div>
        </div>
      </header>

      <main className="container">
        {/* Previsão do Tempo */}
        <section className="grid">
          <div className="card weather">
            <h3>Previsão do tempo (agora)</h3>
            {weather ? (
              <div className="wx-row">
                <div className="wx-icon">{weatherIcon(weather.weather_code)}</div>
                <div className="wx-data">
                  <div className="wx-temp">{Math.round(weather.temperature_2m)}°C</div>
                  <div className="wx-meta">Sensação {Math.round(weather.apparent_temperature)}° · Vento {Math.round(weather.wind_speed_10m)} km/h</div>
                </div>
              </div>
            ) : (
              <p>Carregando previsão…</p>
            )}
            <small className="muted">Fonte: Open‑Meteo (coords {eventInfo.coords.latitude.toFixed(3)}, {eventInfo.coords.longitude.toFixed(3)})</small>
          </div>

          {/* Playlist Spotify */}
          <div className="card">
            <h3>Playlist oficial</h3>
            <div className="player">
              <iframe
                title="Spotify Playlist"
                src={`https://open.spotify.com/embed/playlist/${eventInfo.spotifyPlaylistId}?utm_source=generator`}
                width="100%"
                height="352"
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
              ></iframe>
            </div>
            <small className="muted">Dica: troque o ID da playlist em <code>eventInfo.spotifyPlaylistId</code>.</small>
          </div>
        </section>

        {/* Programação */}
        <section>
          <h2>Programação</h2>
          <ul className="timeline">
            {eventInfo.schedule.map((it, idx) => (
              <li key={idx}>
                <span className="time">{it.time}</span>
                <span className="dot" />
                <span className="title">{it.title}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Infos rápidas */}
        <section className="grid">
          <div className="card">
            <h3>Dress code</h3>
            <p>{eventInfo.dressCode}</p>
          </div>
          <div className="card">
            <h3>O que levar</h3>
            <ul className="list">
              {eventInfo.bringList.map((b,i) => <li key={i}>• {b}</li>)}
            </ul>
          </div>
          <div className="card">
            <h3>Contato</h3>
            <p>Entre no grupo/contato do WhatsApp para novidades.</p>
            <a className="btn primary small" href={eventInfo.whatsappUrl} target="_blank" rel="noreferrer">Abrir WhatsApp</a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© 2025 Mahogany — Evento interno</p>
      </footer>
    </div>
  )
}
