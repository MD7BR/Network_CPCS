import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

// ============================================================================
// 1. AURORA BACKGROUND (React Bits - Animated Luminous Canvas)
// ============================================================================
export const Aurora: React.FC<{
  colorStops?: [string, string, string];
  className?: string;
}> = ({ colorStops = ["#38BDF8", "#A855F7", "#10B981"], className = "" }) => {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div
        className="absolute -top-32 -left-32 h-96 w-96 rounded-full opacity-30 blur-[110px] animate-pulse"
        style={{ background: colorStops[0], animationDuration: "5s" }}
      />
      <div
        className="absolute top-1/4 right-0 h-96 w-[28rem] rounded-full opacity-25 blur-[130px] animate-pulse"
        style={{ background: colorStops[1], animationDuration: "7s" }}
      />
      <div
        className="absolute -bottom-24 left-1/3 h-80 w-96 rounded-full opacity-25 blur-[120px] animate-pulse"
        style={{ background: colorStops[2], animationDuration: "6s" }}
      />
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgba(56, 189, 248, 0.25) 1px, transparent 1px), radial-gradient(rgba(168, 85, 247, 0.15) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          backgroundPosition: "0 0, 16px 16px",
        }}
      />
    </div>
  );
};

// ============================================================================
// 2. CLICK SPARK (React Bits - Particle Burst on Click)
// ============================================================================
export const ClickSpark: React.FC<{
  sparkColor?: string;
  sparkCount?: number;
  children: React.ReactNode;
}> = ({ sparkColor = "#38BDF8", sparkCount = 10, children }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<
    Array<{ x: number; y: number; angle: number; startTime: number }>
  >([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparksRef.current = sparksRef.current.filter((sp) => {
        const elapsed = now - sp.startTime;
        if (elapsed > 450) return false;
        const progress = elapsed / 450;
        const dist = progress * 42;
        const len = (1 - progress) * 12;
        const x1 = sp.x + Math.cos(sp.angle) * dist;
        const y1 = sp.y + Math.sin(sp.angle) * dist;
        const x2 = sp.x + Math.cos(sp.angle) * (dist + len);
        const y2 = sp.y + Math.sin(sp.angle) * (dist + len);

        ctx.strokeStyle = sparkColor;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 1 - progress;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });
      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [sparkColor]);

  const handleClick = (e: React.MouseEvent) => {
    const now = performance.now();
    for (let i = 0; i < sparkCount; i++) {
      sparksRef.current.push({
        x: e.clientX,
        y: e.clientY,
        angle: (2 * Math.PI * i) / sparkCount + (Math.random() * 0.3 - 0.15),
        startTime: now,
      });
    }
  };

  return (
    <div onClick={handleClick} className="relative min-h-screen w-full">
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[9999]"
      />
      {children}
    </div>
  );
};

// ============================================================================
// 3. SPOTLIGHT CARD (React Bits - Cursor-Tracking Radial Glow)
// ============================================================================
export const SpotlightCard: React.FC<{
  children: React.ReactNode;
  spotlightColor?: string;
  className?: string;
  onClick?: () => void;
}> = ({
  children,
  spotlightColor = "rgba(56, 189, 248, 0.22)",
  className = "",
  onClick,
}) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={divRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/75 backdrop-blur-xl transition-all duration-300 ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(450px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 60%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

// ============================================================================
// 4. TILTED CARD (React Bits - 3D Perspective Tilt + Specular Glare)
// ============================================================================
export const TiltedCard: React.FC<{
  children: React.ReactNode;
  maxTilt?: number;
  className?: string;
  onClick?: () => void;
}> = ({ children, maxTilt = 9, className = "", onClick }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * maxTilt * 2;
    const rx = (0.5 - y) * maxTilt * 2;
    setTilt({ rx, ry, gx: x * 100, gy: y * 100, hover: true });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });
  };

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative transition-transform duration-200 ease-out ${className}`}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(${
          tilt.hover ? 1.018 : 1
        }, ${tilt.hover ? 1.018 : 1}, 1)`,
        transformStyle: "preserve-3d",
      }}
    >
      {children}
      {tilt.hover && (
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-20 transition-opacity"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.65), transparent 60%)`,
          }}
        />
      )}
    </div>
  );
};

