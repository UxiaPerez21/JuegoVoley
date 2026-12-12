(() => {
  "use strict";

  // =========================================================
  // CONFIGURACIÓN PERSONALIZABLE
  // =========================================================
  const CONFIG = {
    giftLabel: "AMIGO INVISIBLE",
    winScore: 5,
    losePhrases: [
      "Te has quedado sin tu ramen",
      "A la proxima tlabaja mejor",
      "No hay social credit para ti",
    ],
  };

  // =========================================================
  // PANTALLA VIRTUAL 128x64 Y FÍSICAS
  // =========================================================
  const W = 128;
  const H = 64;
  const GROUND_Y = 58;
  const NET_X = 63;
  const NET_W = 2;
  const NET_TOP = 40;

  const PLAYER_W = 8;
  const PLAYER_H = 13;
  const PLAYER_SPEED = 1.38;
  const PLAYER_GRAVITY = 0.16;
  const PLAYER_JUMP_VY = -2.55;

  const BALL_R = 2.5;
  const BALL_GRAVITY = 0.062;
  const BALL_MAX_SPEED = 3.2;

  const PALETTES = [
    { name: "LCD",   bg: "#9bbc0f", fg: "#0f380f" },
    { name: "PAPEL", bg: "#e8e4d4", fg: "#151515" },
    { name: "OLED",  bg: "#07101c", fg: "#68d8ff" },
  ];

  // =========================================================
  // SPRITES PIXEL ART 1-BIT
  // =========================================================
  const PLAYER_FRAMES = {
    idle: [
      "..###...",
      ".#####..",
      ".###.#..",
      "..###...",
      "...#....",
      ".#####..",
      ".#.#..#.",
      ".#.#..#.",
      "...#....",
      "..#.#...",
      "..#.#...",
      ".#...#..",
      ".##..##.",
    ],
    walk: [
      "..###...",
      ".#####..",
      ".###.#..",
      "..###...",
      "...#....",
      "..####..",
      ".#.#.#..",
      "...#....",
      "...#....",
      "..#.#...",
      ".#...#..",
      "#.....#.",
      "##....##",
    ],
    jump: [
      "..###...",
      ".#####..",
      ".###.#..",
      "..###...",
      ".#.#.#..",
      "#..#..#.",
      "...#....",
      "...#....",
      "..#.#...",
      ".#...#..",
      ".##..##.",
      "........",
      "........",
    ],
  };

  const BALL_SPRITE = [
    ".###.",
    "##.##",
    "#.#.#",
    "#####",
    ".###.",
  ];

  const RAMEN_STEAM_0 = [
    "........#........#........#.........",
    ".......#........#........#..........",
    "........#........#........#.........",
    ".........#........#........#........",
    "........#........#........#....###..",
    ".......#........#........#...##...#.",
  ];

  const RAMEN_STEAM_1 = [
    ".......#........#........#..........",
    "........#........#........#.........",
    ".........#........#........#........",
    "........#........#........#.........",
    ".......#........#........#.....###..",
    "........#........#........#..##...#.",
  ];

  const RAMEN_BOWL_BODY = [
    "...........................##...##..",
    "..........######.........##...##....",
    "........##########.....##...##......",
    ".......############..##...##........",
    "......####.##.###.###...##..........",
    ".....###..####..##.##.##............",
    "....####.##..###..####..............",
    "...###..####..###..###..............",
    "..##############################....",
    ".################################...",
    ".##............................##...",
    ".################################...",
    "..##############################....",
    "..###..####..######..####..#####....",
    "...############################.....",
    "...############################.....",
    "....##########################......",
    ".....########################.......",
    ".......####################.........",
    ".........################...........",
    ".........##............##...........",
    ".........################...........",
  ];

  const FONT_3X5 = {
    "A": ["010", "101", "111", "101", "101"],
    "B": ["110", "101", "110", "101", "110"],
    "C": ["011", "100", "100", "100", "011"],
    "D": ["110", "101", "101", "101", "110"],
    "E": ["111", "100", "110", "100", "111"],
    "F": ["111", "100", "110", "100", "100"],
    "G": ["011", "100", "101", "101", "011"],
    "H": ["101", "101", "111", "101", "101"],
    "I": ["111", "010", "010", "010", "111"],
    "J": ["001", "001", "001", "101", "010"],
    "K": ["101", "101", "110", "101", "101"],
    "L": ["100", "100", "100", "100", "111"],
    "M": ["101", "111", "111", "101", "101"],
    "N": ["101", "111", "111", "111", "101"],
    "Ñ": ["111", "000", "111", "101", "101"],
    "O": ["010", "101", "101", "101", "010"],
    "P": ["110", "101", "110", "100", "100"],
    "Q": ["010", "101", "101", "111", "011"],
    "R": ["110", "101", "110", "101", "101"],
    "S": ["011", "100", "010", "001", "110"],
    "T": ["111", "010", "010", "010", "010"],
    "U": ["101", "101", "101", "101", "111"],
    "V": ["101", "101", "101", "101", "010"],
    "W": ["101", "101", "111", "111", "101"],
    "X": ["101", "101", "010", "101", "101"],
    "Y": ["101", "101", "010", "010", "010"],
    "Z": ["111", "001", "010", "100", "111"],
    "0": ["111", "101", "101", "101", "111"],
    "1": ["010", "110", "010", "010", "111"],
    "2": ["110", "001", "010", "100", "111"],
    "3": ["110", "001", "010", "001", "110"],
    "4": ["101", "101", "111", "001", "001"],
    "5": ["111", "100", "110", "001", "110"],
    "6": ["011", "100", "111", "101", "111"],
    "7": ["111", "001", "010", "010", "010"],
    "8": ["111", "101", "111", "101", "111"],
    "9": ["111", "101", "111", "001", "110"],
    ":": ["000", "010", "000", "010", "000"],
    "!": ["010", "010", "010", "000", "010"],
    ".": ["000", "000", "000", "000", "010"],
    "-": ["000", "000", "111", "000", "000"],
    "/": ["001", "001", "010", "100", "100"],
    " ": ["000", "000", "000", "000", "000"],
  };

  // =========================================================
  // AUDIO RETRO
  // =========================================================
  let audioCtx = null;
  let muted = false;

  function beep(freq, durationSec, type = "square", gainVal = 0.04) {
    if (muted) return;
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        audioCtx = new AudioContext();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationSec);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + durationSec);
    } catch (_) {}
  }

  function sfxJump() { beep(340, 0.06); }
  function sfxHit() { beep(560, 0.05); }
  function sfxNet() { beep(210, 0.05); }
  function sfxScore() {
    beep(440, 0.07);
    setTimeout(() => beep(660, 0.11), 75);
  }
  function sfxLose() {
    beep(300, 0.12);
    setTimeout(() => beep(240, 0.12), 130);
    setTimeout(() => beep(170, 0.25), 260);
  }

  // =========================================================
  // REFERENCIAS DOM Y ESTADO
  // =========================================================
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const canvasWrap = document.getElementById("canvasWrap");
  const giftTag = document.getElementById("giftTag");
  const statusBadge = document.getElementById("statusBadge");
  const netBadge = document.getElementById("netBadge");

  const btnBot = document.getElementById("btnBot");
  const btnOnline = document.getElementById("btnOnline");
  const btnLocal2P = document.getElementById("btnLocal2P");
  const btnPalette = document.getElementById("btnPalette");
  const btnMute = document.getElementById("btnMute");
  const btnStart = document.getElementById("btnStart");

  const joystickPad = document.getElementById("joystickPad");
  const joystickRing = joystickPad.querySelector(".joystick-ring");
  const joystickKnob = document.getElementById("joystickKnob");
  const btnJump = document.getElementById("btnJump");

  const onlineModal = document.getElementById("onlineModal");
  const btnCloseModal = document.getElementById("btnCloseModal");
  const btnCreateRoom = document.getElementById("btnCreateRoom");
  const roomCodeBox = document.getElementById("roomCodeBox");
  const roomCodeText = document.getElementById("roomCodeText");
  const btnCopyCode = document.getElementById("btnCopyCode");
  const joinCodeInput = document.getElementById("joinCodeInput");
  const btnJoinRoom = document.getElementById("btnJoinRoom");
  const onlineStatus = document.getElementById("onlineStatus");
  const btnDisconnect = document.getElementById("btnDisconnect");

  if (giftTag) giftTag.textContent = CONFIG.giftLabel;

  let paletteIdx = 0;
  let gameMode = "BOT"; // BOT | ONLINE | LOCAL2P
  let screen = "TITLE"; // TITLE | SERVE | PLAY | POINT | GAMEOVER
  let tick = 0;
  let servingPlayer = 1;
  let lastScorer = 1;
  let loserPlayer = 1;
  let phraseIndex = CONFIG.losePhrases.length - 1;
  let stateTimer = 0;
  let cpuServeWait = 0;

  const keys = new Set();

  // Controles táctiles estilo Brawl Stars
  let joyPointerId = null;
  let joyOriginX = 0;
  let joyOriginY = 0;
  let joyAxis = 0; // -1..1

  let jumpPointerId = null;
  let touchJumpBuffer = 0;

  const p1 = createPlayer(1, 20);
  const p2 = createPlayer(2, 100);
  const ball = { x: 30, y: 34, vx: 0, vy: 0 };

  function createPlayer(id, x) {
    return {
      id,
      x,
      y: GROUND_Y - PLAYER_H,
      vx: 0,
      vy: 0,
      onGround: true,
      facing: id === 1 ? 1 : -1,
      score: 0,
      hitCooldown: 0,
      walkTimer: 0,
    };
  }

  function applyPalette() {
    const p = PALETTES[paletteIdx];
    canvasWrap.style.background = p.bg;
    btnPalette.textContent = p.name;
  }

  function updateModeBadges() {
    btnBot.classList.toggle("is-active", gameMode === "BOT");
    btnOnline.classList.toggle("is-active", gameMode === "ONLINE");
    btnLocal2P.classList.toggle("is-active", gameMode === "LOCAL2P");

    if (gameMode === "BOT") {
      statusBadge.textContent = "MODO: VS BOT";
      netBadge.classList.add("hidden");
    } else if (gameMode === "LOCAL2P") {
      statusBadge.textContent = "MODO: 2P TECLADO";
      netBadge.classList.add("hidden");
    } else {
      const roleTxt = net.connected
        ? (net.role === "host" ? "ONLINE (TU: P1)" : "ONLINE (TU: P2)")
        : "ONLINE";
      statusBadge.textContent = roleTxt;
      netBadge.classList.remove("hidden");
    }
  }

  // =========================================================
  // JOYSTICK VIRTUAL IZQUIERDO + BOTÓN SALTO DERECHO
  // =========================================================
  const JOY_MAX_RADIUS = 34;
  const JOY_DEADZONE = 7;

  joystickPad.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (joyPointerId !== null) return;
    joyPointerId = e.pointerId;
    joyOriginX = e.clientX;
    joyOriginY = e.clientY;
    try { joystickPad.setPointerCapture(e.pointerId); } catch (_) {}
    joystickRing.classList.add("is-active");
    updateJoystickMove(e.clientX, e.clientY);
  });

  joystickPad.addEventListener("pointermove", (e) => {
    if (e.pointerId !== joyPointerId) return;
    e.preventDefault();
    updateJoystickMove(e.clientX, e.clientY);
  });

  function releaseJoystick(e) {
    if (e.pointerId !== joyPointerId) return;
    joyPointerId = null;
    joyAxis = 0;
    joystickRing.classList.remove("is-active");
    joystickKnob.style.transform = "translate(0px, 0px)";
  }

  joystickPad.addEventListener("pointerup", releaseJoystick);
  joystickPad.addEventListener("pointercancel", releaseJoystick);

  function updateJoystickMove(clientX, clientY) {
    const dx = clientX - joyOriginX;
    const dy = clientY - joyOriginY;
    const clampedX = Math.max(-JOY_MAX_RADIUS, Math.min(JOY_MAX_RADIUS, dx));
    const clampedY = Math.max(-10, Math.min(10, dy));

    joystickKnob.style.transform = `translate(${clampedX}px, ${clampedY}px)`;

    if (Math.abs(clampedX) < JOY_DEADZONE) {
      joyAxis = 0;
    } else {
      const sign = clampedX > 0 ? 1 : -1;
      const mag = (Math.abs(clampedX) - JOY_DEADZONE) / (JOY_MAX_RADIUS - JOY_DEADZONE);
      joyAxis = sign * Math.max(0.35, Math.min(1, mag));
    }
  }

  btnJump.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    jumpPointerId = e.pointerId;
    try { btnJump.setPointerCapture(e.pointerId); } catch (_) {}
    btnJump.classList.add("is-pressed");
    touchJumpBuffer = 8;
  });

  function releaseJump(e) {
    if (e.pointerId !== jumpPointerId) return;
    jumpPointerId = null;
    btnJump.classList.remove("is-pressed");
  }

  btnJump.addEventListener("pointerup", releaseJump);
  btnJump.addEventListener("pointercancel", releaseJump);

  // =========================================================
  // TECLADO PC
  // =========================================================
  const PREVENT_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"]);

  window.addEventListener("keydown", (e) => {
    if (document.activeElement === joinCodeInput) return;
    if (PREVENT_KEYS.has(e.code)) e.preventDefault();
    if (!e.repeat) {
      if (e.code === "KeyC") { cyclePalette(); return; }
      if (e.code === "KeyM") { toggleMute(); return; }
      if (e.code === "Enter" || e.code === "Space") {
        handleStartAction();
        return;
      }
    }
    keys.add(e.code);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    keys.clear();
  });

  // =========================================================
  // MULTIJUGADOR ONLINE (Auto: WebSocket local si existe /health, o PeerJS P2P)
  // =========================================================
  const PEER_PREFIX = "ramenvolly-v1-";
  const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  const net = {
    mode: null, // "ws" | "peer"
    role: null, // "host" | "guest"
    code: "",
    connected: false,
    peer: null,
    conn: null,
    ws: null,
    remoteAxis: 0,
    remoteJumpBuffer: 0,
    lastSentInputSig: "",
    syncTick: 0,
  };

  function generateCode() {
    let out = "";
    for (let i = 0; i < 4; i++) {
      out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return out;
  }

  function setOnlineStatus(msg, badgeText, waiting = false) {
    onlineStatus.textContent = msg;
    if (badgeText) {
      netBadge.textContent = badgeText;
      netBadge.classList.toggle("is-waiting", waiting);
    }
  }

  function cleanupNet() {
    net.connected = false;
    net.role = null;
    net.code = "";
    net.remoteAxis = 0;
    net.remoteJumpBuffer = 0;

    if (net.conn) {
      try { net.conn.close(); } catch (_) {}
      net.conn = null;
    }
    if (net.peer) {
      try { net.peer.destroy(); } catch (_) {}
      net.peer = null;
    }
    if (net.ws) {
      try { net.ws.close(); } catch (_) {}
      net.ws = null;
    }
    btnDisconnect.classList.add("hidden");
    roomCodeBox.classList.add("hidden");
    updateModeBadges();
  }

  async function hasLocalWsServer() {
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
      return false;
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 500);
      const res = await fetch("./health", { signal: ctrl.signal, cache: "no-store" });
      clearTimeout(timer);
      if (!res.ok) return false;
      const data = await res.json();
      return Boolean(data && data.ws);
    } catch (_) {
      return false;
    }
  }

  function sendNetMessage(obj) {
    if (!net.connected) return;
    if (net.mode === "ws" && net.ws && net.ws.readyState === WebSocket.OPEN) {
      net.ws.send(JSON.stringify(obj));
    } else if (net.mode === "peer" && net.conn && net.conn.open) {
      net.conn.send(obj);
    }
  }

  function handleNetData(raw) {
    let data = raw;
    if (typeof raw === "string") {
      try { data = JSON.parse(raw); } catch (_) { return; }
    }
    if (!data || !data.t) return;

    if (data.t === "in" && net.role === "host") {
      net.remoteAxis = Math.max(-1, Math.min(1, Number(data.ax) || 0));
      if (data.jp) net.remoteJumpBuffer = 8;
      return;
    }

    if (data.t === "rematch" && net.role === "host") {
      resetMatch();
      broadcastState(true);
      return;
    }

    if (data.t === "st" && net.role === "guest") {
      const prevScreen = screen;
      const prevP1Score = p1.score;
      const prevP2Score = p2.score;

      screen = data.s;
      p1.x = data.p1x;
      p1.y = data.p1y;
      p1.vx = data.p1vx;
      p1.onGround = Boolean(data.p1g);
      p1.walkTimer = data.p1w;
      p1.score = data.sc1;

      p2.x = data.p2x;
      p2.y = data.p2y;
      p2.vx = data.p2vx;
      p2.onGround = Boolean(data.p2g);
      p2.walkTimer = data.p2w;
      p2.score = data.sc2;

      ball.x = data.bx;
      ball.y = data.by;
      ball.vx = data.bvx;
      ball.vy = data.bvy;

      servingPlayer = data.srv;
      lastScorer = data.ls;
      loserPlayer = data.lp;
      phraseIndex = data.pi;

      if (prevScreen !== "POINT" && screen === "POINT") sfxScore();
      if (prevScreen !== "GAMEOVER" && screen === "GAMEOVER") sfxLose();
      if (prevScreen === "SERVE" && screen === "PLAY") sfxHit();
      if (prevP1Score !== p1.score || prevP2Score !== p2.score) {
        // Sonido ya disparado arriba según estado
      }
    }
  }

  function onPeerConnected(role, code) {
    net.connected = true;
    net.role = role;
    net.code = code;
    gameMode = "ONLINE";
    btnDisconnect.classList.remove("hidden");
    setOnlineStatus(`¡Conectado en sala ${code}!`, `SALA ${code}`, false);
    updateModeBadges();
    onlineModal.classList.add("hidden");
    sfxScore();

    if (role === "host") {
      resetMatch();
      broadcastState(true);
    }
  }

  async function startOnlineHost() {
    cleanupNet();
    const code = generateCode();
    net.code = code;
    net.role = "host";
    roomCodeText.textContent = code;
    roomCodeBox.classList.remove("hidden");
    btnDisconnect.classList.remove("hidden");
    setOnlineStatus(`Creando sala ${code}...`, `ESPERANDO ${code}`, true);

    const useWs = await hasLocalWsServer();
    if (useWs) {
      connectWs("host", code);
    } else {
      connectPeer("host", code);
    }
  }

  async function startOnlineJoin(rawCode) {
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length < 4) {
      setOnlineStatus("Escribe el código de 4 caracteres.", "DESCONECTADO", true);
      return;
    }

    cleanupNet();
    net.code = code;
    net.role = "guest";
    btnDisconnect.classList.remove("hidden");
    setOnlineStatus(`Conectando a sala ${code}...`, `CONECTANDO...`, true);

    const useWs = await hasLocalWsServer();
    if (useWs) {
      connectWs("guest", code);
    } else {
      connectPeer("guest", code);
    }
  }

  function connectWs(role, code) {
    net.mode = "ws";
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
    net.ws = ws;

    ws.addEventListener("open", () => {
      ws.send(JSON.stringify({ t: role === "host" ? "create" : "join", code }));
    });

    ws.addEventListener("message", (ev) => {
      let msg = null;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (msg.t === "created") {
        setOnlineStatus(`Sala ${code} lista. Pasa este código a tu amigo.`, `SALA ${code}`, true);
      } else if (msg.t === "ready") {
        onPeerConnected(role, code);
      } else if (msg.t === "err") {
        setOnlineStatus(msg.msg || "No se pudo conectar a la sala.", "ERROR", true);
      } else if (msg.t === "peer_left") {
        setOnlineStatus("El otro jugador se desconectó.", "DESCONECTADO", true);
        net.connected = false;
        updateModeBadges();
      } else {
        handleNetData(msg);
      }
    });

    ws.addEventListener("close", () => {
      if (net.connected) {
        net.connected = false;
        setOnlineStatus("Conexión cerrada.", "DESCONECTADO", true);
        updateModeBadges();
      }
    });
  }

  function connectPeer(role, code) {
    if (typeof window.Peer === "undefined") {
      setOnlineStatus("Sin acceso a PeerJS (revisa internet o usa server.js local).", "SIN RED", true);
      return;
    }

    net.mode = "peer";
    const peerConfig = {
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
        ],
      },
    };

    const peerId = role === "host" ? PEER_PREFIX + code : undefined;
    const peer = new window.Peer(peerId, peerConfig);
    net.peer = peer;

    peer.on("open", () => {
      if (role === "host") {
        setOnlineStatus(`Sala ${code} lista. Esperando al jugador 2...`, `SALA ${code}`, true);
      } else {
        const conn = peer.connect(PEER_PREFIX + code, { reliable: false });
        net.conn = conn;
        conn.on("open", () => onPeerConnected("guest", code));
        conn.on("data", handleNetData);
        conn.on("close", () => {
          net.connected = false;
          setOnlineStatus("El anfitrión cerró la sala.", "DESCONECTADO", true);
          updateModeBadges();
        });
      }
    });

    peer.on("connection", (conn) => {
      if (role !== "host") return;
      if (net.conn && net.conn.open) {
        conn.close();
        return;
      }
      net.conn = conn;
      conn.on("open", () => onPeerConnected("host", code));
      conn.on("data", handleNetData);
      conn.on("close", () => {
        net.connected = false;
        setOnlineStatus("Tu amigo se desconectó.", "DESCONECTADO", true);
        updateModeBadges();
      });
    });

    peer.on("error", (err) => {
      let msg = "Error de conexión.";
      if (err && err.type === "peer-unavailable") msg = `No existe ninguna sala con el código ${code}.`;
      else if (err && err.type === "unavailable-id") msg = "Código ocupado, pulsa CREAR SALA de nuevo.";
      setOnlineStatus(msg, "ERROR", true);
    });
  }

  function broadcastState(force = false) {
    if (gameMode !== "ONLINE" || !net.connected || net.role !== "host") return;
    net.syncTick++;
    if (!force && net.syncTick % 2 !== 0) return;

    sendNetMessage({
      t: "st",
      s: screen,
      p1x: +p1.x.toFixed(2),
      p1y: +p1.y.toFixed(2),
      p1vx: +p1.vx.toFixed(2),
      p1g: p1.onGround ? 1 : 0,
      p1w: p1.walkTimer,
      sc1: p1.score,
      p2x: +p2.x.toFixed(2),
      p2y: +p2.y.toFixed(2),
      p2vx: +p2.vx.toFixed(2),
      p2g: p2.onGround ? 1 : 0,
      p2w: p2.walkTimer,
      sc2: p2.score,
      bx: +ball.x.toFixed(2),
      by: +ball.y.toFixed(2),
      bvx: +ball.vx.toFixed(2),
      bvy: +ball.vy.toFixed(2),
      srv: servingPlayer,
      ls: lastScorer,
      lp: loserPlayer,
      pi: phraseIndex,
    });
  }

  // =========================================================
  // BOTONES DE INTERFAZ
  // =========================================================
  btnBot.addEventListener("click", () => {
    cleanupNet();
    gameMode = "BOT";
    updateModeBadges();
    resetMatch();
  });

  btnLocal2P.addEventListener("click", () => {
    cleanupNet();
    gameMode = "LOCAL2P";
    updateModeBadges();
    resetMatch();
  });

  btnOnline.addEventListener("click", () => {
    onlineModal.classList.remove("hidden");
  });

  btnCloseModal.addEventListener("click", () => {
    onlineModal.classList.add("hidden");
  });

  btnCreateRoom.addEventListener("click", startOnlineHost);
  btnJoinRoom.addEventListener("click", () => startOnlineJoin(joinCodeInput.value));
  joinCodeInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") startOnlineJoin(joinCodeInput.value);
  });

  btnCopyCode.addEventListener("click", async () => {
    if (!net.code) return;
    try {
      await navigator.clipboard.writeText(net.code);
      btnCopyCode.textContent = "¡COPIADO!";
      setTimeout(() => { btnCopyCode.textContent = "COPIAR"; }, 1200);
    } catch (_) {}
  });

  btnDisconnect.addEventListener("click", () => {
    cleanupNet();
    gameMode = "BOT";
    updateModeBadges();
    screen = "TITLE";
  });

  function cyclePalette() {
    paletteIdx = (paletteIdx + 1) % PALETTES.length;
    applyPalette();
    beep(520, 0.04);
  }

  function toggleMute() {
    muted = !muted;
    btnMute.textContent = muted ? "MUDO" : "SFX";
    btnMute.classList.toggle("is-off", muted);
    if (!muted) beep(600, 0.05);
  }

  function handleStartAction() {
    if (gameMode === "ONLINE") {
      if (!net.connected) {
        onlineModal.classList.remove("hidden");
        return;
      }
      if (net.role === "guest") {
        sendNetMessage({ t: "rematch" });
        return;
      }
      resetMatch();
      broadcastState(true);
      return;
    }
    sfxScore();
    resetMatch();
  }

  btnPalette.addEventListener("click", cyclePalette);
  btnMute.addEventListener("click", toggleMute);
  btnStart.addEventListener("click", handleStartAction);

  // =========================================================
  // LÓGICA DE JUEGO
  // =========================================================
  function resetMatch() {
    p1.score = 0;
    p2.score = 0;
    startServe(1);
  }

  function startServe(serverId) {
    servingPlayer = serverId;
    p1.x = 20;
    p1.y = GROUND_Y - PLAYER_H;
    p1.vx = 0;
    p1.vy = 0;
    p1.onGround = true;
    p1.hitCooldown = 0;

    p2.x = 100;
    p2.y = GROUND_Y - PLAYER_H;
    p2.vx = 0;
    p2.vy = 0;
    p2.onGround = true;
    p2.hitCooldown = 0;

    ball.x = serverId === 1 ? 30 : 98;
    ball.y = 34;
    ball.vx = 0;
    ball.vy = 0;

    cpuServeWait = 34;
    screen = "SERVE";
  }

  function getLocalSingleInput() {
    let axis = joyAxis;
    if (axis === 0) {
      if (keys.has("KeyA") || keys.has("ArrowLeft")) axis -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) axis += 1;
    }
    const jumpPressed = touchJumpBuffer > 0 || keys.has("KeyW") || keys.has("ArrowUp");
    return { axis, jump: jumpPressed };
  }

  function getCpuInput() {
    let axis = 0;
    let jump = false;

    if (screen === "SERVE" && servingPlayer === 2) {
      if (cpuServeWait > 0) {
        cpuServeWait--;
        if (p2.x > 98) axis = -1;
        else if (p2.x < 96) axis = 1;
      } else {
        if (p2.x > ball.x + 2) axis = -1;
        else if (p2.x < ball.x - 4) axis = 1;
        else jump = true;
      }
      return { axis, jump };
    }

    let targetX = 94;
    if (ball.x >= 58 || ball.vx > 0.25) {
      targetX = Math.max(NET_X + NET_W + 4, Math.min(W - PLAYER_W - 2, ball.x - 2));
    }

    if (p2.x < targetX - 2) axis = 1;
    else if (p2.x > targetX + 2) axis = -1;

    const nearBallX = Math.abs((p2.x + PLAYER_W / 2) - ball.x) < 12;
    if (ball.x >= 62 && nearBallX && ball.y > 22 && ball.y < 47 && p2.onGround) {
      jump = true;
    }
    return { axis, jump };
  }

  function updatePlayer(player, axis, jump, minX, maxX) {
    player.vx = axis * PLAYER_SPEED;
    if (Math.abs(player.vx) > 0.05) {
      player.walkTimer++;
    } else {
      player.vx = 0;
      player.walkTimer = 0;
    }

    if (jump && player.onGround) {
      player.vy = PLAYER_JUMP_VY;
      player.onGround = false;
      sfxJump();
    }

    player.vy += PLAYER_GRAVITY;
    player.x += player.vx;
    player.y += player.vy;

    if (player.x < minX) player.x = minX;
    if (player.x > maxX) player.x = maxX;

    if (player.y >= GROUND_Y - PLAYER_H) {
      player.y = GROUND_Y - PLAYER_H;
      player.vy = 0;
      player.onGround = true;
    }

    if (player.hitCooldown > 0) player.hitCooldown--;
  }

  function collideBallWithPlayer(player) {
    if (player.hitCooldown > 0) return false;

    const px1 = player.x - 1;
    const py1 = player.y - 1;
    const px2 = player.x + PLAYER_W + 1;
    const py2 = player.y + PLAYER_H;

    const closestX = Math.max(px1, Math.min(ball.x, px2));
    const closestY = Math.max(py1, Math.min(ball.y, py2));
    const dx = ball.x - closestX;
    const dy = ball.y - closestY;

    if (dx * dx + dy * dy > BALL_R * BALL_R) return false;

    const centerPlayerX = player.x + PLAYER_W / 2;
    const offset = (ball.x - centerPlayerX) / (PLAYER_W / 2);

    let newVx = offset * 1.45 + player.vx * 0.45;
    if (screen === "SERVE") {
      newVx = player.id === 1 ? Math.max(0.95, Math.abs(newVx)) : -Math.max(0.95, Math.abs(newVx));
    } else if (Math.abs(newVx) < 0.35) {
      newVx = player.id === 1 ? 0.55 : -0.55;
    }

    let newVy = -2.1 - Math.abs(player.vy) * 0.25;
    if (newVy < -2.6) newVy = -2.6;

    ball.vx = Math.max(-BALL_MAX_SPEED, Math.min(BALL_MAX_SPEED, newVx));
    ball.vy = newVy;
    ball.y = Math.min(ball.y, player.y - BALL_R - 0.5);
    player.hitCooldown = 7;
    sfxHit();
    return true;
  }

  function updateBall() {
    const prevX = ball.x;
    const prevY = ball.y;

    ball.vy += BALL_GRAVITY;
    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.x - BALL_R <= 0) {
      ball.x = BALL_R;
      ball.vx = Math.abs(ball.vx) * 0.92;
      sfxNet();
    } else if (ball.x + BALL_R >= W) {
      ball.x = W - BALL_R;
      ball.vx = -Math.abs(ball.vx) * 0.92;
      sfxNet();
    }

    if (ball.y - BALL_R <= 8) {
      ball.y = 8 + BALL_R;
      ball.vy = Math.abs(ball.vy) * 0.85;
    }

    const netLeft = NET_X;
    const netRight = NET_X + NET_W;
    if (ball.x + BALL_R > netLeft && ball.x - BALL_R < netRight && ball.y + BALL_R > NET_TOP) {
      if (prevY + BALL_R <= NET_TOP + 1.5) {
        ball.y = NET_TOP - BALL_R;
        ball.vy = -Math.max(1.2, Math.abs(ball.vy) * 0.88);
        if (Math.abs(ball.vx) < 0.35) ball.vx = ball.x < 64 ? -0.6 : 0.6;
      } else {
        if (prevX < 64) {
          ball.x = netLeft - BALL_R;
          ball.vx = -Math.max(0.7, Math.abs(ball.vx) * 0.88);
        } else {
          ball.x = netRight + BALL_R;
          ball.vx = Math.max(0.7, Math.abs(ball.vx) * 0.88);
        }
      }
      sfxNet();
    }

    collideBallWithPlayer(p1);
    collideBallWithPlayer(p2);

    if (ball.y + BALL_R >= GROUND_Y) {
      ball.y = GROUND_Y - BALL_R;
      ball.vx = 0;
      ball.vy = 0;

      if (ball.x < 64) {
        p2.score++;
        lastScorer = 2;
        servingPlayer = 1;
      } else {
        p1.score++;
        lastScorer = 1;
        servingPlayer = 2;
      }

      if (p1.score >= CONFIG.winScore || p2.score >= CONFIG.winScore) {
        loserPlayer = p1.score >= CONFIG.winScore ? 2 : 1;
        phraseIndex = (phraseIndex + 1) % CONFIG.losePhrases.length;
        screen = "GAMEOVER";
        sfxLose();
        broadcastState(true);
      } else {
        stateTimer = 58;
        screen = "POINT";
        sfxScore();
        broadcastState(true);
      }
    }
  }

  function step() {
    tick++;
    if (touchJumpBuffer > 0) touchJumpBuffer--;

    // Si somos invitado online, solo enviamos nuestros controles al anfitrión
    if (gameMode === "ONLINE" && net.role === "guest") {
      if (net.connected) {
        const local = getLocalSingleInput();
        const sig = `${local.axis.toFixed(2)}|${local.jump ? 1 : 0}`;
        if (sig !== net.lastSentInputSig || tick % 2 === 0) {
          sendNetMessage({ t: "in", ax: +local.axis.toFixed(2), jp: local.jump ? 1 : 0 });
          net.lastSentInputSig = sig;
          if (local.jump) touchJumpBuffer = 0;
        }
      }
      return;
    }

    if (screen === "TITLE" || screen === "GAMEOVER") {
      return;
    }

    if (screen === "POINT") {
      stateTimer--;
      if (stateTimer <= 0) {
        startServe(servingPlayer);
        broadcastState(true);
      }
      return;
    }

    let p1Axis = 0;
    let p1Jump = false;
    let p2Axis = 0;
    let p2Jump = false;

    if (gameMode === "LOCAL2P") {
      if (keys.has("KeyA")) p1Axis -= 1;
      if (keys.has("KeyD")) p1Axis += 1;
      p1Jump = keys.has("KeyW") || touchJumpBuffer > 0;
      if (joyAxis !== 0) p1Axis = joyAxis;

      if (keys.has("ArrowLeft")) p2Axis -= 1;
      if (keys.has("ArrowRight")) p2Axis += 1;
      p2Jump = keys.has("ArrowUp");
    } else if (gameMode === "BOT") {
      const local = getLocalSingleInput();
      p1Axis = local.axis;
      p1Jump = local.jump;

      const cpu = getCpuInput();
      p2Axis = cpu.axis;
      p2Jump = cpu.jump;
    } else if (gameMode === "ONLINE") {
      const local = getLocalSingleInput();
      p1Axis = local.axis;
      p1Jump = local.jump;

      p2Axis = net.remoteAxis;
      p2Jump = net.remoteJumpBuffer > 0;
      if (net.remoteJumpBuffer > 0) net.remoteJumpBuffer--;
    }

    updatePlayer(p1, p1Axis, p1Jump, 1, NET_X - PLAYER_W - 1);
    updatePlayer(p2, p2Axis, p2Jump, NET_X + NET_W + 1, W - PLAYER_W - 1);

    if (screen === "SERVE") {
      const srv = servingPlayer === 1 ? p1 : p2;
      if (collideBallWithPlayer(srv)) {
        screen = "PLAY";
        broadcastState(true);
      }
    } else if (screen === "PLAY") {
      updateBall();
    }

    broadcastState(false);
  }

  // =========================================================
  // RENDERIZADO 128x64
  // =========================================================
  function px(x, y, w = 1, h = 1) {
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function drawBitmap(bitmap, x, y, mirrorX = false) {
    const startX = Math.round(x);
    const startY = Math.round(y);
    const width = bitmap[0].length;
    for (let row = 0; row < bitmap.length; row++) {
      const line = bitmap[row];
      for (let col = 0; col < width; col++) {
        const ch = mirrorX ? line[width - 1 - col] : line[col];
        if (ch === "#") ctx.fillRect(startX + col, startY + row, 1, 1);
      }
    }
  }

  function normalizeChar(ch) {
    const map = {
      "Á": "A", "É": "E", "Í": "I", "Ó": "O", "Ú": "U", "Ü": "U",
      "á": "A", "é": "E", "í": "I", "ó": "O", "ú": "U", "ü": "U",
      "ñ": "Ñ",
    };
    return map[ch] || ch.toUpperCase();
  }

  function drawText(text, x, y) {
    let cursorX = Math.round(x);
    const startY = Math.round(y);
    for (let i = 0; i < text.length; i++) {
      const ch = normalizeChar(text[i]);
      const glyph = FONT_3X5[ch] || FONT_3X5[" "];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if (glyph[r][c] === "1") ctx.fillRect(cursorX + c, startY + r, 1, 1);
        }
      }
      cursorX += 4;
    }
  }

  function textWidth(text) {
    return text.length ? text.length * 4 - 1 : 0;
  }

  function drawCenteredText(text, y) {
    drawText(text, Math.floor((W - textWidth(text)) / 2), y);
  }

  function wrapWords(text, maxChars) {
    const words = text.split(" ");
    const lines = [];
    let current = "";
    for (const word of words) {
      if (!current) current = word;
      else if (current.length + 1 + word.length <= maxChars) current += " " + word;
      else { lines.push(current); current = word; }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawPlayer(player) {
    let sprite = PLAYER_FRAMES.idle;
    if (!player.onGround) sprite = PLAYER_FRAMES.jump;
    else if (player.vx !== 0 && Math.floor(player.walkTimer / 6) % 2 === 1) sprite = PLAYER_FRAMES.walk;
    drawBitmap(sprite, player.x, player.y, player.facing < 0);
  }

  function drawCourt() {
    px(0, GROUND_Y, W, 1);
    for (let x = 0; x < W; x += 4) {
      px(x, GROUND_Y + 2, 1, 1);
      px(x + 2, GROUND_Y + 4, 1, 1);
    }
    px(NET_X, NET_TOP, NET_W, GROUND_Y - NET_TOP);
    px(NET_X - 1, NET_TOP, 4, 1);
  }

  function drawHud(pal) {
    const p2Name = gameMode === "BOT" ? "BOT:" : "P2:";
    drawText("P1:" + p1.score, 3, 2);
    const p2Label = p2Name + p2.score;
    drawText(p2Label, W - textWidth(p2Label) - 3, 2);

    if (screen === "SERVE") {
      if (Math.floor(tick / 18) % 2 === 0) {
        const serveTxt = servingPlayer === 1 ? "SACA P1" : (gameMode === "BOT" ? "SACA BOT" : "SACA P2");
        drawCenteredText(serveTxt, 2);
      }
      // Marcador sutil sobre el jugador que controlas en Online
      if (gameMode === "ONLINE" && net.connected) {
        const myP = net.role === "host" ? p1 : p2;
        px(myP.x + 3, myP.y - 4, 2, 1);
        px(myP.x + 2, myP.y - 5, 4, 1);
      }
    } else if (screen === "POINT") {
      const ptTxt = lastScorer === 1 ? "PUNTO P1!" : (gameMode === "BOT" ? "PUNTO BOT!" : "PUNTO P2!");
      const bw = textWidth(ptTxt) + 6;
      const bx = Math.floor((W - bw) / 2);
      ctx.fillStyle = pal.fg;
      px(bx, 1, bw, 7);
      ctx.fillStyle = pal.bg;
      drawText(ptTxt, bx + 3, 2);
      ctx.fillStyle = pal.fg;
    } else {
      px(63, 2, 2, 4);
    }
  }

  function drawTitleScreen(pal) {
    ctx.fillStyle = pal.fg;
    px(4, 3, W - 8, 9);
    ctx.fillStyle = pal.bg;
    drawCenteredText("RAMEN VOLLEY", 5);
    ctx.fillStyle = pal.fg;

    drawCourt();
    drawBitmap(PLAYER_FRAMES.idle, 22, GROUND_Y - PLAYER_H, false);
    drawBitmap(PLAYER_FRAMES.jump, 98, GROUND_Y - PLAYER_H - 6, true);
    drawBitmap(BALL_SPRITE, 61, 27, false);

    const modeTxt = gameMode === "BOT"
      ? "MODO: VS BOT"
      : (gameMode === "ONLINE" ? "MODO: ONLINE" : "MODO: 2P PC");
    drawCenteredText(modeTxt, 16);

    if (Math.floor(tick / 20) % 2 === 0) {
      drawCenteredText("PULSA EMPEZAR", 24);
    }
  }

  function drawGameOverScreen(pal) {
    const loserText = loserPlayer === 1
      ? "P1 PIERDE!"
      : (gameMode === "BOT" ? "BOT PIERDE!" : "P2 PIERDE!");
    ctx.fillStyle = pal.fg;
    px(0, 0, W, 9);
    ctx.fillStyle = pal.bg;
    drawCenteredText(loserText, 2);
    ctx.fillStyle = pal.fg;

    const steam = Math.floor(tick / 16) % 2 === 0 ? RAMEN_STEAM_0 : RAMEN_STEAM_1;
    drawBitmap(steam, 4, 15, false);
    drawBitmap(RAMEN_BOWL_BODY, 4, 21, false);

    const phrase = CONFIG.losePhrases[phraseIndex];
    const lines = wrapWords(phrase, 20);
    const startTextY = lines.length <= 2 ? 22 : 18;
    for (let i = 0; i < lines.length; i++) {
      drawText(lines[i], 44, startTextY + i * 8);
    }

    drawText(p1.score + "-" + p2.score, 44, 46);
    if (Math.floor(tick / 20) % 2 === 0) {
      drawText("PULSA: OTRA", 72, 56);
    }
  }

  function render() {
    const pal = PALETTES[paletteIdx];
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = pal.fg;

    if (screen === "TITLE") {
      drawTitleScreen(pal);
      return;
    }
    if (screen === "GAMEOVER") {
      drawGameOverScreen(pal);
      return;
    }

    drawHud(pal);
    drawCourt();
    drawPlayer(p1);
    drawPlayer(p2);
    drawBitmap(BALL_SPRITE, ball.x - 2, ball.y - 2, false);
  }

  applyPalette();
  updateModeBadges();

  const STEP_MS = 1000 / 60;
  let lastTime = performance.now();
  let accumulator = 0;

  function loop(now) {
    const delta = Math.min(100, now - lastTime);
    lastTime = now;
    accumulator += delta;

    while (accumulator >= STEP_MS) {
      step();
      accumulator -= STEP_MS;
    }

    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
