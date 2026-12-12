"use strict";

/**
 * Servidor ligero sin dependencias externas (Node.js puro) para Ramen Volley.
 * Sirve la versión móvil/web y gestiona salas online por código mediante WebSocket (/ws).
 *
 * Uso:
 *   node server.js
 *   (Opcional: PORT=8080 node server.js)
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const os = require("os");

const PORT = Number(process.env.PORT) || 3000;
const STATIC_DIR = path.resolve(__dirname, "..", "mobile");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

const rooms = new Map(); // code -> { host: client, guest: client | null }

function sendWsFrame(socket, text) {
  if (socket.destroyed) return;
  const payload = Buffer.from(text, "utf8");
  const len = payload.length;
  let header;

  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }

  socket.write(Buffer.concat([header, payload]));
}

function sendJson(client, obj) {
  sendWsFrame(client.socket, JSON.stringify(obj));
}

function leaveRoom(client) {
  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  if (room) {
    const other = room.host === client ? room.guest : room.host;
    if (other) {
      sendJson(other, { t: "peer_left" });
      other.roomCode = null;
    }
    rooms.delete(client.roomCode);
  }
  client.roomCode = null;
}

function handleMessage(client, raw) {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch (_) {
    return;
  }
  if (!msg || !msg.t) return;

  if (msg.t === "create") {
    leaveRoom(client);
    const code = String(msg.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    if (code.length < 4) {
      sendJson(client, { t: "err", msg: "Código inválido." });
      return;
    }
    if (rooms.has(code)) {
      sendJson(client, { t: "err", msg: "Código ya en uso, intenta de nuevo." });
      return;
    }
    rooms.set(code, { host: client, guest: null });
    client.roomCode = code;
    client.role = "host";
    sendJson(client, { t: "created", code });
    return;
  }

  if (msg.t === "join") {
    leaveRoom(client);
    const code = String(msg.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    const room = rooms.get(code);
    if (!room) {
      sendJson(client, { t: "err", msg: `No existe ninguna sala con el código ${code}.` });
      return;
    }
    if (room.guest) {
      sendJson(client, { t: "err", msg: "La sala ya está llena." });
      return;
    }
    room.guest = client;
    client.roomCode = code;
    client.role = "guest";
    sendJson(room.host, { t: "ready", code });
    sendJson(room.guest, { t: "ready", code });
    return;
  }

  // Retransmisión directa entre host y guest
  if (client.roomCode) {
    const room = rooms.get(client.roomCode);
    if (!room) return;
    const target = room.host === client ? room.guest : room.host;
    if (target) {
      sendWsFrame(target.socket, raw);
    }
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (urlPath === "/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: true, ws: true }));
    return;
  }

  const safeRel = path.normalize(urlPath === "/" ? "/index.html" : urlPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(STATIC_DIR, safeRel);

  if (!filePath.startsWith(STATIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
});

server.on("upgrade", (req, socket) => {
  const urlPath = (req.url || "/").split("?")[0];
  const key = req.headers["sec-websocket-key"];
  if (urlPath !== "/ws" || !key) {
    socket.destroy();
    return;
  }

  const accept = crypto
    .createHash("sha1")
    .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
    .digest("base64");

  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
    "Upgrade: websocket\r\n" +
    "Connection: Upgrade\r\n" +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );

  const client = { socket, roomCode: null, role: null };
  let buffer = Buffer.alloc(0);

  socket.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);

    while (buffer.length >= 2) {
      const b0 = buffer[0];
      const b1 = buffer[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buffer.length < 4) return;
        payloadLen = buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buffer.length < 10) return;
        payloadLen = Number(buffer.readBigUInt64BE(2));
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (buffer.length < offset + maskLen + payloadLen) return;

      const maskKey = masked ? buffer.subarray(offset, offset + 4) : null;
      offset += maskLen;

      const payload = Buffer.alloc(payloadLen);
      for (let i = 0; i < payloadLen; i++) {
        payload[i] = masked ? (buffer[offset + i] ^ maskKey[i % 4]) : buffer[offset + i];
      }

      buffer = buffer.subarray(offset + payloadLen);

      if (opcode === 0x8) {
        leaveRoom(client);
        socket.end();
        return;
      }
      if (opcode === 0x9) {
        // Responder ping -> pong
        const pong = Buffer.concat([Buffer.from([0x8a, payload.length]), payload]);
        socket.write(pong);
        continue;
      }
      if (opcode === 0x1) {
        handleMessage(client, payload.toString("utf8"));
      }
    }
  });

  socket.on("close", () => leaveRoom(client));
  socket.on("error", () => leaveRoom(client));
});

function getLocalIps() {
  const ips = [];
  const ifaces = os.networkInterfaces();
  for (const list of Object.values(ifaces)) {
    for (const info of list || []) {
      if (info.family === "IPv4" && !info.internal) {
        ips.push(info.address);
      }
    }
  }
  return ips;
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Ramen Volley servidor listo en http://localhost:${PORT}`);
  for (const ip of getLocalIps()) {
    console.log(`Para móviles en la misma Wi-Fi: http://${ip}:${PORT}`);
  }
});
