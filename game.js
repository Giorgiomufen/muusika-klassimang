// Class game without backend: the host browser (projector) is the server, phones connect via PeerJS (WebRTC).
const PREFIX = "muusika20-klass-v1-"
const AUDIO = Object.fromEntries(["rhapsody", "plenty", "rhythm", "barbaro", "mandarin", "fortuna", "britten", "classical", "knights", "petja", "waltz"].map((k) => [k, "clips/" + k + ".mp3"]))
const PIC_INDEX = { gershwin: 0, bartok: 1, orff: 2, britten: 3, prokofjev: 4, sostakovits: 5 }
const root = document.getElementById("app")
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const fmt = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0") }
const LS = "klass-muusika-p2p-v1"
let store = {}
try { store = JSON.parse(localStorage.getItem(LS) || "{}") } catch (e) {}
const save = () => { try { localStorage.setItem(LS, JSON.stringify(store)) } catch (e) {} }
if (!store.pid) { store.pid = "k" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); save() }
const PEER_OPTS = { debug: 0, config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }, { urls: "stun:global.stun.twilio.com:3478" }] } }

let ac = null
function beep(ok) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)()
    const notes = ok ? [660, 990] : [240, 190]
    notes.forEach((fr, i) => { const t = ac.currentTime + i * 0.09, o = ac.createOscillator(), g = ac.createGain(); o.type = ok ? "sine" : "triangle"; o.frequency.value = fr; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.2) })
  } catch (e) {}
  if (!ok && navigator.vibrate) { try { navigator.vibrate(60) } catch (e) {} }
}

