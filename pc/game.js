(() => {
  "use strict";

  // =========================================================
  // CONFIGURACIÓN PERSONALIZABLE (¡Edítalo para tu regalo!)
  // =========================================================
  const CONFIG = {
    giftLabel: "AMIGO INVISIBLE", // Etiqueta en la carcasa de la mini consola
    winScore: 5,                  // Puntos para ganar la partida
    losePhrases: [
      "Te has quedado sin tu ramen",
      "A la proxima tlabaja mejor",
      "No hay social credit para ti",
    ],
  };

  // =========================================================
  // PANTALLA VIRTUAL 128x64 (idéntica a OLED SSD1306)
  // =========================================================
  const W = 128;
  const H = 64;
  const GROUND_Y = 58;
  const NET_X = 63;
  const NET_W = 2;
  const NET_TOP = 40; // Red de 18px (más alta que los jugadores de 13px)

  // Físicas ligeras para una pelota muy rebotona
  const PLAYER_W = 8;
  const PLAYER_H = 13;
  const PLAYER_SPEED = 1.35;
  const PLAYER_GRAVITY = 0.16;
  const PLAYER_JUMP_VY = -2.55;

  const BALL_R = 2.5;
  const BALL_GRAVITY = 0.062;
  const BALL_MAX_SPEED = 3.2;

  const PALETTES = [
    { name: "LCD CLÁSICO", bg: "#9bbc0f", fg: "#0f380f", frame: "#9bbc0f" },
    { name: "PAPEL RETRO", bg: "#e8e4d4", fg: "#151515", frame: "#e8e4d4" },
    { name: "OLED AZUL",   bg: "#07101c", fg: "#68d8ff", frame: "#07101c" },
  ];

  // =========================================================
  // SPRITES DE 1-BIT ('.' = fondo, '#' = píxel sólido)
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

  // Cuenco de ramen en pixel art (36x28) + 2 frames de vapor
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

  // Fuente bitmap 3x5 compacta (cada fila es 3 bits)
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
  // AUDIO RETRO ESTILO ZUMBADOR (Web Audio API)
  // =========================================================
  let audioCtx = null;
  let muted = false;

  function beep(freq, durationSec, type = "square", gainVal = 0.045) {
    if (muted) return;
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        audioCtx = new AudioContext();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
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
    } catch (_) {
      // Ignora si el navegador bloquea el audio antes de la interacción
    }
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
  // ESTADO DEL JUEGO
  // =========================================================
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const canvasFrame = document.querySelector(".canvas-frame");
  const paletteLabel = document.getElementById("paletteLabel");
  const giftBadge = document.getElementById("giftBadge");
  const btnStart = document.getElementById("btnStart");
  const btnMode = document.getElementById("btnMode");
  const btnPalette = document.getElementById("btnPalette");
  const btnMute = document.getElementById("btnMute");

  if (giftBadge) {
    giftBadge.textContent = CONFIG.giftLabel;
  }

  let paletteIdx = 0;
  let vsCpu = false; // false = 2 jugadores locales, true = 1P vs CPU
  let screen = "TITLE"; // TITLE | SERVE | PLAY | POINT | GAMEOVER
  let tick = 0;
  let servingPlayer = 1;
  let lastScorer = 1;
  let loserPlayer = 1;
  let phraseIndex = 0;
  let stateTimer = 0;
  let cpuServeWait = 0;

  const keys = new Set();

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
    canvasFrame.style.background = p.bg;
    paletteLabel.textContent = p.name;
  }

  function resetMatch() {
    p1.score = 0;
    p2.score = 0;
    servingPlayer = 1;
    startServe(servingPlayer);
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

    // Pelota inmóvil delante del sacador, un poco encima de su cabeza
    ball.x = serverId === 1 ? 30 : 98;
    ball.y = 34;
    ball.vx = 0;
    ball.vy = 0;

    cpuServeWait = 36;
    screen = "SERVE";
  }

  // =========================================================
  // ENTRADA (TECLADO + BOTONES EN PANTALLA)
  // =========================================================
  const PREVENT_KEYS = new Set([
    "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab",
  ]);

  window.addEventListener("keydown", (e) => {
    if (PREVENT_KEYS.has(e.code)) e.preventDefault();

    if (!e.repeat) {
      if (e.code === "KeyC") {
        cyclePalette();
        return;
      }
      if (e.code === "KeyM") {
        toggleMute();
        return;
      }
      if (e.code === "Tab") {
        toggleMode();
        return;
      }
      if (e.code === "Enter" || e.code === "Space") {
        handleStartButton();
        return;
      }
    }

    keys.add(e.code);
    syncButtonHighlight(e.code, true);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
    syncButtonHighlight(e.code, false);
  });

  window.addEventListener("blur", () => {
    keys.clear();
    document.querySelectorAll(".hw-btn.is-pressed").forEach((b) => {
      b.classList.remove("is-pressed");
    });
  });

  function syncButtonHighlight(code, pressed) {
    const btn = document.querySelector(`.hw-btn[data-key="${code}"]`);
    if (btn) btn.classList.toggle("is-pressed", pressed);
  }

  document.querySelectorAll(".hw-btn").forEach((btn) => {
    const code = btn.dataset.key;
    const press = (ev) => {
      ev.preventDefault();
      keys.add(code);
      btn.classList.add("is-pressed");
    };
    const release = (ev) => {
      ev.preventDefault();
      keys.delete(code);
      btn.classList.remove("is-pressed");
    };
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointerleave", release);
    btn.addEventListener("pointercancel", release);
  });

  function handleStartButton() {
    if (screen === "TITLE" || screen === "GAMEOVER") {
      sfxScore();
      resetMatch();
    } else {
      // Reiniciar punto o volver al menú si ya está en curso
      resetMatch();
    }
  }

  function toggleMode() {
    vsCpu = !vsCpu;
    btnMode.textContent = vsCpu ? "1P VS BOT" : "2P LOCAL";
    beep(480, 0.05);
    if (screen !== "TITLE") {
      resetMatch();
    }
  }

  function cyclePalette() {
    paletteIdx = (paletteIdx + 1) % PALETTES.length;
    applyPalette();
    beep(520, 0.04);
  }

  function toggleMute() {
    muted = !muted;
    btnMute.textContent = muted ? "MUDO" : "SONIDO";
    btnMute.classList.toggle("is-off", muted);
    if (!muted) beep(600, 0.05);
  }

  btnStart.addEventListener("click", handleStartButton);
  btnMode.addEventListener("click", toggleMode);
  btnPalette.addEventListener("click", cyclePalette);
  btnMute.addEventListener("click", toggleMute);

  // =========================================================
  // IA SIMPLE PARA MODO 1P VS BOT
  // =========================================================
  function getCpuInput() {
    let left = false;
    let right = false;
    let jump = false;

    if (screen === "SERVE" && servingPlayer === 2) {
      if (cpuServeWait > 0) {
        cpuServeWait--;
        if (p2.x > 98) left = true;
        else if (p2.x < 96) right = true;
      } else {
        // Colocarse debajo/junto a la pelota inmóvil y saltar para sacar
        if (p2.x > ball.x + 2) left = true;
        else if (p2.x < ball.x - 4) right = true;
        else jump = true;
      }
      return { left, right, jump };
    }

    // Posición objetivo: esperar cerca de la pelota si está en el lado derecho, si no volver al centro derecho
    let targetX = 94;
    if (ball.x >= 60 || ball.vx > 0.25) {
      targetX = Math.max(NET_X + NET_W + 4, Math.min(W - PLAYER_W - 2, ball.x - 2));
    }

    if (p2.x < targetX - 2) right = true;
    else if (p2.x > targetX + 2) left = true;

    const nearBallX = Math.abs((p2.x + PLAYER_W / 2) - ball.x) < 12;
    if (ball.x >= 62 && nearBallX && ball.y > 22 && ball.y < 47 && p2.onGround) {
      jump = true;
    }

    return { left, right, jump };
  }

  // =========================================================
  // ACTUALIZACIÓN DE FÍSICAS
  // =========================================================
  function updatePlayer(player, left, right, jump, minX, maxX) {
    player.vx = 0;
    if (left) {
      player.vx = -PLAYER_SPEED;
      player.walkTimer++;
    } else if (right) {
      player.vx = PLAYER_SPEED;
      player.walkTimer++;
    } else {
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

    // Caja del jugador con 1px extra arriba para facilitar remates limpios
    const px1 = player.x - 1;
    const py1 = player.y - 1;
    const px2 = player.x + PLAYER_W + 1;
    const py2 = player.y + PLAYER_H;

    const closestX = Math.max(px1, Math.min(ball.x, px2));
    const closestY = Math.max(py1, Math.min(ball.y, py2));
    const dx = ball.x - closestX;
    const dy = ball.y - closestY;

    if (dx * dx + dy * dy > BALL_R * BALL_R) return false;

    // Golpe: la pelota rebota con fuerza hacia arriba y en el ángulo del impacto
    const centerPlayerX = player.x + PLAYER_W / 2;
    const offset = (ball.x - centerPlayerX) / (PLAYER_W / 2); // -1..1 aprox

    let newVx = offset * 1.45 + player.vx * 0.45;
    if (screen === "SERVE") {
      // En el saque aseguramos que cruce hacia el otro campo con buen arco
      newVx = player.id === 1 ? Math.max(0.95, Math.abs(newVx)) : -Math.max(0.95, Math.abs(newVx));
    } else if (Math.abs(newVx) < 0.35) {
      newVx = player.id === 1 ? 0.55 : -0.55;
    }

    let newVy = -2.1 - Math.abs(player.vy) * 0.25;
    if (newVy < -2.6) newVy = -2.6;

    ball.vx = Math.max(-BALL_MAX_SPEED, Math.min(BALL_MAX_SPEED, newVx));
    ball.vy = newVy;

    // Separar ligeramente para evitar doble colisión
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

    // Rebote paredes laterales (mantiene el ritmo divertido en pantalla mini)
    if (ball.x - BALL_R <= 0) {
      ball.x = BALL_R;
      ball.vx = Math.abs(ball.vx) * 0.92;
      sfxNet();
    } else if (ball.x + BALL_R >= W) {
      ball.x = W - BALL_R;
      ball.vx = -Math.abs(ball.vx) * 0.92;
      sfxNet();
    }

    // Techo justo debajo del marcador superior
    if (ball.y - BALL_R <= 8) {
      ball.y = 8 + BALL_R;
      ball.vy = Math.abs(ball.vy) * 0.85;
    }

    // Colisión con la red en el centro (NET_X .. NET_X + NET_W, y >= NET_TOP)
    const netLeft = NET_X;
    const netRight = NET_X + NET_W;
    if (
      ball.x + BALL_R > netLeft &&
      ball.x - BALL_R < netRight &&
      ball.y + BALL_R > NET_TOP
    ) {
      if (prevY + BALL_R <= NET_TOP + 1.5) {
        // Rebote en la parte superior de la red
        ball.y = NET_TOP - BALL_R;
        ball.vy = -Math.max(1.2, Math.abs(ball.vy) * 0.88);
        if (Math.abs(ball.vx) < 0.35) {
          ball.vx = ball.x < 64 ? -0.6 : 0.6;
        }
      } else {
        // Rebote lateral en la red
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

    // Colisión con los dos jugadores
    collideBallWithPlayer(p1);
    collideBallWithPlayer(p2);

    // ¿Tocó el suelo?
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
        // Mostrar primera frase en la primera partida si quieres orden secuencial
        screen = "GAMEOVER";
        sfxLose();
      } else {
        stateTimer = 58;
        screen = "POINT";
        sfxScore();
      }
    }
  }

  function step() {
    tick++;

    if (screen === "TITLE") {
      return;
    }

    if (screen === "GAMEOVER") {
      return;
    }

    if (screen === "POINT") {
      stateTimer--;
      if (stateTimer <= 0) {
        startServe(servingPlayer);
      }
      return;
    }

    // Inputs P1 (A / D / W)
    const p1Left = keys.has("KeyA");
    const p1Right = keys.has("KeyD");
    const p1Jump = keys.has("KeyW");

    // Inputs P2 (Flechas o Bot)
    let p2Left = keys.has("ArrowLeft");
    let p2Right = keys.has("ArrowRight");
    let p2Jump = keys.has("ArrowUp");

    if (vsCpu) {
      const cpu = getCpuInput();
      p2Left = cpu.left;
      p2Right = cpu.right;
      p2Jump = cpu.jump;
    }

    updatePlayer(p1, p1Left, p1Right, p1Jump, 1, NET_X - PLAYER_W - 1);
    updatePlayer(p2, p2Left, p2Right, p2Jump, NET_X + NET_W + 1, W - PLAYER_W - 1);

    if (screen === "SERVE") {
      // La pelota espera inmóvil hasta que el jugador que saca la golpee
      const server = servingPlayer === 1 ? p1 : p2;
      if (collideBallWithPlayer(server)) {
        screen = "PLAY";
      }
    } else if (screen === "PLAY") {
      updateBall();
    }
  }

  // =========================================================
  // RENDERIZADO PIXEL-PERFECT EN 128x64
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
        if (ch === "#") {
          ctx.fillRect(startX + col, startY + row, 1, 1);
        }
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

  function drawText(text, x, y, scale = 1) {
    let cursorX = Math.round(x);
    const startY = Math.round(y);
    for (let i = 0; i < text.length; i++) {
      const ch = normalizeChar(text[i]);
      const glyph = FONT_3X5[ch] || FONT_3X5[" "];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if (glyph[r][c] === "1") {
            ctx.fillRect(cursorX + c * scale, startY + r * scale, scale, scale);
          }
        }
      }
      cursorX += 4 * scale;
    }
  }

  function textWidth(text, scale = 1) {
    if (!text.length) return 0;
    return (text.length * 4 - 1) * scale;
  }

  function drawCenteredText(text, y, scale = 1) {
    const x = Math.floor((W - textWidth(text, scale)) / 2);
    drawText(text, x, y, scale);
  }

  function wrapWords(text, maxChars) {
    const words = text.split(" ");
    const lines = [];
    let current = "";
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxChars) {
        current += " " + word;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawPlayer(player) {
    let sprite = PLAYER_FRAMES.idle;
    if (!player.onGround) {
      sprite = PLAYER_FRAMES.jump;
    } else if (player.vx !== 0 && Math.floor(player.walkTimer / 6) % 2 === 1) {
      sprite = PLAYER_FRAMES.walk;
    }
    drawBitmap(sprite, player.x, player.y, player.facing < 0);
  }

  function drawCourt() {
    // Línea de suelo y textura
    px(0, GROUND_Y, W, 1);
    for (let x = 0; x < W; x += 4) {
      px(x, GROUND_Y + 2, 1, 1);
      px(x + 2, GROUND_Y + 4, 1, 1);
    }

    // Red en el centro (más alta que los jugadores)
    px(NET_X, NET_TOP, NET_W, GROUND_Y - NET_TOP);
    // Poste superior pequeño de la red
    px(NET_X - 1, NET_TOP, 4, 1);
  }

  function drawHud(pal) {
    // Marcador arriba
    drawText("P1:" + p1.score, 3, 2);
    const p2Label = (vsCpu ? "BOT:" : "P2:") + p2.score;
    drawText(p2Label, W - textWidth(p2Label) - 3, 2);

    if (screen === "SERVE") {
      if (Math.floor(tick / 18) % 2 === 0) {
        const serveTxt = servingPlayer === 1 ? "SACA P1" : (vsCpu ? "SACA BOT" : "SACA P2");
        drawCenteredText(serveTxt, 2);
      }
    } else if (screen === "POINT") {
      const ptTxt = lastScorer === 1 ? "PUNTO P1!" : (vsCpu ? "PUNTO BOT!" : "PUNTO P2!");
      const bw = textWidth(ptTxt) + 6;
      const bx = Math.floor((W - bw) / 2);
      ctx.fillStyle = pal.fg;
      px(bx, 1, bw, 7);
      ctx.fillStyle = pal.bg;
      drawText(ptTxt, bx + 3, 2);
      ctx.fillStyle = pal.fg;
    } else {
      // Pequeña línea divisoria en HUD
      px(63, 2, 2, 4);
    }
  }

  function drawTitleScreen(pal) {
    // Cabecera invertida
    ctx.fillStyle = pal.fg;
    px(4, 3, W - 8, 9);
    ctx.fillStyle = pal.bg;
    drawCenteredText("RAMEN VOLLEY", 5);
    ctx.fillStyle = pal.fg;

    // Pequeña escena previa con los dos monigotes y la red
    drawCourt();
    drawBitmap(PLAYER_FRAMES.idle, 22, GROUND_Y - PLAYER_H, false);
    drawBitmap(PLAYER_FRAMES.jump, 98, GROUND_Y - PLAYER_H - 6, true);
    drawBitmap(BALL_SPRITE, 61, 27, false);

    // Opciones de modo
    const modeTxt = vsCpu ? "MODO: 1P VS BOT" : "MODO: 2 JUGADORES";
    drawCenteredText(modeTxt, 16);

    if (Math.floor(tick / 20) % 2 === 0) {
      drawCenteredText("PULSA START/ENTER", 24);
    }
  }

  function drawGameOverScreen(pal) {
    // Barra superior de derrota
    const loserText = loserPlayer === 1
      ? "P1 PIERDE!"
      : (vsCpu ? "BOT PIERDE!" : "P2 PIERDE!");
    ctx.fillStyle = pal.fg;
    px(0, 0, W, 9);
    ctx.fillStyle = pal.bg;
    drawCenteredText(loserText, 2);
    ctx.fillStyle = pal.fg;

    // Cuenco de ramen animado a la izquierda (36x28)
    const steam = Math.floor(tick / 16) % 2 === 0 ? RAMEN_STEAM_0 : RAMEN_STEAM_1;
    drawBitmap(steam, 4, 15, false);
    drawBitmap(RAMEN_BOWL_BODY, 4, 21, false);

    // Frase graciosa a la derecha del ramen
    const phrase = CONFIG.losePhrases[phraseIndex];
    const lines = wrapWords(phrase, 20);
    const startTextY = lines.length <= 2 ? 22 : 18;
    for (let i = 0; i < lines.length; i++) {
      drawText(lines[i], 44, startTextY + i * 8);
    }

    // Marcador final + reinicio abajo
    const finalScore = p1.score + "-" + p2.score;
    drawText(finalScore, 44, 46);
    if (Math.floor(tick / 20) % 2 === 0) {
      drawText("ENTER: OTRA", 72, 56);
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

  // Arranque con primer frase en índice -1 para que la primera derrota muestre la frase 0
  phraseIndex = CONFIG.losePhrases.length - 1;
  applyPalette();

  // Bucle fijo a ~60 FPS independiente de monitores de 120Hz/144Hz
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