// ============================================================================
// 5. SPLIT TEXT (React Bits - Staggered Spring Reveal)
// ============================================================================
export const SplitText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = "" }) => {
  const words = text.split(" ");
  return (
    <span className={`inline-flex flex-wrap gap-x-[0.3em] ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={idx}
          initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.4,
            delay: idx * 0.045,
            type: "spring",
            stiffness: 220,
            damping: 18,
          }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

// ============================================================================
// 6. DECRYPTED TEXT (React Bits - Cyberpunk Matrix Scrambler)
// ============================================================================
export const DecryptedText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = "" }) => {
  const [display, setDisplay] = useState(text);
  const chars = "01ABCDEF#$%&*+<>?@";

  const scramble = () => {
    let iter = 0;
    const interval = setInterval(() => {
      setDisplay(
        text
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i < iter) return text[i];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );
      iter += 1 / 2;
      if (iter >= text.length) {
        clearInterval(interval);
        setDisplay(text);
      }
    }, 24);
  };

  useEffect(() => {
    scramble();
  }, [text]);

  return (
    <span
      onMouseEnter={scramble}
      className={`cursor-pointer font-mono ${className}`}
      title="Hover to decrypt packet stream"
    >
      {display}
    </span>
  );
};

// ============================================================================
// 7. COUNT UP (React Bits - Smooth Animated Telemetry Counter)
// ============================================================================
export const CountUp: React.FC<{
  to: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
}> = ({
  to,
  duration = 700,
  suffix = "",
  prefix = "",
  decimals = 0,
  className = "",
}) => {
  const [val, setVal] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const startVal = prevRef.current;
    const diff = to - startVal;
    const startTime = performance.now();
    let frameId: number;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = startVal + diff * eased;
      setVal(current);
      if (p < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [to, duration]);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
};

// ============================================================================
// 8. STAR BORDER & GRADIENT TEXT (React Bits - Glowing Energy Beam)
// ============================================================================
export const StarBorder: React.FC<{
  children: React.ReactNode;
  color?: string;
  className?: string;
  onClick?: () => void;
}> = ({ children, color = "#38BDF8", className = "", onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`relative inline-flex overflow-hidden rounded-xl p-[1.5px] ${className}`}
      style={{
        background: `linear-gradient(135deg, ${color}, rgba(168,85,247,0.8), ${color})`,
      }}
    >
      <div className="relative z-10 flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950/90 px-4 py-2 backdrop-blur-md">
        {children}
      </div>
    </div>
  );
};

export const GradientText: React.FC<{
  children: React.ReactNode;
  from?: string;
  via?: string;
  to?: string;
  className?: string;
}> = ({
  children,
  from = "#38BDF8",
  via = "#A855F7",
  to = "#10B981",
  className = "",
}) => {
  return (
    <span
      className={`bg-clip-text text-transparent font-extrabold ${className}`}
      style={{
        backgroundImage: `linear-gradient(90deg, ${from}, ${via}, ${to})`,
      }}
    >
      {children}
    </span>
  );
};

// ============================================================================
// 9. MAGNET (React Bits - Magnetic Cursor Pull)
// ============================================================================
export const Magnet: React.FC<{
  children: React.ReactNode;
  strength?: number;
  className?: string;
}> = ({ children, strength = 0.25, className = "" }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({
      x: (e.clientX - cx) * strength,
      y: (e.clientY - cy) * strength,
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      className={`inline-block transition-transform duration-150 ease-out ${className}`}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
    >
      {children}
    </div>
  );
};
