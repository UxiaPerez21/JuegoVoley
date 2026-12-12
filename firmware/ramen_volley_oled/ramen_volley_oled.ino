/*
 * RAMEN VOLLEY - Edición Mini Consola (OLED 128x64)
 * Regalo personalizado para Amigo Invisible
 *
 * Hardware recomendado:
 *  - Placa: ESP32-C3 / ESP32 / Arduino Nano / Pro Micro
 *  - Pantalla: OLED 0.96" o 1.3" I2C 128x64 (SSD1306, dirección 0x3C)
 *  - Botones (a GND, usa INPUT_PULLUP interno):
 *      P1: Izquierda, Saltar, Derecha
 *      P2: Izquierda, Saltar, Derecha
 *  - Opcional: Zumbador pasivo (Buzzer) para sonidos retro
 *
 * Librerías necesarias (Gestor de Librerías de Arduino IDE):
 *  - Adafruit GFX Library
 *  - Adafruit SSD1306
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// =========================================================
// CONFIGURACIÓN PERSONALIZABLE
// =========================================================
#define WIN_SCORE       5
#define INVERT_COLORS   false  // true = fondo iluminado y muñecos negros (estilo Game Boy)
#define USE_BUZZER      true

// Pines (ajustados por defecto para Arduino Nano / Uno; cambia si usas ESP32)
#if defined(ESP32)
  #define PIN_P1_LEFT   4
  #define PIN_P1_JUMP   5
  #define PIN_P1_RIGHT  6
  #define PIN_P2_LEFT   7
  #define PIN_P2_JUMP   8
  #define PIN_P2_RIGHT  9
  #define PIN_BUZZER    10
#else
  #define PIN_P1_LEFT   2
  #define PIN_P1_JUMP   3
  #define PIN_P1_RIGHT  4
  #define PIN_P2_LEFT   5
  #define PIN_P2_JUMP   6
  #define PIN_P2_RIGHT  7
  #define PIN_BUZZER    8
#endif

#define SCREEN_W 128
#define SCREEN_H 64
#define OLED_RESET -1
#define OLED_ADDR  0x3C

Adafruit_SSD1306 display(SCREEN_W, SCREEN_H, &Wire, OLED_RESET);

const char* LOSE_PHRASES[] = {
  "Te has quedado sin tu ramen",
  "A la proxima tlabaja mejor",
  "No hay social credit para ti"
};
const uint8_t NUM_PHRASES = 3;

// =========================================================
// CONSTANTES DE JUEGO Y FÍSICAS (idénticas a la versión PC)
// =========================================================
#define GROUND_Y        58
#define NET_X           63
#define NET_W           2
#define NET_TOP         40

#define PLAYER_W        8
#define PLAYER_H        13
#define PLAYER_SPEED    1.35f
#define PLAYER_GRAVITY  0.16f
#define PLAYER_JUMP_VY  -2.55f

#define BALL_R          2.5f
#define BALL_GRAVITY    0.062f
#define BALL_MAX_SPEED  3.2f

// =========================================================
// SPRITES EN PIXEL ART (filas codificadas en bits)
// =========================================================
const uint8_t PLAYER_IDLE[13] = {
  0b00111000,
  0b01111100,
  0b01110100,
  0b00111000,
  0b00010000,
  0b01111100,
  0b01010010,
  0b01010010,
  0b00010000,
  0b00101000,
  0b00101000,
  0b01000100,
  0b01100110
};

const uint8_t PLAYER_WALK[13] = {
  0b00111000,
  0b01111100,
  0b01110100,
  0b00111000,
  0b00010000,
  0b00111100,
  0b01010100,
  0b00010000,
  0b00010000,
  0b00101000,
  0b01000100,
  0b10000010,
  0b11000011
};

const uint8_t PLAYER_JUMP[13] = {
  0b00111000,
  0b01111100,
  0b01110100,
  0b00111000,
  0b01010100,
  0b10010010,
  0b00010000,
  0b00010000,
  0b00101000,
  0b01000100,
  0b01100110,
  0b00000000,
  0b00000000
};

const uint8_t BALL_BMP[5] = {
  0b01110,
  0b11011,
  0b10101,
  0b11111,
  0b01110
};

// Cuenco de ramen 36x28 (vapor 6 filas + cuerpo 22 filas)
const char* RAMEN_STEAM_0[6] = {
  "........#........#........#.........",
  ".......#........#........#..........",
  "........#........#........#.........",
  ".........#........#........#........",
  "........#........#........#....###..",
  ".......#........#........#...##...#."
};

const char* RAMEN_STEAM_1[6] = {
  ".......#........#........#..........",
  "........#........#........#.........",
  ".........#........#........#........",
  "........#........#........#.........",
  ".......#........#........#.....###..",
  "........#........#........#..##...#."
};

const char* RAMEN_BODY[22] = {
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
  ".........################..........."
};

// =========================================================
// ESTRUCTURAS Y ESTADO
// =========================================================
enum GameState { STATE_TITLE, STATE_SERVE, STATE_PLAY, STATE_POINT, STATE_GAMEOVER };

struct Player {
  uint8_t id;
  float x, y, vx, vy;
  bool onGround;
  int8_t facing;
  uint8_t score;
  uint8_t hitCooldown;
  uint16_t walkTimer;
};

struct Ball {
  float x, y, vx, vy;
};

Player p1, p2;
Ball ball;
GameState state = STATE_TITLE;
bool vsCpu = false;
uint8_t servingPlayer = 1;
uint8_t lastScorer = 1;
uint8_t loserPlayer = 1;
uint8_t phraseIdx = 0;
uint16_t stateTimer = 0;
uint16_t cpuServeWait = 0;
uint32_t tick = 0;
unsigned long lastFrameMs = 0;

void playBeep(uint16_t freq, uint16_t ms) {
  #if USE_BUZZER
    tone(PIN_BUZZER, freq, ms);
  #endif
}

bool btnPressed(uint8_t pin) {
  return digitalRead(pin) == LOW;
}

void initPlayer(Player& p, uint8_t id, float x) {
  p.id = id;
  p.x = x;
  p.y = GROUND_Y - PLAYER_H;
  p.vx = 0;
  p.vy = 0;
  p.onGround = true;
  p.facing = (id == 1) ? 1 : -1;
  p.hitCooldown = 0;
  p.walkTimer = 0;
}

void startServe(uint8_t serverId) {
  servingPlayer = serverId;
  initPlayer(p1, 1, 20);
  initPlayer(p2, 2, 100);
  ball.x = (serverId == 1) ? 30.0f : 98.0f;
  ball.y = 34.0f;
  ball.vx = 0.0f;
  ball.vy = 0.0f;
  cpuServeWait = 36;
  state = STATE_SERVE;
}

void resetMatch() {
  p1.score = 0;
  p2.score = 0;
  startServe(1);
}

void updatePlayer(Player& p, bool left, bool right, bool jump, float minX, float maxX) {
  p.vx = 0;
  if (left) {
    p.vx = -PLAYER_SPEED;
    p.walkTimer++;
  } else if (right) {
    p.vx = PLAYER_SPEED;
    p.walkTimer++;
  } else {
    p.walkTimer = 0;
  }

  if (jump && p.onGround) {
    p.vy = PLAYER_JUMP_VY;
    p.onGround = false;
    playBeep(340, 50);
  }

  p.vy += PLAYER_GRAVITY;
  p.x += p.vx;
  p.y += p.vy;

  if (p.x < minX) p.x = minX;
  if (p.x > maxX) p.x = maxX;

  if (p.y >= GROUND_Y - PLAYER_H) {
    p.y = GROUND_Y - PLAYER_H;
    p.vy = 0;
    p.onGround = true;
  }

  if (p.hitCooldown > 0) p.hitCooldown--;
}

bool collideBallWithPlayer(Player& p) {
  if (p.hitCooldown > 0) return false;

  float px1 = p.x - 1.0f;
  float py1 = p.y - 1.0f;
  float px2 = p.x + PLAYER_W + 1.0f;
  float py2 = p.y + PLAYER_H;

  float closestX = max(px1, min(ball.x, px2));
  float closestY = max(py1, min(ball.y, py2));
  float dx = ball.x - closestX;
  float dy = ball.y - closestY;

  if (dx * dx + dy * dy > BALL_R * BALL_R) return false;

  float centerX = p.x + PLAYER_W * 0.5f;
  float offset = (ball.x - centerX) / (PLAYER_W * 0.5f);
  float newVx = offset * 1.45f + p.vx * 0.45f;

  if (state == STATE_SERVE) {
    newVx = (p.id == 1) ? max(0.95f, fabs(newVx)) : -max(0.95f, fabs(newVx));
  } else if (fabs(newVx) < 0.35f) {
    newVx = (p.id == 1) ? 0.55f : -0.55f;
  }

  float newVy = -2.1f - fabs(p.vy) * 0.25f;
  if (newVy < -2.6f) newVy = -2.6f;

  ball.vx = constrain(newVx, -BALL_MAX_SPEED, BALL_MAX_SPEED);
  ball.vy = newVy;
  ball.y = min(ball.y, p.y - BALL_R - 0.5f);
  p.hitCooldown = 7;
  playBeep(560, 45);
  return true;
}

void updateBall() {
  float prevX = ball.x;
  float prevY = ball.y;

  ball.vy += BALL_GRAVITY;
  ball.x += ball.vx;
  ball.y += ball.vy;

  if (ball.x - BALL_R <= 0) {
    ball.x = BALL_R;
    ball.vx = fabs(ball.vx) * 0.92f;
    playBeep(210, 40);
  } else if (ball.x + BALL_R >= SCREEN_W) {
    ball.x = SCREEN_W - BALL_R;
    ball.vx = -fabs(ball.vx) * 0.92f;
    playBeep(210, 40);
  }

  if (ball.y - BALL_R <= 8.0f) {
    ball.y = 8.0f + BALL_R;
    ball.vy = fabs(ball.vy) * 0.85f;
  }

  // Red
  float netLeft = NET_X;
  float netRight = NET_X + NET_W;
  if (ball.x + BALL_R > netLeft && ball.x - BALL_R < netRight && ball.y + BALL_R > NET_TOP) {
    if (prevY + BALL_R <= NET_TOP + 1.5f) {
      ball.y = NET_TOP - BALL_R;
      ball.vy = -max(1.2f, fabs(ball.vy) * 0.88f);
      if (fabs(ball.vx) < 0.35f) ball.vx = (ball.x < 64) ? -0.6f : 0.6f;
    } else {
      if (prevX < 64) {
        ball.x = netLeft - BALL_R;
        ball.vx = -max(0.7f, fabs(ball.vx) * 0.88f);
      } else {
        ball.x = netRight + BALL_R;
        ball.vx = max(0.7f, fabs(ball.vx) * 0.88f);
      }
    }
    playBeep(210, 40);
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

    if (p1.score >= WIN_SCORE || p2.score >= WIN_SCORE) {
      loserPlayer = (p1.score >= WIN_SCORE) ? 2 : 1;
      phraseIdx = (phraseIdx + 1) % NUM_PHRASES;
      state = STATE_GAMEOVER;
      playBeep(220, 220);
    } else {
      stateTimer = 58;
      state = STATE_POINT;
      playBeep(660, 100);
    }
  }
}

void drawPlayerSprite(const uint8_t* bmp, int16_t x, int16_t y, bool mirror) {
  for (uint8_t r = 0; r < PLAYER_H; r++) {
    uint8_t row = bmp[r];
    for (uint8_t c = 0; c < PLAYER_W; c++) {
      uint8_t bit = mirror ? (1 << c) : (1 << (7 - c));
      if (row & bit) {
        display.drawPixel(x + c, y + r, SSD1306_WHITE);
      }
    }
  }
}

void drawBallSprite(int16_t x, int16_t y) {
  for (uint8_t r = 0; r < 5; r++) {
    for (uint8_t c = 0; c < 5; c++) {
      if (BALL_BMP[r] & (1 << (4 - c))) {
        display.drawPixel(x + c, y + r, SSD1306_WHITE);
      }
    }
  }
}

void drawAsciiArt(const char** rows, uint8_t count, int16_t x, int16_t y) {
  for (uint8_t r = 0; r < count; r++) {
    const char* line = rows[r];
    for (uint8_t c = 0; line[c] != '\0'; c++) {
      if (line[c] == '#') {
        display.drawPixel(x + c, y + r, SSD1306_WHITE);
      }
    }
  }
}

void drawCourt() {
  display.drawFastHLine(0, GROUND_Y, SCREEN_W, SSD1306_WHITE);
  for (int16_t x = 0; x < SCREEN_W; x += 4) {
    display.drawPixel(x, GROUND_Y + 2, SSD1306_WHITE);
    display.drawPixel(x + 2, GROUND_Y + 4, SSD1306_WHITE);
  }
  display.fillRect(NET_X, NET_TOP, NET_W, GROUND_Y - NET_TOP, SSD1306_WHITE);
  display.drawFastHLine(NET_X - 1, NET_TOP, 4, SSD1306_WHITE);
}

void drawWrappedPhrase(const char* text, int16_t x, int16_t y) {
  char buf[64];
  strncpy(buf, text, sizeof(buf) - 1);
  buf[sizeof(buf) - 1] = '\0';

  const int maxChars = 13; // Con fuente 6px de ancho, 13 chars = 78px (cabe en x=44..126)
  char line[20];
  line[0] = '\0';
  int16_t curY = y;

  char* word = strtok(buf, " ");
  while (word != NULL) {
    if (strlen(line) == 0) {
      strncpy(line, word, sizeof(line) - 1);
    } else if (strlen(line) + 1 + strlen(word) <= maxChars) {
      strcat(line, " ");
      strcat(line, word);
    } else {
      display.setCursor(x, curY);
      display.print(line);
      curY += 9;
      strncpy(line, word, sizeof(line) - 1);
    }
    word = strtok(NULL, " ");
  }
  if (strlen(line) > 0) {
    display.setCursor(x, curY);
    display.print(line);
  }
}

void setup() {
  pinMode(PIN_P1_LEFT, INPUT_PULLUP);
  pinMode(PIN_P1_JUMP, INPUT_PULLUP);
  pinMode(PIN_P1_RIGHT, INPUT_PULLUP);
  pinMode(PIN_P2_LEFT, INPUT_PULLUP);
  pinMode(PIN_P2_JUMP, INPUT_PULLUP);
  pinMode(PIN_P2_RIGHT, INPUT_PULLUP);
  #if USE_BUZZER
    pinMode(PIN_BUZZER, OUTPUT);
  #endif

  display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR);
  display.invertDisplay(INVERT_COLORS);
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);

  phraseIdx = NUM_PHRASES - 1;
  initPlayer(p1, 1, 20);
  initPlayer(p2, 2, 100);
}

void loop() {
  unsigned long now = millis();
  if (now - lastFrameMs < 16) return; // ~60 FPS
  lastFrameMs = now;
  tick++;

  bool p1L = btnPressed(PIN_P1_LEFT);
  bool p1R = btnPressed(PIN_P1_RIGHT);
  bool p1J = btnPressed(PIN_P1_JUMP);
  bool p2L = btnPressed(PIN_P2_LEFT);
  bool p2R = btnPressed(PIN_P2_RIGHT);
  bool p2J = btnPressed(PIN_P2_JUMP);

  if (state == STATE_TITLE) {
    if (p1J) { vsCpu = false; resetMatch(); delay(180); }
    else if (p2J) { vsCpu = true; resetMatch(); delay(180); }
  } else if (state == STATE_GAMEOVER) {
    if (p1J || p2J) { resetMatch(); delay(220); }
  } else if (state == STATE_POINT) {
    if (stateTimer > 0) stateTimer--;
    else startServe(servingPlayer);
  } else {
    if (vsCpu) {
      p2L = p2R = p2J = false;
      if (state == STATE_SERVE && servingPlayer == 2) {
        if (cpuServeWait > 0) cpuServeWait--;
        else if (p2.x > ball.x + 2) p2L = true;
        else if (p2.x < ball.x - 4) p2R = true;
        else p2J = true;
      } else {
        float targetX = (ball.x >= 60 || ball.vx > 0.25f)
          ? constrain(ball.x - 2.0f, NET_X + NET_W + 4.0f, SCREEN_W - PLAYER_W - 2.0f)
          : 94.0f;
        if (p2.x < targetX - 2) p2R = true;
        else if (p2.x > targetX + 2) p2L = true;
        if (ball.x >= 62 && fabs((p2.x + 4) - ball.x) < 12 && ball.y > 22 && ball.y < 47 && p2.onGround) {
          p2J = true;
        }
      }
    }

    updatePlayer(p1, p1L, p1R, p1J, 1, NET_X - PLAYER_W - 1);
    updatePlayer(p2, p2L, p2R, p2J, NET_X + NET_W + 1, SCREEN_W - PLAYER_W - 1);

    if (state == STATE_SERVE) {
      Player& srv = (servingPlayer == 1) ? p1 : p2;
      if (collideBallWithPlayer(srv)) state = STATE_PLAY;
    } else if (state == STATE_PLAY) {
      updateBall();
    }
  }

  // Renderizado
  display.clearDisplay();
  if (state == STATE_TITLE) {
    display.fillRect(4, 2, SCREEN_W - 8, 11, SSD1306_WHITE);
    display.setTextColor(SSD1306_BLACK);
    display.setCursor(28, 4);
    display.print("RAMEN VOLLEY");
    display.setTextColor(SSD1306_WHITE);

    drawCourt();
    drawPlayerSprite(PLAYER_IDLE, 22, GROUND_Y - PLAYER_H, false);
    drawPlayerSprite(PLAYER_JUMP, 98, GROUND_Y - PLAYER_H - 6, true);
    drawBallSprite(61, 27);

    display.setCursor(16, 17);
    display.print("P1 SALTA: 2 JUG.");
    display.setCursor(16, 26);
    display.print("P2 SALTA: VS BOT");
  } else if (state == STATE_GAMEOVER) {
    display.fillRect(0, 0, SCREEN_W, 10, SSD1306_WHITE);
    display.setTextColor(SSD1306_BLACK);
    display.setCursor(34, 1);
    display.print(loserPlayer == 1 ? "P1 PIERDE!" : (vsCpu ? "BOT PIERDE!" : "P2 PIERDE!"));
    display.setTextColor(SSD1306_WHITE);

    const char** steam = ((tick / 16) % 2 == 0) ? RAMEN_STEAM_0 : RAMEN_STEAM_1;
    drawAsciiArt(steam, 6, 4, 15);
    drawAsciiArt(RAMEN_BODY, 22, 4, 21);

    drawWrappedPhrase(LOSE_PHRASES[phraseIdx], 44, 18);

    display.setCursor(44, 52);
    display.print("SALTA=OTRA");
  } else {
    display.setCursor(2, 0);
    display.print("P1:");
    display.print(p1.score);

    display.setCursor(98, 0);
    display.print(vsCpu ? "BOT:" : "P2:");
    display.print(p2.score);

    if (state == STATE_SERVE && (tick / 18) % 2 == 0) {
      display.setCursor(43, 0);
      display.print(servingPlayer == 1 ? "SACA P1" : "SACA P2");
    } else if (state == STATE_POINT) {
      display.setCursor(42, 0);
      display.print(lastScorer == 1 ? "PUNTO P1" : "PUNTO P2");
    }

    drawCourt();
    const uint8_t* s1 = !p1.onGround ? PLAYER_JUMP : ((p1.vx != 0 && (p1.walkTimer / 6) % 2) ? PLAYER_WALK : PLAYER_IDLE);
    const uint8_t* s2 = !p2.onGround ? PLAYER_JUMP : ((p2.vx != 0 && (p2.walkTimer / 6) % 2) ? PLAYER_WALK : PLAYER_IDLE);
    drawPlayerSprite(s1, (int16_t)p1.x, (int16_t)p1.y, false);
    drawPlayerSprite(s2, (int16_t)p2.x, (int16_t)p2.y, true);
    drawBallSprite((int16_t)(ball.x - 2), (int16_t)(ball.y - 2));
  }

  display.display();
}
