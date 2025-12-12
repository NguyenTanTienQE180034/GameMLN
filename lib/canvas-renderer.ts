"use client";

import type { CanvasRenderingContext2D } from "canvas";
import type { Tower, Enemy, Projectile, Particle } from "@/lib/types";
import { TOWER_INFO, ENEMY_INFO, CELL_SIZE } from "@/lib/constants";
import { getElementSymbol, getEnemyFace } from "@/lib/game-helpers";

export function drawTower(
    ctx: CanvasRenderingContext2D,
    tower: Tower,
    time: number
) {
    const info = TOWER_INFO[tower.type];
    const x = tower.x;
    const y = tower.y;

    // Glow effect
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, 35);
    gradient.addColorStop(0, `${info.color}40`);
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, 35, 0, Math.PI * 2);
    ctx.fill();

    // Base platform
    ctx.fillStyle = "#4B5563";
    ctx.beginPath();
    ctx.ellipse(x, y + 15, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tower body - hexagonal shape
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tower.angle);

    // Main body
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI * 2) / 6 - Math.PI / 2;
        const px = Math.cos(angle) * 20;
        const py = Math.sin(angle) * 20;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const bodyGradient = ctx.createLinearGradient(-20, -20, 20, 20);
    bodyGradient.addColorStop(0, info.secondaryColor);
    bodyGradient.addColorStop(1, info.color);
    ctx.fillStyle = bodyGradient;
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner circle
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fillStyle = info.color;
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Element symbol
    ctx.fillStyle = "#fff";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(getElementSymbol(info.element), 0, 0);

    ctx.restore();

    // Animated range indicator
    const pulseSize = 2 + Math.sin(time / 300) * 1;
    ctx.beginPath();
    ctx.arc(x, y, tower.range, 0, Math.PI * 2);
    ctx.strokeStyle = `${info.color}20`;
    ctx.lineWidth = pulseSize;
    ctx.setLineDash([5, 10]);
    ctx.stroke();
    ctx.setLineDash([]);
}

export function drawEnemy(
    ctx: CanvasRenderingContext2D,
    enemy: Enemy,
    time: number
) {
    const info = ENEMY_INFO[enemy.type];
    const x = enemy.x;
    const y = enemy.y;
    const wobble = Math.sin(time / 100 + enemy.id) * 2;

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(x, y + 20, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body shape based on enemy type
    ctx.save();
    ctx.translate(x, y + wobble);

    // Main body - rounded rectangle style
    const bodyGradient = ctx.createRadialGradient(-5, -5, 0, 0, 0, 25);
    bodyGradient.addColorStop(0, info.secondaryColor);
    bodyGradient.addColorStop(1, info.color);

    ctx.beginPath();
    ctx.roundRect(-18, -18, 36, 36, 8);
    ctx.fillStyle = bodyGradient;
    ctx.fill();
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Face/icon based on type
    ctx.fillStyle = "#fff";
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(getEnemyFace(enemy.type), 0, 0);

    ctx.restore();

    // HP bar
    const hpPercent = enemy.hp / enemy.maxHp;
    const barWidth = 36;
    const barHeight = 5;

    // Bar background
    ctx.fillStyle = "#1F2937";
    ctx.roundRect(
        x - barWidth / 2 - 1,
        y - 30 - 1,
        barWidth + 2,
        barHeight + 2,
        2
    );
    ctx.fill();

    // HP fill
    ctx.fillStyle = "#EF4444";
    ctx.fillRect(x - barWidth / 2, y - 30, barWidth, barHeight);

    const hpGradient = ctx.createLinearGradient(
        x - barWidth / 2,
        0,
        x - barWidth / 2 + barWidth * hpPercent,
        0
    );
    hpGradient.addColorStop(0, "#22C55E");
    hpGradient.addColorStop(1, "#16A34A");
    ctx.fillStyle = hpGradient;
    ctx.fillRect(x - barWidth / 2, y - 30, barWidth * hpPercent, barHeight);

    // Element indicator
    ctx.fillStyle = info.color;
    ctx.beginPath();
    ctx.arc(x + 20, y - 25, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    ctx.stroke();
}

export function drawProjectile(
    ctx: CanvasRenderingContext2D,
    proj: Projectile
) {
    const info = TOWER_INFO[proj.type];

    // Trail effect
    if (proj.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(proj.trail[0].x, proj.trail[0].y);
        for (let i = 1; i < proj.trail.length; i++) {
            ctx.lineTo(proj.trail[i].x, proj.trail[i].y);
        }
        ctx.strokeStyle = `${info.color}60`;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.stroke();
    }

    // Main projectile
    const gradient = ctx.createRadialGradient(
        proj.x,
        proj.y,
        0,
        proj.x,
        proj.y,
        10
    );
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(0.3, info.secondaryColor);
    gradient.addColorStop(1, info.color);

    ctx.beginPath();
    ctx.arc(proj.x, proj.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Glow
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, 12, 0, Math.PI * 2);
    ctx.fillStyle = `${info.color}40`;
    ctx.fill();
}

export function drawParticle(
    ctx: CanvasRenderingContext2D,
    particle: Particle
) {
    const alpha = particle.life / particle.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
}

export function drawGameBackground(
    ctx: CanvasRenderingContext2D,
    canvasWidth: number,
    canvasHeight: number,
    gridCols: number,
    gridRows: number,
    cellSize: number
) {
    // Draw grass background with gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    bgGradient.addColorStop(0, "#86EFAC");
    bgGradient.addColorStop(1, "#22C55E");
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw grass pattern
    for (let row = 0; row < gridRows; row++) {
        for (let col = 0; col < gridCols; col++) {
            const isEven = (row + col) % 2 === 0;
            if (isEven) {
                ctx.fillStyle = "rgba(255,255,255,0.1)";
                ctx.fillRect(
                    col * cellSize,
                    row * cellSize,
                    cellSize,
                    cellSize
                );
            }
        }
    }

    // Draw house zone with gradient
    const houseGradient = ctx.createLinearGradient(0, 0, cellSize * 2, 0);
    houseGradient.addColorStop(0, "#FEF3C7");
    houseGradient.addColorStop(1, "#FDE68A");
    ctx.fillStyle = houseGradient;
    ctx.fillRect(0, 0, cellSize * 2, canvasHeight);

    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, cellSize * 2 - 4, canvasHeight - 4);

    // Draw house icon
    ctx.font = "56px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🏠", cellSize, canvasHeight / 2);

    // Draw "PROTECT" text
    ctx.save();
    ctx.translate(cellSize, canvasHeight / 2 + 50);
    ctx.fillStyle = "#92400E";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("BAO VE", 0, 0);
    ctx.restore();

    // Draw grid lines
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridCols; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvasHeight);
        ctx.stroke();
    }
    for (let i = 0; i <= gridRows; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvasWidth, i * cellSize);
        ctx.stroke();
    }
}

export function drawHighlightedCell(
    ctx: CanvasRenderingContext2D,
    col: number,
    row: number,
    cellSize: number
) {
    ctx.fillStyle = "rgba(59, 130, 246, 0.4)";
    ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
    ctx.strokeStyle = "#3B82F6";
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(
        col * cellSize + 2,
        row * cellSize + 2,
        cellSize - 4,
        cellSize - 4
    );
    ctx.setLineDash([]);
}