/* ================= HOST ================= */
let H = null // {code, state, endsAt, mins, players:{pid:{nick,score,right,wrong,streak}}}
let hostPeer = null, conns = new Map(), hostTick = null, hostMins = 15, endArm = 0, dirty = true
function hostSave() { try { localStorage.setItem(LS + "-host", JSON.stringify(H)) } catch (e) {} }
function sorted() { return Object.entries(H.players).map(([pid, p]) => ({ pid, ...p })).sort((a, b) => b.score - a.score || b.right - a.right) }
function hostStart(resume) {
  if (!resume) {
    const L = "ABCDEFGHJKLMNPRSTUVWXYZ"
    H = { code: Array.from({ length: 4 }, () => L[Math.floor(Math.random() * L.length)]).join(""), state: "lobby", endsAt: 0, mins: 15, players: {} }
    hostSave()
  }
  history.replaceState(null, "", "#host")
  root.dataset.view = ""
  root.innerHTML = `<div class="k-wrap k-center"><h1 class="k-title">Connecting…</h1></div>`
  openHostPeer(0)
  hostRelayStart()
  clearInterval(hostTick)
  hostTick = setInterval(() => {
    if (H.state === "live") {
      const left = H.endsAt - Date.now()
      const t = document.getElementById("ktime")
      if (t) { t.textContent = fmt(left); t.classList.toggle("k-hot", left < 60000) }
      if (left <= 0) { H.state = "over"; hostSave(); dirty = true }
    }
    if (dirty) { dirty = false; renderHost(); broadcast() }
  }, 300)
  setInterval(broadcast, 3000)
}
function openHostPeer(tries) {
  try { hostPeer && hostPeer.destroy() } catch (e) {}
  hostPeer = new Peer(PREFIX + H.code, PEER_OPTS)
  hostPeer.on("open", () => { dirty = true; root.dataset.view = ""; renderHost() })
  hostPeer.on("connection", (c) => {
    c.on("data", (m) => onHostMsg(c, m))
    c.on("close", () => { conns.delete(c.peer) })
    c.on("error", () => { conns.delete(c.peer) })
  })
  hostPeer.on("disconnected", () => { setTimeout(() => { try { hostPeer.reconnect() } catch (e) {} }, 1000) })
  hostPeer.on("error", (e) => {
    if (e.type === "unavailable-id" && tries < 8) setTimeout(() => openHostPeer(tries + 1), 2500)
    else if (e.type === "unavailable-id") { H.code = H.code.slice(0, 3) + "ABCDEFGHJKLMNPRSTUVWXYZ"[Math.floor(Math.random() * 23)]; hostSave(); openHostPeer(0) }
    else if (e.type === "network" || e.type === "server-error" || e.type === "socket-error" || e.type === "socket-closed") setTimeout(() => openHostPeer(tries), 2000)
  })
}
function onHostMsg(c, m) {
  if (!m || typeof m !== "object") return
  const pid = String(m.pid || "").slice(0, 64)
  if (!pid) return
  if (m.t === "join") {
    const nick = String(m.nick || "").trim().slice(0, 18) || "Player"
    if (!H.players[pid]) H.players[pid] = { nick, score: 0, right: 0, wrong: 0, streak: 0 }
    else H.players[pid].nick = nick
    conns.set(c.peer, { c, pid })
    hostSave(); dirty = true
    sendTo(c, pid)
  } else if (m.t === "ans") {
    const p = H.players[pid]
    if (!p || H.state !== "live" || Date.now() > H.endsAt + 3000) return
    const ok = !!m.ok
    p.streak = ok ? p.streak + 1 : 0
    const gain = ok ? 100 + Math.min(p.streak - 1, 5) * 20 : 0
    p.score += gain; if (ok) p.right++; else p.wrong++
    hostSave(); dirty = true
    try { c.send({ t: "gain", gain, id: m.id }) } catch (e) {}
  }
}
function sendTo(c, pid) {
  const list = sorted()
  const i = list.findIndex((p) => p.pid === pid)
  const me = i >= 0 ? { rank: i + 1, score: list[i].score, right: list[i].right, wrong: list[i].wrong, streak: list[i].streak } : null
  try { c.send({ t: "st", state: H.state, left: H.state === "live" ? H.endsAt - Date.now() : 0, n: list.length, me }) } catch (e) {}
}
function broadcast() { if (!H) return; for (const { c, pid } of conns.values()) if (c.open) sendTo(c, pid) }
function renderHost() {
  const url = location.origin + location.pathname
  const list = sorted(), n = list.length
  const shell = root.dataset.view
  if (H.state === "lobby") {
    if (shell !== "lobby") {
      root.dataset.view = "lobby"
      root.innerHTML = `<div class="k-host">
      <p class="k-hint">Scan the QR code, or open <b>${esc(url.replace(/^https?:\/\//, ""))}</b> and enter the code</p>
      <div class="k-qrrow"><div class="k-qr" id="kqr"></div><div class="k-bigcode">${esc(H.code)}</div></div>
      <div class="k-row"><button class="k-btn" data-k="mins" data-v="-5">−5</button><span class="k-mins" id="kmins"></span><button class="k-btn" data-k="mins" data-v="5">+5</button>
      <button class="k-btn k-go k-start" data-k="start" id="kstart"></button></div>
      <div class="k-chips" id="kchips"></div>
      <button class="k-link" data-k="newhost">New code</button>
    </div>`
    }
    const qe = document.getElementById("kqr")
    if (qe && !qe.dataset.done) { try { const q = qrcode(0, "M"); q.addData(url + "?v=5#join-" + H.code); q.make(); qe.innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); qe.dataset.done = "1" } catch (e) {} }
    document.getElementById("kmins").textContent = hostMins + " min"
    const st = document.getElementById("kstart")
    st.textContent = `Start (${n} ${n === 1 ? "player" : "players"})`
    st.disabled = !n
    document.getElementById("kchips").innerHTML = list.map((p) => `<span class="k-chip">${esc(p.nick)}</span>`).join("") || '<span class="k-hint">Waiting for players…</span>'
    return
  }
  const max = Math.max(1, ...list.map((p) => p.score))
  const total = list.reduce((a, p) => a + p.right + p.wrong, 0)
  const right = list.reduce((a, p) => a + p.right, 0)
  if (H.state === "live") {
    if (shell !== "live") {
      root.dataset.view = "live"
      root.innerHTML = `<div class="k-host">
      <div class="k-hbar"><span class="k-codesm k-join"><span class="k-qr k-qrsm" id="kqr2"></span><span>Join: <b>${esc(H.code)}</b></span></span><span id="ktime" class="k-time">${fmt(H.endsAt - Date.now())}</span><span class="k-codesm" id="kstats"></span></div>
      <ol class="k-board" id="kboard"></ol>
      <button class="k-link" data-k="end" id="kend">End now</button>
    </div>`
    }
    const q2 = document.getElementById("kqr2")
    if (q2 && !q2.dataset.done) { try { const q = qrcode(0, "M"); q.addData(url + "?v=5#join-" + H.code); q.make(); q2.innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); q2.dataset.done = "1" } catch (e) {} }
    document.getElementById("kstats").textContent = `${n} players · ${total} answers · ${total ? Math.round((right / total) * 100) : 0}% correct`
    const bd = document.getElementById("kboard")
    bd.className = "k-board" + (n > 10 ? " k-two" : "")
    bd.innerHTML = list.map((p, i) => `<li class="k-line"><span class="k-rank">${i + 1}</span><span class="k-name">${esc(p.nick)}${p.streak >= 3 ? ` <span class="k-fire">🔥${p.streak}</span>` : ""}</span><span class="k-barw"><i style="width:${Math.round((p.score / max) * 100)}%"></i></span><span class="k-rw"><b class="k-ok">✓${p.right}</b> <b class="k-no">✗${p.wrong}</b></span><span class="k-score">${p.score}</span></li>`).join("")
    return
  }
  root.dataset.view = "over"
  const [a, b, c] = list
  const pod = (p, place, cls) => (p ? `<div class="k-pod ${cls}"><div class="k-podname">${esc(p.nick)}</div><div class="k-podscore">${p.score} · <span class="k-ok">✓${p.right}</span> <span class="k-no">✗${p.wrong}</span></div><div class="k-podblock">${place}</div></div>` : `<div class="k-pod ${cls}"></div>`)
  root.innerHTML = `<div class="k-host">
    <h1 class="k-title">🏆 Results</h1>
    <div class="k-podium">${pod(b, 2, "p2")}${pod(a, 1, "p1")}${pod(c, 3, "p3")}</div>
    <ol class="k-board k-small k-two" start="4">${list.slice(3).map((p, i) => `<li class="k-line"><span class="k-rank">${i + 4}</span><span class="k-name">${esc(p.nick)}</span><span class="k-rw"><b class="k-ok">✓${p.right}</b> <b class="k-no">✗${p.wrong}</b></span><span class="k-score">${p.score}</span></li>`).join("")}</ol>
    <p class="k-hint">${total} answers · ${total ? Math.round((right / total) * 100) : 0}% correct</p>
    <button class="k-btn" data-k="newhost">New game</button>
  </div>`
}


