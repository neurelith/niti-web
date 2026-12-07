import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "./cn";

export type SpecularButtonSize = "sm" | "md" | "lg";
export type SpecularButtonTone = "obsidian" | "viridian" | "brass";

export interface SpecularButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> {
  children?: ReactNode;
  size?: SpecularButtonSize;
  tone?: SpecularButtonTone;
  radius?: number;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  followMouse?: boolean;
  autoAnimate?: boolean;
  type?: "button" | "submit" | "reset";
}

const SIZE_CLASSES: Record<SpecularButtonSize, string> = {
  sm: "h-[34px] px-4 text-[13px] gap-1.5",
  md: "h-10 px-5 text-[13.5px] gap-2",
  lg: "h-11 px-6 text-[14px] gap-2",
};

const TONE_CLASSES: Record<SpecularButtonTone, string> = {
  obsidian:
    "bg-[var(--niti-btn-primary-bg)] text-[var(--niti-btn-primary-text)] border-[var(--niti-btn-primary-border)] shadow-[var(--niti-btn-primary-shadow)]",
  viridian:
    "bg-[var(--accent-viridian)] text-[#09120e] border-[var(--accent-viridian-border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]",
  brass:
    "bg-[var(--accent-brass)] text-[#111318] border-[var(--accent-brass-border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]",
};

const PAD = 18;
const TAU = Math.PI * 2;

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uRadius;
uniform float uPx;
uniform float uSpot;
uniform vec2 uEntry;
uniform vec3 uLineColor;
uniform vec3 uBaseColor;
uniform float uIntensity;
uniform vec2 uWindow;
uniform float uThickness;
uniform float uGlow;
out vec4 outColor;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float loopPosition(vec2 p, vec2 b, float r) {
  vec2 inner = b - r;
  float arc = 1.5707963 * r;
  float quarter = inner.x + inner.y + arc;
  vec2 a = abs(p);
  vec2 q = a - inner;
  float s = q.x > 0.0 && q.y > 0.0
    ? inner.y + atan(q.y, qx_safe(q.x)) * r
    : (q.x > q.y ? min(a.y, inner.y) : inner.y + arc + inner.x - min(a.x, inner.x));
  if (p.x < 0.0) s = p.y >= 0.0 ? 2.0 * quarter - s : 2.0 * quarter + s;
  else if (p.y < 0.0) s = 4.0 * quarter - s;
  return s / max(4.0 * quarter, 0.0001);
}

float qx_safe(float v) { return max(v, 0.0001); }

