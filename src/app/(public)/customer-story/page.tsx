import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Emma's First Lesson",
  description:
    "An animated walk-through of how a new rider books their first lesson at Sherrifs Mountain Stables.",
};

const SCENE_COUNT = 6;
const TOTAL = 24; // seconds

// Each scene gets a 4s window. Visible 100% in the middle, fading at the edges.
const sceneKeyframes = (i: number) => {
  const start = (i * 100) / SCENE_COUNT;
  const end = ((i + 1) * 100) / SCENE_COUNT;
  const fade = 1.5; // % of timeline
  return `
@keyframes scene-${i} {
  0%, ${Math.max(0, start - 0.01)}% { opacity: 0; transform: translateY(8px); }
  ${start + fade}% { opacity: 1; transform: translateY(0); }
  ${end - fade}% { opacity: 1; transform: translateY(0); }
  ${end}%, 100% { opacity: 0; transform: translateY(-8px); }
}`;
};

export default function CustomerStoryPage() {
  const sceneCss = Array.from({ length: SCENE_COUNT }, (_, i) => sceneKeyframes(i)).join("\n");

  return (
    <>
      <style>{`
        ${sceneCss}

        .stage {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          background: linear-gradient(135deg, #064e3b 0%, #0f766e 50%, #1c1917 100%);
          border-radius: 1rem;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.4);
        }
        .scene {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          opacity: 0;
          animation-duration: ${TOTAL}s;
          animation-iteration-count: infinite;
          animation-timing-function: ease-in-out;
          color: #f5f5f4;
          padding: 2rem;
          text-align: center;
        }
        .scene-0 { animation-name: scene-0; }
        .scene-1 { animation-name: scene-1; }
        .scene-2 { animation-name: scene-2; }
        .scene-3 { animation-name: scene-3; }
        .scene-4 { animation-name: scene-4; }
        .scene-5 { animation-name: scene-5; }

        /* Sub-animations */
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse-ring {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.15); opacity: 0; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes gallop {
          0% { transform: translateX(-130%); }
          100% { transform: translateX(130%); }
        }
        @keyframes legA {
          0%, 100% { transform: rotate(20deg); }
          50% { transform: rotate(-25deg); }
        }
        @keyframes legB {
          0%, 100% { transform: rotate(-25deg); }
          50% { transform: rotate(20deg); }
        }
        @keyframes slideCard {
          0% { transform: translateY(-60px); opacity: 0; }
          40% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes drop {
          0% { transform: translateY(-200px) rotate(-8deg); opacity: 0; }
          60% { transform: translateY(10px) rotate(2deg); opacity: 1; }
          80% { transform: translateY(-3px) rotate(-1deg); }
          100% { transform: translateY(0) rotate(0); opacity: 1; }
        }
        @keyframes checkPop {
          0%, 60% { transform: scale(0); opacity: 0; }
          75% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes dash {
          to { stroke-dashoffset: 0; }
        }
        @keyframes barFill {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        @keyframes dustPuff {
          0% { transform: scale(0.4) translateY(0); opacity: 0.8; }
          100% { transform: scale(1.4) translateY(-10px); opacity: 0; }
        }

        .float { animation: float 3s ease-in-out infinite; }
        .ring { transform-origin: center; animation: pulse-ring 2s ease-out infinite; }
        .spinner {
          width: 56px; height: 56px;
          border: 5px solid rgba(255,255,255,0.25);
          border-top-color: #34d399;
          border-radius: 9999px;
          animation: spin 1s linear infinite;
        }
        .phone {
          width: 240px;
          height: 440px;
          background: #0c0a09;
          border-radius: 36px;
          padding: 14px;
          box-shadow: 0 20px 40px rgb(0 0 0 / 0.5), inset 0 0 0 2px #292524;
        }
        .screen {
          width: 100%; height: 100%;
          background: #fafaf9;
          border-radius: 24px;
          overflow: hidden;
          color: #1c1917;
          display: flex;
          flex-direction: column;
        }
        .lesson-card {
          background: #fff;
          border: 1px solid #e7e5e4;
          border-radius: 12px;
          padding: 10px 12px;
          margin: 6px 12px;
          font-size: 11px;
          text-align: left;
          opacity: 0;
          animation: slideCard ${TOTAL}s ease-out infinite;
        }
        .lesson-card.selected { border-color: #10b981; background: #ecfdf5; }
        .stage-title { font-size: 1.05rem; letter-spacing: 0.04em; color: #a7f3d0; text-transform: uppercase; font-weight: 600; }
        .stage-headline { font-size: 2rem; font-weight: 700; margin-top: 0.5rem; }
        .scene-caption { margin-top: 1.5rem; color: #d6d3d1; max-width: 28rem; }

        .gallop-track {
          position: absolute;
          left: 0; right: 0; bottom: 18%;
          height: 0;
        }
        .horse-runner {
          width: 200px;
          animation: gallop 3.6s linear infinite;
        }
        .leg-a { transform-origin: top center; animation: legA 0.35s linear infinite; }
        .leg-b { transform-origin: top center; animation: legB 0.35s linear infinite; }

        .progress-bar {
          height: 6px; width: 200px;
          background: rgba(255,255,255,0.15);
          border-radius: 9999px;
          overflow: hidden;
        }
        .progress-bar > span {
          display: block; height: 100%; width: 100%;
          background: #34d399;
          transform-origin: left;
          animation: barFill ${TOTAL}s linear infinite;
        }
      `}</style>

      <section className="bg-stone-100 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-emerald-700 font-semibold tracking-widest text-xs uppercase">
              How it works
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mt-2">
              Emma&apos;s first lesson
            </h1>
            <p className="text-stone-600 mt-3 max-w-xl mx-auto">
              From &ldquo;I&apos;d love to ride&rdquo; to in the saddle in under two minutes.
              The whole booking journey, animated.
            </p>
          </div>

          <div className="stage">
            {/* Scene 0 — Title */}
            <div className="scene scene-0">
              <div className="float">
                <svg width="170" height="170" viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="46" fill="rgba(255,255,255,0.08)" />
                  <circle cx="50" cy="50" r="46" fill="none" stroke="#a7f3d0" strokeWidth="1" className="ring" />
                  {/* Simple horse silhouette */}
                  <path
                    d="M30 62 Q30 50 38 48 L42 40 Q44 36 48 36 L60 36 Q66 36 68 42 L72 50 Q76 50 78 54 L78 60 L72 60 L72 56 L66 56 L66 64 L62 64 L62 58 L48 58 L48 66 L44 66 L44 60 L36 60 L36 66 L32 66 Z"
                    fill="#f5f5f4"
                  />
                  <circle cx="63" cy="42" r="1.4" fill="#0c0a09" />
                </svg>
              </div>
              <p className="stage-title">Sherrifs Mountain Stables</p>
              <h2 className="stage-headline">Meet Emma</h2>
              <p className="scene-caption">
                She&apos;s never ridden before — and she&apos;s about to book her first lesson.
              </p>
            </div>

            {/* Scene 1 — Browses lessons on phone */}
            <div className="scene scene-1">
              <div className="phone">
                <div className="screen">
                  <div style={{ background: "#064e3b", color: "#fff", padding: "10px 14px", fontSize: 12, fontWeight: 600 }}>
                    Available lessons
                  </div>
                  <div style={{ flex: 1, paddingTop: 4 }}>
                    <div className="lesson-card" style={{ animationDelay: `${TOTAL * 0.18}s` }}>
                      <div style={{ fontWeight: 600 }}>Group · Beginners</div>
                      <div style={{ color: "#78716c" }}>Sat 10:00 · £35 · 4 spots</div>
                    </div>
                    <div className="lesson-card selected" style={{ animationDelay: `${TOTAL * 0.21}s` }}>
                      <div style={{ fontWeight: 600 }}>Group · Beginners</div>
                      <div style={{ color: "#065f46" }}>Sat 10:00 · £35 · selected</div>
                    </div>
                    <div className="lesson-card" style={{ animationDelay: `${TOTAL * 0.24}s` }}>
                      <div style={{ fontWeight: 600 }}>Private lesson</div>
                      <div style={{ color: "#78716c" }}>Sat 11:30 · £55</div>
                    </div>
                    <div className="lesson-card" style={{ animationDelay: `${TOTAL * 0.27}s` }}>
                      <div style={{ fontWeight: 600 }}>Hacking · all abilities</div>
                      <div style={{ color: "#78716c" }}>Sun 14:00 · £40</div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="scene-caption">She browses the schedule and picks a Saturday morning beginner group.</p>
            </div>

            {/* Scene 2 — Profile + horse match */}
            <div className="scene scene-2">
              <svg width="320" height="160" viewBox="0 0 320 160" aria-hidden="true">
                <rect x="10" y="20" width="130" height="120" rx="14" fill="#fafaf9" />
                <circle cx="40" cy="55" r="14" fill="#a7f3d0" />
                <rect x="60" y="46" width="70" height="6" rx="3" fill="#1c1917" />
                <rect x="60" y="58" width="50" height="4" rx="2" fill="#78716c" />
                <rect x="22" y="80" width="106" height="4" rx="2" fill="#e7e5e4" />
                <rect x="22" y="90" width="80" height="4" rx="2" fill="#e7e5e4" />
                <rect x="22" y="106" width="60" height="14" rx="7" fill="#10b981" />
                <text x="52" y="116" fontSize="9" fontWeight="700" fill="#fff" textAnchor="middle">Beginner</text>

                <path d="M150 80 L185 80 M180 75 L185 80 L180 85" stroke="#a7f3d0" strokeWidth="2" fill="none" />

                <rect x="190" y="20" width="120" height="120" rx="14" fill="#fafaf9" />
                <path
                  d="M210 100 Q210 82 222 80 L226 70 Q228 64 234 64 L258 64 Q266 64 268 72 L274 84 Q280 84 282 90 L282 96 L276 96 L276 90 L268 90 L268 102 L262 102 L262 94 L240 94 L240 104 L234 104 L234 96 L222 96 L222 104 L216 104 Z"
                  fill="#1c1917"
                />
                <circle cx="263" cy="72" r="1.6" fill="#a7f3d0" />
                <rect x="210" y="116" width="80" height="14" rx="7" fill="#fef3c7" />
                <text x="250" y="126" fontSize="9" fontWeight="700" fill="#92400e" textAnchor="middle">Pony: Biscuit</text>
              </svg>
              <h2 className="stage-headline" style={{ fontSize: "1.35rem", marginTop: "1rem" }}>
                Matched with a calm pony
              </h2>
              <p className="scene-caption">We pick the right horse for her experience level.</p>
            </div>

            {/* Scene 3 — Payment */}
            <div className="scene scene-3">
              <div style={{ position: "relative", width: 320, height: 200 }}>
                <div
                  style={{
                    position: "absolute", inset: 0,
                    background: "linear-gradient(135deg,#1e3a8a,#312e81)",
                    borderRadius: 16, padding: 18, color: "#fff",
                    animation: `drop ${TOTAL}s ease-out infinite`,
                    animationDelay: `${TOTAL * 0.5}s`,
                    boxShadow: "0 20px 40px rgb(0 0 0 / 0.4)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontSize: 11, opacity: 0.7, letterSpacing: 2 }}>VISA</div>
                    <svg width="36" height="24" viewBox="0 0 36 24"><rect width="36" height="24" rx="3" fill="#fbbf24" /></svg>
                  </div>
                  <div style={{ marginTop: 50, fontSize: 18, letterSpacing: 4, fontFamily: "monospace" }}>
                    •••• •••• •••• 4242
                  </div>
                  <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between", fontSize: 11, opacity: 0.85 }}>
                    <span>EMMA RILEY</span>
                    <span>04/29</span>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <div className="progress-bar"><span /></div>
                <p className="stage-title" style={{ fontSize: "0.8rem" }}>Securely charging £35.00</p>
              </div>
            </div>

            {/* Scene 4 — Confirmation */}
            <div className="scene scene-4">
              <div style={{ position: "relative", width: 240, height: 180 }}>
                <svg viewBox="0 0 240 180" width="240" height="180" aria-hidden="true">
                  <rect x="20" y="40" width="200" height="120" rx="10" fill="#fafaf9" />
                  <path d="M20 50 L120 120 L220 50" stroke="#e7e5e4" strokeWidth="2" fill="none" />
                  <rect x="40" y="70" width="160" height="6" rx="3" fill="#10b981" />
                  <rect x="40" y="84" width="120" height="4" rx="2" fill="#a8a29e" />
                  <rect x="40" y="94" width="140" height="4" rx="2" fill="#a8a29e" />
                  <rect x="40" y="104" width="100" height="4" rx="2" fill="#a8a29e" />
                </svg>
                <div
                  style={{
                    position: "absolute", top: -20, right: -10,
                    width: 64, height: 64, borderRadius: "50%",
                    background: "#10b981",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 10px 25px rgb(16 185 129 / 0.5)",
                    animation: `checkPop ${TOTAL}s ease-out infinite`,
                  }}
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12 L10 17 L19 7" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
              <h2 className="stage-headline" style={{ fontSize: "1.5rem", marginTop: "1.25rem" }}>
                Booking confirmed
              </h2>
              <p className="scene-caption">
                Saturday 10:00 · Group beginners · Pony: Biscuit. The receipt is in her inbox.
              </p>
            </div>

            {/* Scene 5 — Riding day */}
            <div className="scene scene-5">
              <p className="stage-title">Saturday morning</p>
              <h2 className="stage-headline" style={{ marginBottom: "1.25rem" }}>And she&apos;s riding.</h2>
              <div style={{ position: "relative", width: "100%", height: 160, overflow: "hidden" }}>
                <div
                  style={{
                    position: "absolute", left: 0, right: 0, bottom: 14,
                    height: 2, background: "rgba(255,255,255,0.25)",
                  }}
                />
                <div className="horse-runner" style={{ position: "absolute", bottom: 12, left: 0 }}>
                  <svg viewBox="0 0 200 100" width="200" height="100" aria-hidden="true">
                    {/* Horse body */}
                    <path
                      d="M30 60 Q30 42 50 42 L70 28 Q78 22 90 24 L130 24 Q150 24 154 38 L162 56 Q176 56 180 64 L180 70 L168 70 L168 64 L150 64 L150 78 L142 78 L142 70 L94 70 L94 78 L86 78 L86 70 L52 70 L52 78 L40 78 L40 68 Z"
                      fill="#f5f5f4"
                    />
                    {/* Mane / tail */}
                    <path d="M76 28 L82 18 L88 28 Z" fill="#a7f3d0" />
                    <path d="M30 50 L18 46 L24 56 Z" fill="#a7f3d0" />
                    {/* Eye */}
                    <circle cx="142" cy="32" r="1.5" fill="#0c0a09" />
                    {/* Animated legs (front + back, pairs in opposite phase) */}
                    <g transform="translate(56 70)">
                      <rect className="leg-a" x="-3" y="0" width="6" height="22" fill="#f5f5f4" />
                    </g>
                    <g transform="translate(76 70)">
                      <rect className="leg-b" x="-3" y="0" width="6" height="22" fill="#f5f5f4" />
                    </g>
                    <g transform="translate(132 70)">
                      <rect className="leg-b" x="-3" y="0" width="6" height="22" fill="#f5f5f4" />
                    </g>
                    <g transform="translate(150 70)">
                      <rect className="leg-a" x="-3" y="0" width="6" height="22" fill="#f5f5f4" />
                    </g>
                    {/* Rider */}
                    <circle cx="106" cy="6" r="6" fill="#fde68a" />
                    <rect x="98" y="12" width="16" height="14" rx="3" fill="#10b981" />
                    <rect x="100" y="26" width="6" height="14" rx="2" fill="#1c1917" />
                    <rect x="108" y="26" width="6" height="14" rx="2" fill="#1c1917" />
                    {/* Helmet */}
                    <path d="M100 4 Q106 -4 112 4 Z" fill="#1c1917" />
                  </svg>
                </div>
              </div>
              <p className="scene-caption" style={{ marginTop: "1rem" }}>
                Two minutes online. Years of memories ahead.
              </p>
            </div>

            {/* Persistent progress bar at the bottom */}
            <div
              style={{
                position: "absolute", left: 0, right: 0, bottom: 0,
                height: 3, background: "rgba(255,255,255,0.08)",
              }}
            >
              <div
                style={{
                  height: "100%", width: "100%", background: "#34d399", transformOrigin: "left",
                  animation: `barFill ${TOTAL}s linear infinite`,
                }}
              />
            </div>
          </div>

          <div className="mt-10 text-center">
            <p className="text-stone-600 mb-4">Ready to write your own story?</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/register">
                <Button size="lg">Create your account</Button>
              </Link>
              <Link href="/lessons">
                <Button size="lg" variant="outline">Browse lessons</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