/* ================= RELAY (MQTT over WebSocket, fallback when WebRTC is blocked) ================= */
const BROKERS = ["wss://public:public@public.cloud.shiftr.io", "wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"]
const TOPIC = (code) => "mk20klass-v1/" + code
function mqttClient(url) {
  try { return mqtt.connect(url, { clientId: "mk" + Math.random().toString(36).slice(2, 12), keepalive: 30, reconnectPeriod: 2000, connectTimeout: 8000, clean: true }) } catch (e) { return null }
}
// host: listen on all brokers, reply on the broker the message came from
let hostRelays = []
function hostRelayStart() {
  hostRelays.forEach((c) => { try { c.end(true) } catch (e) {} })
  hostRelays = []
  const base = TOPIC(H.code)
  BROKERS.forEach((url) => {
    const cl = mqttClient(url)
    if (!cl) return
    hostRelays.push(cl)
    cl.on("connect", () => { cl.subscribe(base + "/up", { qos: 0 }); dirty = true })
    cl.on("message", (topic, buf) => {
      let m; try { m = JSON.parse(buf.toString()) } catch (e) { return }
      const pid = String(m.pid || "").slice(0, 64); if (!pid) return
      const fake = { peer: "mqtt-" + pid, open: true, send: (x) => { try { cl.publish(base + "/p/" + pid, JSON.stringify(x), { qos: 0 }) } catch (e) {} } }
      if (m.t === "join") { const old = conns.get(fake.peer); if (old) fake.open = true }
      onHostMsg(fake, m)
    })
  })
}
// player: first broker that connects wins
let pRelay = null, pRelayOk = false
function playerRelayStart() {
  if (pRelay) return
  const base = TOPIC(P.code)
  const clients = BROKERS.map((url) => mqttClient(url)).filter(Boolean)
  clients.forEach((cl) => {
    cl.on("connect", () => {
      if (pRelay && pRelay !== cl) { try { cl.end(true) } catch (e) {} return }
      pRelay = cl; pRelayOk = true
      clients.forEach((o) => { if (o !== cl) try { o.end(true) } catch (e) {} })
      cl.subscribe(base + "/p/" + store.pid, { qos: 0 })
      relaySend({ t: "join", pid: store.pid, nick: store.nick })
    })
    cl.on("message", (topic, buf) => { let m; try { m = JSON.parse(buf.toString()) } catch (e) { return } onPlayerMsg(m) })
    cl.on("close", () => { if (pRelay === cl) pRelayOk = false })
    cl.on("connect", () => { if (pRelay === cl) pRelayOk = true })
  })
}
function relaySend(m) { try { if (pRelay && pRelay.connected) { pRelay.publish(TOPIC(P.code) + "/up", JSON.stringify(m), { qos: 0 }); return true } } catch (e) {} return false }