float lobe(float position, float center) {
  float gap = abs(fract(position - center + 0.5) - 0.5);
  return 1.0 - smoothstep(uWindow.x, uWindow.x + uWindow.y, gap);
}

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = roundedBox(p, uHalf, uRadius);
  float position = loopPosition(p, uHalf, uRadius);
  float key = lobe(position, uSpot);
  float back = lobe(position, uSpot + 0.5);
  float streak = key + back * 0.45;
  float width = max(uThickness * uPx * mix(1.0, max(key, back), 0.6), 0.4);
  float band = smoothstep(-width - 0.6, -width + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
  float hair = smoothstep(-uPx - 0.6, -uPx + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
  float inside = 1.0 - smoothstep(-0.6, 0.6, d);
  vec2 pool = (p - uEntry) / max(uHalf.y * vec2(1.6, 1.1), vec2(1.0));
  float glow = streak * 0.22 * exp(-abs(d + width * 0.5) / (5.0 * uPx)) + inside * 0.08 * exp(-dot(pool, pool));
  float light = clamp((band * streak + glow * uGlow) * uIntensity, 0.0, 1.0);
  vec4 base = vec4(uBaseColor, 1.0) * hair * 0.55;
  outColor = vec4(uLineColor, 1.0) * light + base * (1.0 - light);
}`;

const UNIFORMS = [
  "uCenter",
  "uHalf",
  "uRadius",
  "uPx",
  "uSpot",
  "uEntry",
  "uLineColor",
  "uBaseColor",
  "uIntensity",
  "uWindow",
  "uThickness",
  "uGlow",
] as const;

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const wrap = (v: number) => v - Math.floor(v);

function loopPosition(
  x: number,
  y: number,
  halfX: number,
  halfY: number,
  r: number,
): number {
  const innerX = halfX - r;
  const innerY = halfY - r;
  const arc = (Math.PI / 2) * r;
  const quarter = innerX + innerY + arc;
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  const qx = ax - innerX;
  const qy = ay - innerY;
  let s: number;
  if (qx > 0 && qy > 0) s = innerY + Math.atan2(qy, qx) * r;
  else if (qx > qy) s = Math.min(ay, innerY);
  else s = innerY + arc + innerX - Math.min(ax, innerX);
  if (x < 0) s = y >= 0 ? 2 * quarter - s : 2 * quarter + s;
  else if (y < 0) s = 4 * quarter - s;
  return wrap(s / Math.max(4 * quarter, 0.0001));
}

function rimPoint(
  position: number,
  halfX: number,
  halfY: number,
  r: number,
): [number, number] {
  const innerX = halfX - r;
  const innerY = halfY - r;
  const arc = (Math.PI / 2) * r;
  const quarter = innerX + innerY + arc;
  let s = wrap(position) * 4 * quarter;
  let signX = 1;
  let signY = 1;
  if (s > 3 * quarter) {
    s = 4 * quarter - s;
    signY = -1;
  } else if (s > 2 * quarter) {
    s -= 2 * quarter;
    signX = -1;
    signY = -1;
  } else if (s > quarter) {
    s = 2 * quarter - s;
    signX = -1;
  }
  let x = innerX - (s - innerY - arc);
  let y = halfY;
  if (s <= innerY) {
    x = halfX;
    y = s;
  } else if (s <= innerY + arc) {
    const angle = (s - innerY) / Math.max(r, 0.0001);
    x = innerX + Math.cos(angle) * r;
    y = innerY + Math.sin(angle) * r;
  }
  return [x * signX, y * signY];
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function linkProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

const FRAGMENT_FIXED = FRAGMENT.replace(
  "float loopPosition(vec2 p, vec2 b, float r) {",
  "float qx_safe(float v) { return max(v, 0.0001); }\nfloat loopPosition(vec2 p, vec2 b, float r) {",
).replace("\nfloat qx_safe(float v) { return max(v, 0.0001); }\n", "\n");

function linkProgramFixed(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_FIXED);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

void linkProgram;

/**
 * SpecularButton grounded in DavidHDev/react-bits WebGL2 SDF rim shader,
 * tuned for Niti's Obsidian & Warm Stone archival surface tokens with graceful CSS fallback.
 */
export function SpecularButton({
  children = "Try Niti Free",
  size = "md",
  tone = "obsidian",
  radius = 999,
  leftIcon,
  rightIcon,
  followMouse = true,
  autoAnimate = false,
  disabled = false,
  onClick,
  className,
  type = "button",
  style,
  ...rest
}: SpecularButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);

  const settingsRef = useRef({
    radius,
    tone,
    followMouse,
    autoAnimate,
    disabled,
  });
  settingsRef.current = { radius, tone, followMouse, autoAnimate, disabled };

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (
      typeof navigator !== "undefined" &&
      /\bjsdom\b/i.test(navigator.userAgent)
    ) {
      return undefined;
    }

    const button = buttonRef.current;
    const canvas = canvasRef.current;
    if (!button || !canvas) return undefined;

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
      });
    } catch {
      gl = null;
    }
    if (!gl) return undefined;

    const program = linkProgramFixed(gl);
    if (!program) return undefined;

    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    for (const name of UNIFORMS) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }

    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const reduce =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const view = { width: 1, height: 1, ratio: 1 };
    const pointer = { x: 0, y: 0, known: false };
    const state = { spot: 0.12, level: 0.24, press: 0, ready: false };
    let raf = 0;
    let last = 0;
    let visible = true;

    const getToneColors = () => {
      const activeTone = settingsRef.current.tone;
      if (activeTone === "viridian") {
        return { line: [0.95, 1.0, 0.98], base: [0.2, 0.78, 0.61] };
      }
      if (activeTone === "brass") {
        return { line: [1.0, 0.96, 0.88], base: [0.83, 0.61, 0.29] };
      }
      return { line: [0.83, 0.61, 0.29], base: [0.2, 0.78, 0.61] };
    };

    const resize = () => {
      const rect = button.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round((rect.width + PAD * 2) * dpr);
      const height = Math.round((rect.height + PAD * 2) * dpr);
      view.width = rect.width;
      view.height = rect.height;
      view.ratio = dpr;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      state.ready = true;
    };

    const draw = (dt: number) => {
      if (!state.ready || !gl) return;
      const s = settingsRef.current;
      const rect = button.getBoundingClientRect();
      const px = view.ratio;
      const halfX = view.width * 0.5 * px;
      const halfY = view.height * 0.5 * px;
      const r = clamp(s.radius * px, 0, Math.min(halfX, halfY));

      let targetLevel = s.disabled ? 0.1 : 0.28;
      let targetSpot = state.spot;

      if (!s.disabled && s.followMouse && pointer.known) {
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = (pointer.x - cx) * px;
        const dy = (pointer.y - cy) * px;
        const dist = Math.hypot(
          Math.max(0, Math.abs(pointer.x - cx) - rect.width * 0.5),
          Math.max(0, Math.abs(pointer.y - cy) - rect.height * 0.5),
        );
        const proximity = clamp(1 - dist / 220, 0, 1);
        targetLevel = 0.25 + proximity * 0.75;
        if (proximity > 0) {
          targetSpot = loopPosition(dx, -dy, halfX, halfY, r);
        }
      } else if (!s.disabled && s.autoAnimate && !reduce) {
        targetSpot = wrap(state.spot + dt * 0.22);
      }

      const blend = 1 - Math.exp(-dt * 12);
      let delta = targetSpot - state.spot;
      if (delta > 0.5) delta -= 1;
      if (delta < -0.5) delta += 1;
      state.spot = wrap(state.spot + delta * blend);
      state.level += (targetLevel - state.level) * blend;
      state.press += (0 - state.press) * (1 - Math.exp(-dt * 14));

      const [rx, ry] = rimPoint(state.spot, halfX, halfY, r);
      const colors = getToneColors();

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform2f(uniforms.uCenter ?? null, canvas.width * 0.5, canvas.height * 0.5);
      gl.uniform2f(uniforms.uHalf ?? null, halfX, halfY);
      gl.uniform1f(uniforms.uRadius ?? null, r);
      gl.uniform1f(uniforms.uPx ?? null, px);
      gl.uniform1f(uniforms.uSpot ?? null, state.spot);
      gl.uniform2f(uniforms.uEntry ?? null, rx, ry);
      gl.uniform3f(
        uniforms.uLineColor ?? null,
        colors.line[0] ?? 1,
        colors.line[1] ?? 1,
        colors.line[2] ?? 1,
      );
      gl.uniform3f(
        uniforms.uBaseColor ?? null,
        colors.base[0] ?? 0.5,
        colors.base[1] ?? 0.5,
        colors.base[2] ?? 0.5,
      );
      gl.uniform1f(uniforms.uIntensity ?? null, state.level + state.press * 0.35);
      gl.uniform2f(uniforms.uWindow ?? null, 0.08, 0.26);
      gl.uniform1f(uniforms.uThickness ?? null, 1.35);
      gl.uniform1f(uniforms.uGlow ?? null, 0.9);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);

      const settled =
        Math.abs(delta) < 0.002 &&
        Math.abs(targetLevel - state.level) < 0.004 &&
        state.press < 0.005 &&
        !s.autoAnimate;

      if (!settled && visible && !reduce) {
        raf = requestAnimationFrame(step);
      } else {
        raf = 0;
        last = 0;
      }
    };

    const step = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      draw(dt);
    };

    const wake = () => {
      if (!visible || raf) return;
      raf = requestAnimationFrame(step);
    };
    wakeRef.current = wake;

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.known = true;
      const rect = button.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dist = Math.hypot(
        Math.max(0, Math.abs(e.clientX - cx) - rect.width * 0.5),
        Math.max(0, Math.abs(e.clientY - cy) - rect.height * 0.5),
      );
      if (dist <= 240 || state.level > 0.26 || state.press > 0.01) {
        wake();
      }
    };
    const onPointerDown = () => {
      state.press = 1;
      wake();
    };
    const onPointerLeave = () => {
      pointer.known = false;
      wake();
    };

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            draw(0.016);
          })
        : null;
    ro?.observe(button);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = Boolean(entry?.isIntersecting);
            if (visible) draw(0.016);
          })
        : null;
    io?.observe(button);

    resize();
    draw(0.016);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    button.addEventListener("pointerdown", onPointerDown, { passive: true });
    button.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      button.removeEventListener("pointerdown", onPointerDown);
      button.removeEventListener("pointerleave", onPointerLeave);
      gl?.deleteBuffer(buffer);
      gl?.deleteVertexArray(vao);
      gl?.deleteProgram(program);
      wakeRef.current = null;
    };
  }, []);

  const borderRadius = radius >= 999 ? "9999px" : `${radius}px`;

  return (
    <button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      onClick={(e) => {
        wakeRef.current?.();
        onClick?.(e);
      }}
      style={{
        borderRadius,
        ...style,
      }}
      className={cn(
        "group/specular relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center border font-medium whitespace-nowrap select-none",
        "transition-[transform,filter,box-shadow] duration-150 ease-out active:scale-[0.98] hover:brightness-[0.97]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--niti-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--niti-canvas)]",
        "disabled:pointer-events-none disabled:opacity-50",
        SIZE_CLASSES[size],
        TONE_CLASSES[tone],
        className,
      )}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          inset: `-${PAD}px`,
          width: `calc(100% + ${PAD * 2}px)`,
          height: `calc(100% + ${PAD * 2}px)`,
        }}
        className="pointer-events-none absolute z-[1]"
      />
      <span className="relative z-[2] inline-flex items-center gap-2">
        {leftIcon}
        <span>{children}</span>
        {rightIcon}
      </span>
    </button>
  );
}

// Keep unused reference clean for TS strictness
void TAU;
