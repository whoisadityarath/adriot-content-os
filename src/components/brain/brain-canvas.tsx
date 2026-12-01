'use client';

import { useEffect, useRef, type MouseEvent } from 'react';
import { BRAIN_EDGES, BRAIN_NODES, nodeById, type BrainMessage, type NodeId } from '@/lib/brain/graph';

export type NodeStatus = 'running' | 'idle' | 'failed' | 'paused';

interface Props {
  messages: BrainMessage[];
  status: Partial<Record<NodeId, NodeStatus>>;
  /** 0–100, drawn inside the Brand Brain core. */
  score: number;
  selected?: NodeId;
  onSelect: (id: NodeId) => void;
  animate: boolean;
}

const PULSE_MS = 1400;

/** Seeded points shaped like a brain: two hemispheres and a small cerebellum. */
function buildCloud(n: number) {
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const blobs = [
    { cx: 0.41, cy: 0.44, rx: 0.2, ry: 0.25 },
    { cx: 0.59, cy: 0.44, rx: 0.2, ry: 0.25 },
    { cx: 0.6, cy: 0.66, rx: 0.1, ry: 0.07 },
  ];
  return Array.from({ length: n }, (_, i) => {
    const b = blobs[i % 9 === 0 ? 2 : i % 2];
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    return { x: b.cx + Math.cos(a) * b.rx * d, y: b.cy + Math.sin(a) * b.ry * d, phase: r() * Math.PI * 2, size: 0.6 + r() * 1.1 };
  });
}

/** Theme colours from tokens.css, resolved so canvas can use them. */
function readColors() {
  const css = getComputedStyle(document.documentElement);
  const c = (name: string, a = 1) => `hsl(${css.getPropertyValue(`--${name}`).trim()} / ${a})`;
  return {
    fg: (a = 1) => c('foreground', a),
    accent: (a = 1) => c('accent', a),
    danger: (a = 1) => c('danger', a),
    card: c('card'),
    mono: css.getPropertyValue('--font-mono').trim() || 'monospace',
  };
}

export function BrainCanvas({ messages, status, score, selected, onSelect, animate }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Latest props for the animation loop, without restarting it on every message.
  const live = useRef({ messages, status, score, selected });
  useEffect(() => {
    live.current = { messages, status, score, selected };
  });

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const cloud = buildCloud(900);
    let colors = readColors();
    let w = 0;
    let h = 0;
    let frame = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    // Re-read colours when the theme changes.
    const mo = new MutationObserver(() => (colors = readColors()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const P = (x: number, y: number) => {
      const size = Math.min(w, h);
      return [(w - size) / 2 + x * size, (h - size) / 2 + y * size] as const;
    };

    const draw = (t: number) => {
      const { messages: msgs, status: st, score: sc, selected: sel } = live.current;
      const now = Date.now();
      ctx.clearRect(0, 0, w, h);

      // Point cloud
      for (const p of cloud) {
        const dx = animate ? Math.sin(t / 1600 + p.phase) * 0.003 : 0;
        const dy = animate ? Math.cos(t / 2100 + p.phase) * 0.003 : 0;
        const [x, y] = P(p.x + dx, p.y + dy);
        ctx.fillStyle = colors.fg(0.2 + 0.2 * Math.sin(t / 900 + p.phase * 3) ** 2);
        ctx.fillRect(x, y, p.size, p.size);
      }

      // Connections
      const active = msgs.filter((m) => now - m.at < PULSE_MS);
      for (const e of BRAIN_EDGES) {
        const a = nodeById(e.from);
        const b = nodeById(e.to);
        const hot = active.some((m) => (m.from === e.from && m.to === e.to) || (m.from === e.to && m.to === e.from));
        const touchesSel = sel && (e.from === sel || e.to === sel);
        ctx.strokeStyle = hot ? colors.accent(0.55) : colors.fg(touchesSel ? 0.35 : 0.09);
        ctx.lineWidth = hot ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(...P(a.x, a.y));
        ctx.lineTo(...P(b.x, b.y));
        ctx.stroke();
      }

      // Pulses: one orange spark per hand-off, with a short trail
      for (const m of active) {
        const k = (now - m.at) / PULSE_MS;
        const a = nodeById(m.from);
        const b = nodeById(m.to);
        for (let i = 0; i < 5; i++) {
          const q = Math.max(0, k - i * 0.035);
          const [x, y] = P(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q);
          ctx.fillStyle = colors.accent(1 - i * 0.2);
          ctx.beginPath();
          ctx.arc(x, y, 3.2 - i * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Nodes
      ctx.textAlign = 'center';
      for (const n of BRAIN_NODES) {
        const [x, y] = P(n.x, n.y);
        const s = st[n.id];
        const isSel = sel === n.id;
        if (n.id === 'core') {
          ctx.fillStyle = colors.card;
          ctx.strokeStyle = colors.fg(0.6);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(x, y, 30, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([3, 6]);
          ctx.lineDashOffset = animate ? -t / 60 : 0;
          ctx.strokeStyle = colors.fg(0.35);
          ctx.beginPath();
          ctx.arc(x, y, 38, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          // Progress arc = how complete the brand identity is
          ctx.strokeStyle = colors.accent();
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(x, y, 30, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * sc) / 100);
          ctx.stroke();
          ctx.fillStyle = colors.fg();
          ctx.font = `500 15px ${colors.mono}`;
          ctx.fillText(`${sc}%`, x, y + 5);
          ctx.font = `500 11px ${colors.mono}`;
          ctx.fillText('BRAND BRAIN', x, y + 56);
          continue;
        }
        const r = n.id === 'you' ? 8 : 9;
        if (s === 'running') {
          const pulse = animate ? (Math.sin(t / 300) + 1) / 2 : 0.5;
          ctx.strokeStyle = colors.accent(0.25 + 0.45 * pulse);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, r + 6 + pulse * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = n.id === 'you' ? colors.fg() : colors.card;
        ctx.strokeStyle = s === 'failed' ? colors.danger() : colors.fg(s === 'paused' ? 0.35 : 0.85);
        ctx.lineWidth = isSel ? 2.5 : 1.4;
        if (s === 'paused') ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = colors.fg(s === 'paused' ? 0.5 : 0.95);
        ctx.font = `500 11px ${colors.mono}`;
        ctx.fillText(n.label.toUpperCase(), x, y + r + 16);
      }

      if (animate) frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mo.disconnect();
    };
  }, [animate]);

  const onClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.min(rect.width, rect.height);
    const ox = (rect.width - size) / 2;
    const oy = (rect.height - size) / 2;
    let best: { id: NodeId; d: number } | undefined;
    for (const n of BRAIN_NODES) {
      const d = Math.hypot(e.clientX - rect.left - (ox + n.x * size), e.clientY - rect.top - (oy + n.y * size));
      if (d < 40 && (!best || d < best.d)) best = { id: n.id, d };
    }
    if (best) onSelect(best.id);
  };

  // The canvas is decorative for screen readers; the agent list next to it has the same information.
  return <canvas ref={canvasRef} onClick={onClick} className="size-full cursor-pointer" aria-hidden />;
}