/* ================= PLAYER ================= */
const audio = new Audio()
audio.preload = "auto"
let unlocked = false
function unlockAudio() { if (unlocked) return; unlocked = true; audio.src = AUDIO.waltz; audio.muted = true; audio.play().then(() => { audio.pause(); audio.muted = false }).catch(() => { audio.muted = false }) }
let P = null // {peer, conn, code, st, stAt}
let Q = [], qi = 0, cur = null, phase = "answer", sel = null, lastGain = 0, ansId = 0, pTick = null

let JOIN_CODE = ((location.hash.match(/^#join-([A-Z]{4})$/i) || [])[1] || "").toUpperCase()
function home(msg = "") {
  root.dataset.view = ""
  history.replaceState(null, "", location.pathname)
  root.innerHTML = `<div class="k-wrap">
    <h1 class="k-title">🎼 20. saj muusika</h1>
    <p class="k-sub">Gershwin · Bartók · Orff · Britten · Prokofjev · Šostakovitš <small style="opacity:.5">v5</small></p>
    <div class="k-card">
      <label class="k-lab" for="kcode">Game code</label>
      <input id="kcode" class="k-in k-code" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD" value="${esc(JOIN_CODE)}">
      <label class="k-lab" for="knick">Your name</label>
      <input id="knick" class="k-in" maxlength="18" autocomplete="off" placeholder="Name" value="${esc(store.nick || "")}">
      <p class="k-err">${esc(msg)}</p>
      <button class="k-btn k-go" data-k="join">Join</button>
    </div>
    <button class="k-link" data-k="host">Host a game on the projector</button>
  </div>`
}
function doJoin() {
  const code = (document.getElementById("kcode").value || "").toUpperCase().replace(/[^A-Z]/g, "")
  const nick = (document.getElementById("knick").value || "").trim()
  if (code.length !== 4) return home("Enter the 4-letter code from the screen.")
  if (!nick) return home("Enter your name.")
  store.code = code; store.nick = nick; save()
  unlockAudio()
  root.innerHTML = `<div class="k-wrap k-center"><h1 class="k-title">Joining…</h1><p class="k-sub" id="kjoinmsg">Connecting…</p><button class="k-link" data-k="home">Cancel</button></div>`
  P = { code, st: null, stAt: 0, conn: null, peer: null, tries: 0, alive: true }
  Q = shuffle(buildPool()); qi = 0; cur = null
  connectPlayer()
  pRelay = null; pRelayOk = false
  playerRelayStart()
  clearInterval(pTick)
  pTick = setInterval(playerTick, 300)
}
function connectPlayer() {
  if (!P || !P.alive) return
  if (!P.peer || P.peer.destroyed) {
    P.peer = new Peer(PEER_OPTS)
    P.peer.on("open", () => openConn())
    P.peer.on("error", (e) => {
      if (e.type === "peer-unavailable") { setMsg("Game not found yet. Check the code… retrying"); setTimeout(openConn, 2500) }
      else { try { P.peer.destroy() } catch (x) {} setTimeout(connectPlayer, 2000) }
    })
    P.peer.on("disconnected", () => { try { P.peer.reconnect() } catch (e) {} })
  } else if (P.peer.open) openConn()
}
function setMsg(t) { const el = document.getElementById("kjoinmsg"); if (el) el.textContent = t }
function openConn() {
  if (!P || !P.alive || !P.peer || !P.peer.open) return
  if (P.conn && P.conn.open) return
  const c = P.peer.connect(PREFIX + P.code, { reliable: true })
  P.conn = c
  const to = setTimeout(() => { if (!c.open) { try { c.close() } catch (e) {} openConn() } }, 8000)
  c.on("open", () => { clearTimeout(to); c.send({ t: "join", pid: store.pid, nick: store.nick }) })
  c.on("data", (m) => onPlayerMsg(m))
  c.on("close", () => { if (P && P.alive) setTimeout(openConn, 1500) })
  c.on("error", () => {})
}
function send(m) { try { if (P && P.conn && P.conn.open) { P.conn.send(m); return true } } catch (e) {} return relaySend(m) }
function onPlayerMsg(m) {
  if (!m) return
  if (m.t === "gain") { lastGain = m.gain; const b = root.querySelector(".k-fb.ok b"); if (b) b.textContent = "Correct! +" + m.gain; return }
  if (m.t !== "st") return
  const prev = P.st ? P.st.state : null
  P.st = m; P.stAt = Date.now()
  if (m.state === "live" && !cur) nextQ()
  if (m.state !== prev || m.state !== "live") renderPlayer()
  else updateTop()
}
function leftMs() { return P && P.st ? P.st.left - (Date.now() - P.stAt) : 0 }
let lastJoinPing = 0
function playerTick() {
  if (P && !P.st && Date.now() - lastJoinPing > 3000) { lastJoinPing = Date.now(); relaySend({ t: "join", pid: store.pid, nick: store.nick }); const p2p = P.conn && P.conn.open; setMsg(p2p || pRelayOk ? "Connecting to the game…" : "Connecting… (check internet)") }
  if (!P || !P.st || P.st.state !== "live") return
  const t = document.getElementById("ptime"); if (t) t.textContent = fmt(leftMs())
  const dot = document.getElementById("pnet"); if (dot) dot.textContent = (P.conn && P.conn.open) || (pRelay && pRelay.connected) ? "" : "⚠ reconnecting"
}
function nextQ() {
  if (!Q.length || qi >= Q.length) { Q = shuffle(buildPool()); qi = 0 }
  cur = Q[qi++]
  if (cur.k === "tf") cur.opts = [{ t: TF[0], ok: cur.a === true }, { t: TF[1], ok: cur.a === false }]
  else cur.opts = shuffle(cur.o.map((t, i) => ({ t, ok: i === 0 })))
  phase = "answer"; sel = null
  if (cur.k === "ear") playClip(cur.a); else audio.pause()
}
function playClip(k) {
  try {
    audio.src = AUDIO[k]
    const start = Math.floor(Math.random() * 12)
    const go = () => { try { audio.currentTime = start } catch (e) {} audio.play().catch(() => {}) }
    if (audio.readyState >= 1) go(); else audio.addEventListener("loadedmetadata", go, { once: true })
  } catch (e) {}
}
function topBar() {
  const s = P.st, me = s.me || { rank: "–", score: 0, streak: 0 }
  return `<div class="k-pbar" id="ptop"><span>⏱ <b id="ptime">${fmt(leftMs())}</b></span><span>#<b>${me.rank}</b>/${s.n}</span><span>⭐ <b>${me.score}</b>${me.streak >= 2 ? ` 🔥${me.streak}` : ""}</span></div><p class="k-net" id="pnet"></p>`
}
function updateTop() { const el = document.getElementById("ptop"); if (el) el.outerHTML = topBar().replace('<p class="k-net" id="pnet"></p>', "") }
function renderPlayer() {
  const s = P.st
  if (s.state === "lobby") {
    root.innerHTML = `<div class="k-wrap k-center"><h1 class="k-title">You're in, ${esc(store.nick)}!</h1><p class="k-sub">Look at the screen. The game starts soon.</p><p class="k-hint">${s.n} players joined</p><button class="k-link" data-k="home">Leave</button></div>`
    return
  }
  if (s.state === "over") {
    audio.pause()
    const me = s.me || { rank: "–", score: 0, right: 0, wrong: 0 }
    root.innerHTML = `<div class="k-wrap k-center"><h1 class="k-title">Time's up!</h1><div class="k-bigrank">#${me.rank}</div><p class="k-sub">${me.score} points · ${me.right} correct · ${me.wrong} wrong</p><p class="k-hint">See the podium on the screen.</p></div>`
    return
  }
  renderQ()
}
function renderQ() {
  const it = cur
  if (!it) return
  let media = ""
  if (it.k === "pic") media = `<div class="k-pic" role="img" aria-label="Portrait" style="background-position:${PIC_INDEX[it.p] * 20}% 0"></div>`
  if (it.k === "ear") media = `<button class="k-play" data-k="replay">🎧 ${audio.paused ? "Play" : "Playing…"}</button>`
  const cls = it.k === "tf" ? "k-tf" : "k-opts"
  const opts = it.opts.map((o, i) => {
    let c = ""
    if (phase !== "answer") { if (o.ok) c = "right"; else if (sel === i) c = "wrong" }
    return `<button class="k-opt ${c}" data-k="pick" data-v="${i}" ${phase !== "answer" ? "disabled" : ""}>${esc(o.t)}</button>`
  }).join("")
  let fb = ""
  if (phase === "fb") {
    const ok = it.opts[sel].ok
    const right = it.opts.find((o) => o.ok).t
    fb = `<div class="k-fb ${ok ? "ok" : "no"}"><b>${ok ? "Correct!" : "Not quite"}</b>${ok ? "" : `<div>${esc(right)}</div>`}${it.e ? `<div class="k-e">${esc(it.e)}</div>` : ""}<button class="k-btn ${ok ? "k-go" : "k-stop"}" data-k="next">Next</button></div>`
  }
  root.innerHTML = `<div class="k-wrap">${topBar()}<p class="k-q">${esc(it.q)}</p>${media}<div class="${cls}">${opts}</div>${fb}</div>`
}
function pick(i) {
  if (phase !== "answer" || !P.st || P.st.state !== "live" || leftMs() < -2000) return
  sel = i; phase = "fb"
  const ok = cur.opts[i].ok
  beep(ok)
  if (!ok) Q.splice(Math.min(qi + 4, Q.length), 0, cur)
  send({ t: "ans", pid: store.pid, ok, id: ++ansId })
  renderQ()
}

/* ================= wiring ================= */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-k]")
  if (!b) return
  const k = b.dataset.k, v = b.dataset.v
  if (k === "join") doJoin()
  else if (k === "host") hostStart(false)
  else if (k === "newhost") { if (hostPeer) try { hostPeer.destroy() } catch (x) {} hostStart(false) }
  else if (k === "home") { if (P) { P.alive = false; try { P.peer.destroy() } catch (x) {} } try { pRelay && pRelay.end(true) } catch (x) {} pRelay = null; P = null; audio.pause(); home() }
  else if (k === "mins") { hostMins = Math.min(45, Math.max(5, hostMins + Number(v))); renderHost() }
  else if (k === "start") { H.state = "live"; H.mins = hostMins; H.endsAt = Date.now() + hostMins * 60000; hostSave(); dirty = true }
  else if (k === "end") { if (Date.now() - endArm < 5000) { H.state = "over"; H.endsAt = Date.now(); hostSave(); dirty = true } else { endArm = Date.now(); b.textContent = "Tap again to end" } }
  else if (k === "pick") pick(Number(v))
  else if (k === "next") { if (P && P.st && P.st.state === "live") { nextQ(); renderQ(); window.scrollTo(0, 0) } }
  else if (k === "replay") { if (cur && cur.k === "ear") playClip(cur.a) }
})
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && document.activeElement && document.activeElement.classList.contains("k-in")) { e.preventDefault(); doJoin() } })
audio.addEventListener("play", () => { const p = root.querySelector(".k-play"); if (p) p.textContent = "🎧 Playing…" })
audio.addEventListener("pause", () => { const p = root.querySelector(".k-play"); if (p) p.textContent = "🎧 Play again" })

// start: resume host after a reload, else join screen
if (location.hash === "#host") {
  try { H = JSON.parse(localStorage.getItem(LS + "-host") || "null") } catch (e) {}
  if (H && H.code) hostStart(true); else home()
} else home()
