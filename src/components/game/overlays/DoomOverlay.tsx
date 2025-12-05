import { useEffect, useRef, useState } from "react";
import "./DoomOverlay.css";

interface DoomOverlayProps {
  onClose: () => void;
}

type Vec = { x: number; y: number };
interface Enemy { pos: Vec; hp: number; }
interface Bullet { pos: Vec; vel: Vec; from: "player" | "enemy"; }

export function DoomOverlay({ onClose }: DoomOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stats, setStats] = useState({ hp: 100, armor: 25, ammo: 120, score: 0, wave: 1 });
  const stateRef = useRef({
    player: { x: 200, y: 200 },
    enemies: [] as Enemy[],
    bullets: [] as Bullet[],
    lastSpawn: 0,
    running: true,
  });
  const inputRef = useRef({ up: false, down: false, left: false, right: false, shoot: false });

  useEffect(() => {
    const handleKey = (e: KeyboardEvent, down: boolean) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "w") inputRef.current.up = down;
      if (e.key === "s") inputRef.current.down = down;
      if (e.key === "a") inputRef.current.left = down;
      if (e.key === "d") inputRef.current.right = down;
      if (e.key === " " || e.key === "Enter") inputRef.current.shoot = down;
    };
    const down = (e: KeyboardEvent) => handleKey(e, true);
    const up = (e: KeyboardEvent) => handleKey(e, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      update(dt);
      render(ctx);
      if (stateRef.current.running) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return () => { stateRef.current.running = false; };
  }, []);

  const spawnEnemy = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const side = Math.floor(Math.random() * 4);
    const margin = 20;
    let x = 0; let y = 0;
    if (side === 0) { x = Math.random() * canvas.width; y = -margin; }
    if (side === 1) { x = canvas.width + margin; y = Math.random() * canvas.height; }
    if (side === 2) { x = Math.random() * canvas.width; y = canvas.height + margin; }
    if (side === 3) { x = -margin; y = Math.random() * canvas.height; }
    stateRef.current.enemies.push({ pos: { x, y }, hp: 20 });
  };

  const update = (dt: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const speed = 0.18 * dt;
    const player = stateRef.current.player;
    const input = inputRef.current;
    if (input.up) player.y -= speed;
    if (input.down) player.y += speed;
    if (input.left) player.x -= speed;
    if (input.right) player.x += speed;
    player.x = Math.max(20, Math.min(canvas.width - 20, player.x));
    player.y = Math.max(20, Math.min(canvas.height - 20, player.y));

    // shooting
    if (input.shoot && stats.ammo > 0) {
      stateRef.current.bullets.push({ pos: { x: player.x, y: player.y }, vel: { x: 0.6, y: 0 }, from: "player" });
      setStats(prev => ({ ...prev, ammo: Math.max(0, prev.ammo - 1) }));
    }

    // spawn enemies
    stateRef.current.lastSpawn += dt;
    if (stateRef.current.lastSpawn > Math.max(500, 1800 - stats.wave * 80)) {
      spawnEnemy();
      stateRef.current.lastSpawn = 0;
    }

    // move enemies
    stateRef.current.enemies.forEach(enemy => {
      const dx = player.x - enemy.pos.x;
      const dy = player.y - enemy.pos.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      enemy.pos.x += (dx / len) * 0.08 * dt;
      enemy.pos.y += (dy / len) * 0.08 * dt;
    });

    // move bullets
    stateRef.current.bullets.forEach(b => {
      b.pos.x += b.vel.x * dt;
      b.pos.y += b.vel.y * dt;
    });

    // collisions
    const bullets = stateRef.current.bullets;
    const enemies = stateRef.current.enemies;
    bullets.forEach((b, bi) => {
      if (b.from === "player") {
        enemies.forEach((e, ei) => {
          if (Math.hypot(b.pos.x - e.pos.x, b.pos.y - e.pos.y) < 16) {
            e.hp -= 10;
            bullets.splice(bi, 1);
            if (e.hp <= 0) {
              enemies.splice(ei, 1);
              setStats(prev => ({ ...prev, score: prev.score + 10 }));
            }
          }
        });
      }
    });

    // player hit
    enemies.forEach((e, ei) => {
      if (Math.hypot(e.pos.x - player.x, e.pos.y - player.y) < 20) {
        const dmg = 8;
        const armorBlock = Math.min(stats.armor, dmg);
        const hpLoss = dmg - armorBlock;
        setStats(prev => ({
          ...prev,
          armor: Math.max(0, prev.armor - armorBlock),
          hp: Math.max(0, prev.hp - hpLoss),
        }));
        enemies.splice(ei, 1);
      }
    });

    // cleanup bullets offscreen
    stateRef.current.bullets = stateRef.current.bullets.filter(b =>
      b.pos.x > -40 && b.pos.x < canvas.width + 40 && b.pos.y > -40 && b.pos.y < canvas.height + 40
    );

    if (stats.hp <= 0) {
      setStats(prev => ({ ...prev, hp: 100, armor: 25, ammo: 120, score: 0, wave: prev.wave + 1 }));
      stateRef.current.enemies = [];
      stateRef.current.bullets = [];
    }
  };

  const render = (ctx: CanvasRenderingContext2D) => {
    const canvas = ctx.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // background
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // texture stripes
    for (let i = 0; i < canvas.width; i += 24) {
      ctx.fillStyle = i % 48 === 0 ? "rgba(80,0,0,0.25)" : "rgba(30,30,30,0.3)";
      ctx.fillRect(i, 0, 12, canvas.height);
    }
    // player
    ctx.fillStyle = "#d90429";
    ctx.beginPath();
    ctx.arc(stateRef.current.player.x, stateRef.current.player.y, 12, 0, Math.PI * 2);
    ctx.fill();
    // enemies
    ctx.fillStyle = "#ff8800";
    stateRef.current.enemies.forEach(e => {
      ctx.beginPath();
      ctx.arc(e.pos.x, e.pos.y, 10, 0, Math.PI * 2);
      ctx.fill();
    });
    // bullets
    ctx.fillStyle = "#f1fa8c";
    stateRef.current.bullets.forEach(b => {
      ctx.fillRect(b.pos.x - 2, b.pos.y - 2, 6, 4);
    });

    // HUD
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, canvas.height - 68, canvas.width, 68);
    ctx.fillStyle = "#ff5555";
    ctx.font = "14px 'Space Grotesk', monospace";
    ctx.fillText(`HEALTH: ${stats.hp}`, 16, canvas.height - 44);
    ctx.fillStyle = "#50fa7b";
    ctx.fillText(`ARMOR: ${stats.armor}`, 16, canvas.height - 24);
    ctx.fillStyle = "#f1fa8c";
    ctx.fillText(`AMMO: ${stats.ammo}`, canvas.width - 140, canvas.height - 44);
    ctx.fillStyle = "#8be9fd";
    ctx.fillText(`SCORE: ${stats.score}`, canvas.width - 140, canvas.height - 24);
  };

  return (
    <div className="doom-overlay" role="dialog" aria-label="DOOM overlay">
      <canvas ref={canvasRef} width={960} height={540} />
      <div className="doom-hud">
        <div className="doom-title">DOOM / DEMO</div>
        <div className="doom-help">WASD para mover · Espaço/Enter para atirar · ESC para sair</div>
        <button className="doom-quit" onClick={onClose}>QUIT</button>
      </div>
    </div>
  );
}
