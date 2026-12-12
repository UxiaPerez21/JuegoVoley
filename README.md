# Ramen Volley — PC, Móvil Online y Mini Consola

Juego retro de vóley en `128×64` píxeles pensado como regalo personalizado de **Amigo Invisible**. Ahora incluye **3 formatos** listos para usar:

1. **Móvil + Online por código (`mobile/`)**: pantalla adaptativa para cualquier teléfono (vertical u horizontal), joystick izquierdo estilo *Brawl Stars* + botón derecho de salto, **modo VS BOT** y **multijugador Online con código de 4 letras**.
2. **Ordenador (`pc/`)**: carcasa estilo mini Game Boy para jugar ya en teclado (`W/A/D` y flechas).
3. **Hardware DIY (`firmware/`)**: código listo para Arduino / ESP32 con pantalla OLED `128×64` si más adelante montas la mini consola física.

---

## 1. Versión para Teléfono + Online (`mobile/`)

### Controles en el móvil (estilo Brawl Stars)
- **Pulgar izquierdo (Joystick):** desliza a izquierda o derecha en la zona izquierda para moverte (el joystick se activa donde apoyes el dedo).
- **Pulgar derecho (Botón rojo `SALTAR`):** pulsa para saltar y golpear la pelota.
- Funciona en **horizontal** y **vertical**, y si lo abres desde un PC también responde al teclado (`A/D/W` o `◀/▶/▲`).

### Modos de juego
- **VS BOT:** juega contra la máquina en cualquier momento.
- **ONLINE (por código):**
  1. Pulsa **ONLINE** arriba a la derecha.
  2. Un jugador pulsa **CREAR SALA NUEVA** y obtiene un **código de 4 letras/números** (ej. `K7M4`).
  3. El otro jugador pulsa **ONLINE**, escribe ese código y toca **CONECTAR**.
  4. ¡Listo! El anfitrión controla al jugador de la izquierda (`P1`) y el invitado al de la derecha (`P2`).
- **2P PC:** para jugar 2 personas en el mismo teclado (`W/A/D` vs `◀/▲/▶`).

### Cómo enviarlo como regalo físico (sin comprar pantalla)
Si no tienes el hardware todavía, una idea genial es subir la carpeta `mobile/` a internet gratis (por ejemplo arrastrando la carpeta `mobile/` a **Netlify Drop** o usando **GitHub Pages** / **Vercel**):
- Te dará un enlace `https://...` que funciona en cualquier iPhone o Android (y permite usar **ONLINE** desde cualquier sitio mediante WebRTC/PeerJS sin configurar servidor).
- Puedes generar un **código QR** con ese enlace e imprimirlo dentro de una tarjeta, una cajita con forma de Game Boy o pegado en un paquete/vaso de ramen real para tu amigo invisible.

### Opción extra: Servidor propio / misma Wi-Fi (`server/server.js`)
Si prefieres jugar entre dos móviles en la **misma Wi-Fi** sin depender de internet ni servicios externos (o desplegar tu propio servidor):

```bash
cd server
node server.js
```

No necesita `npm install`. En la terminal aparecerá la dirección local (por ejemplo `http://192.168.1.35:3000`) para abrirla desde el navegador de los teléfonos. La app detecta automáticamente el servidor WebSocket `/ws`.

---

## 2. Versión PC estilo Mini Consola (`pc/`)

1. Abre la carpeta `pc/` y haz **doble clic** en [`index.html`](pc/index.html).
2. **P1:** `A` / `D` / `W` · **P2:** `◀` / `▶` / `▲` · **Enter:** Empezar/Reiniciar · **Tab:** `2P / BOT` · **C:** Pantalla · **M:** Sonido.

---

## 3. Personalizar frases, puntos y dedicatoria

En la parte superior de [`mobile/game.js`](mobile/game.js) y [`pc/game.js`](pc/game.js) tienes el bloque `CONFIG`:

```js
const CONFIG = {
  giftLabel: "AMIGO INVISIBLE", // Dedicatoria o nombre de tu amigo
  winScore: 5,                  // Puntos por partida
  losePhrases: [
    "Te has quedado sin tu ramen",
    "A la proxima tlabaja mejor",
    "No hay social credit para ti",
  ],
};
```

---

## 4. Versión física futura (OLED `128×64`)

Cuando quieras montarlo en una pantalla pequeña:
- **Placa recomendada:** `ESP32-C3 SuperMini` o `Arduino Nano`.
- **Pantalla:** OLED `0.96"` o `1.3"` I2C `128×64` (`SSD1306`, dirección `0x3C`).
- **Botones:** 6 pulsadores a `GND` (`P1`: Izq/Saltar/Der, `P2`: Izq/Saltar/Der) + zumbador pasivo opcional.
- **Código:** [`firmware/ramen_volley_oled/ramen_volley_oled.ino`](firmware/ramen_volley_oled/ramen_volley_oled.ino) (librerías `Adafruit GFX Library` y `Adafruit SSD1306`). Si cambias `#define INVERT_COLORS false` a `true`, verás los muñecos negros sobre fondo iluminado.
