import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Img,
  Sequence,
  Track,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
const paper = "#f7f3ea",
  ink = "#201f1c",
  red = "#bc3918",
  clay = "#eae2d5";
const serif = "Instrument Serif",
  sans = "DM Sans Variable";
const move = (f: number, a: number, b: number, x = 0, y = 1, slide = false) =>
  interpolate(f, [a, b], [x, y], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: slide
      ? Easing.bezier(0.77, 0, 0.175, 1)
      : Easing.bezier(0.23, 1, 0.32, 1),
  });
const at = (left: number, top: number): React.CSSProperties => ({
  position: "absolute",
  left,
  top,
});
const title = (size: number): React.CSSProperties => ({
  fontFamily: serif,
  fontSize: size,
  lineHeight: 1,
  letterSpacing: -0.029 * size,
});
function Rise({
  delay = 0,
  children,
}: {
  delay?: number;
  children: React.ReactNode;
}) {
  const f = useCurrentFrame(),
    k = move(f, delay, delay + 12);
  return (
    <div
      style={{ opacity: k, transform: "translateY(" + (1 - k) * 38 + "px)" }}
    >
      {children}
    </div>
  );
}
function Head({ label }: { label: string }) {
  return (
    <div
      style={{
        ...at(100, 62),
        width: 1720,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontWeight: 750,
          letterSpacing: -2.3,
          fontSize: 49,
        }}
      >
        <svg width="52" height="48" viewBox="0 0 52 48">
          <path fill="currentColor" d="M0 2h52v10H0zM0 17h19v29H0z" />
          <path fill={red} d="M24 17h28v29H24z" />
        </svg>
        layoutkit
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: 3,
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
    </div>
  );
}
// The film opens and closes on opposite sides of the same Blender camera move.
function Flight({ frame }: { frame: number }) {
  return (
    <Img
      src={staticFile("form/flight-" + String(frame).padStart(3, "0") + ".png")}
      style={{ ...at(0, 0), width: 1920 }}
    />
  );
}
function Wordmark() {
  const f = useCurrentFrame();
  const zoom = interpolate(
    f,
    [54, 63, 68, 76, 92, 113, 120],
    [0.07, 0.22, 0.59, 1.04, 1, 1.025, 1.24],
    { extrapolateLeft: "clamp" },
  );
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        color: paper,
        transform: "scale(" + zoom + ")",
        opacity: move(f, 53, 61),
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 52,
          marginTop: -36,
        }}
      >
        <svg width="258" height="240" viewBox="0 0 52 48">
          <path fill={paper} d="M0 2h52v10H0zM0 17h19v29H0z" />
          <path fill="#ff5624" d="M24 17h28v29H24z" />
        </svg>
        <div
          style={{
            display: "flex",
            fontSize: 314,
            fontWeight: 760,
            letterSpacing: -20,
            lineHeight: 1.15,
          }}
        >
          {Array.from("layoutkit").map((c, i) => (
            <span
              key={i}
              style={{
                display: "inline-block",
                transform:
                  "translateY(" +
                  move(f, 61 + i, 76 + i, i % 2 ? -42 : 42, 0) +
                  "px)",
              }}
            >
              {c}
            </span>
          ))}
        </div>
      </div>
      <div
        style={{
          fontSize: 65,
          letterSpacing: -2,
          marginTop: 37,
          opacity: move(f, 67, 76),
          transform: "translateY(" + move(f, 67, 77, 45, 0) + "px)",
        }}
      >
        Not your average{" "}
        <i style={{ ...title(81), color: "#ff8056" }}>design skill.</i>
      </div>
    </AbsoluteFill>
  );
}
function Intro() {
  const f = useCurrentFrame();
  const exit = move(f, 28, 40, 0, 1, true);
  const portal = interpolate(
    f,
    [50, 54, 60, 63, 65, 67, 68],
    [0, 195, 300, 465, 620, 940, 1290],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <AbsoluteFill style={{ background: clay }}>
      <AbsoluteFill
        style={{
          transform: "translateX(" + -1050 * exit + "px)",
          opacity: 1 - exit,
        }}
      >
        <div
          style={{
            ...at(103, 104),
            fontWeight: 660,
            fontSize: 36,
            letterSpacing: -1.5,
          }}
        >
          layoutkit
        </div>
        <div
          style={{
            ...at(91, 277),
            lineHeight: 0.96,
            letterSpacing: -13,
            fontWeight: 660,
            fontSize: 198,
          }}
        >
          <Rise delay={-9}>Same old</Rise>
          <div
            style={{
              ...title(260),
              color: red,
              fontStyle: "italic",
              transform: "translateX(" + move(f, 0, 13, -80, 0) + "px)",
            }}
          >
            AI site?
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundColor: ink,
          clipPath: "circle(" + portal + "px at 50% 50%)",
        }}
      >
        <Wordmark />
      </AbsoluteFill>
      {f < 76 ? <Flight frame={f} /> : null}
    </AbsoluteFill>
  );
}

// The six actual Studio layouts fan out into a contact sheet.
const samples = [
  "saas",
  "agency",
  "portfolio",
  "services",
  "restaurant",
  "shop",
];
function Skill() {
  const f = useCurrentFrame();
  const request = " to design a caf\u00e9 website.";
  const letters = Math.floor(
    interpolate(f, [10, 33], [0, request.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  return (
    <AbsoluteFill style={{ backgroundColor: ink, color: paper }}>
      <Head label="The skill" />
      <div
        style={{
          ...at(0, 256),
          width: 1920,
          ...title(140),
          textAlign: "center",
        }}
      >
        <Rise>
          Ask your AI to <i style={{ color: "#ff8056" }}>use the skill.</i>
        </Rise>
      </div>
      <div
        style={{
          ...at(177, 500),
          width: 1566,
          boxSizing: "border-box",
          padding: "48px 54px",
          border: "2px solid #928979",
          borderRadius: 26,
          fontSize: 68,
          letterSpacing: -2.6,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: move(f, 2, 12),
          transform: "translateY(" + move(f, 2, 16, 62, 0) + "px)",
        }}
      >
        <div>
          Use <strong style={{ color: "#ff916a" }}>layoutkit</strong>
          {request.slice(0, letters)}
          <span
            style={{
              opacity: f < 35 || f % 24 < 12 ? 1 : 0,
              borderLeft: "4px solid #ff916a",
              marginLeft: 5,
            }}
          />
        </div>
        <svg
          width="86"
          height="86"
          viewBox="0 0 86 86"
          style={{ transform: "scale(" + move(f, 31, 44, 0.86, 1) + ")" }}
        >
          <circle
            cx="43"
            cy="43"
            r="43"
            fill={letters === request.length ? paper : "#746e64"}
          />
          <path
            d="M43 64V22M24 41L43 22L62 41"
            fill="none"
            stroke={ink}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div
        style={{
          ...at(0, 776),
          width: 1920,
          textAlign: "center",
          fontSize: 42,
          letterSpacing: -0.8,
          color: "#ded7c9",
        }}
      >
        <Rise delay={18}>The skill guides spacing, type and color.</Rise>
      </div>
    </AbsoluteFill>
  );
}
function Gallery() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#b13417", perspective: 1900 }}>
      <div
        style={{
          ...at(0, 61),
          width: 1920,
          textAlign: "center",
          color: paper,
          ...title(116),
        }}
      >
        <Rise>Or preview layouts in Studio.</Rise>
      </div>
      {samples.map((key, i) => {
        const k = move(f, 2 + i * 2, 29 + i * 2);
        const exit = move(f, 64 + (i % 3) * 2, 80, 0, 1, true);
        const x = ((i % 3) - 1) * 609,
          y = i < 3 ? -186 : 186;
        return (
          <Img
            key={key}
            src={staticFile("hero-" + key + ".webp")}
            style={{
              ...at(670, 425),
              width: 580,
              borderRadius: 9,
              boxShadow: "0 24px 52px #41130552",
              transform:
                "translate3d(" +
                (x * k + 1560 * (1 - k)) +
                "px," +
                (y * k + 135 * (1 - k) - 1150 * exit) +
                "px," +
                (430 * (1 - k) - 35 * exit) +
                "px) rotateY(" +
                -58 * (1 - k) +
                "deg) rotateZ(" +
                (i - 2.5) * 14 * (1 - k) +
                "deg)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}

// A row of ink, clay and vermilion printing plates passes across each cut.
function Plates({
  color,
  vertical = false,
}: {
  color: string;
  vertical?: boolean;
}) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {[red, clay, color].map((fill, i) => {
        const t = interpolate(
          f,
          [i * 2, 9 + i * 2, 18 + i * 2],
          [-104, 0, 104],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.65, 0, 0.35, 1),
          },
        );
        return (
          <AbsoluteFill
            key={i}
            style={{
              backgroundColor: fill,
              transform: (vertical ? "translateY(" : "translateX(") + t + "%)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}

function Cursor({ x, y, clicks }: { x: number; y: number; clicks: number[] }) {
  const f = useCurrentFrame(),
    press = clicks.some((t) => f >= t && f < t + 2);
  return (
    <div style={{ ...at(x, y), zIndex: 4 }}>
      {clicks.map((t) => (
        <div
          key={t}
          style={{
            ...at(-53, -53),
            width: 106,
            height: 106,
            boxSizing: "border-box",
            border: "5px solid " + red,
            borderRadius: 80,
            opacity: f < t ? 0 : move(f, t, t + 13, 1, 0),
            transform: "scale(" + move(f, t, t + 13, 0.4, 1.4) + ")",
          }}
        />
      ))}
      <svg
        width="60"
        height="72"
        viewBox="-5 -5 60 72"
        style={{
          transformOrigin: "top left",
          transform: press ? "scale(.85)" : "none",
          filter: "drop-shadow(0px 3px 3px #0003)",
        }}
      >
        <path
          d="M0 0L44 29L23 32L12 51Z"
          stroke="white"
          strokeWidth={4}
          strokeLinejoin="round"
          fill={red}
        />
      </svg>
    </div>
  );
}
function Crop({
  name,
  x,
  y,
  w,
  h,
  s,
}: {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  s: number;
}) {
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        overflow: "hidden",
        borderRadius: 14,
        boxShadow: "0 24px 64px #30200c20,0 0 0 2px #30200c20",
      }}
    >
      <Img
        src={staticFile(name + ".png")}
        style={{ ...at(-x * s, -y * s), width: 1440 * s, maxWidth: "none" }}
      />
    </div>
  );
}
function Pick() {
  const f = useCurrentFrame();
  const zoom = move(f, 30, 70, 1, 1.075, true);
  return (
    <AbsoluteFill style={{ backgroundColor: clay }}>
      <Head label="01   /   Templates" />
      <div
        style={{
          ...at(0, 166),
          width: "100%",
          textAlign: "center",
          ...title(107),
        }}
      >
        <Rise>
          Pick a template for <i style={{ color: red }}>your business.</i>
        </Rise>
      </div>
      <div
        style={{
          ...at(344, 332),
          transformOrigin: "50% 50%",
          transform:
            "translateY(" + move(f, 0, 15, 65, 0) + "px) scale(" + zoom + ")",
          opacity: move(f, 0, 12),
        }}
      >
        {f < 91 ? (
          <>
            <Crop name="picker" x={281} y={215} w={1232} h={659} s={1.404} />
            <div
              style={{
                ...at(820, 142),
                width: 382,
                height: 151,
                border: "5px solid " + red,
                borderRadius: 10,
                opacity: move(f, 63, 70),
              }}
            />
            <Cursor
              x={move(f, 22, 74, 560, 1085, true)}
              y={move(f, 22, 74, 530, 214, true)}
              clicks={[90]}
            />
          </>
        ) : (
          <div
            style={{
              transformOrigin: "50% 50%",
              transform:
                "translate(112px,14px) perspective(1800px) rotateY(" +
                move(f, 91, 107, -29, 0) +
                "deg) scale(" +
                (move(f, 91, 105, 0.67, 1) + move(f, 108, 121, 0, 1.64, true)) +
                ")",
              opacity: move(f, 91, 96) - move(f, 115, 121),
            }}
          >
            <Crop name="studio" x={0} y={0} w={1008} h={630} s={0.7} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
}
function Edit() {
  const f = useCurrentFrame();
  const shot =
    f < 39 ? "before" : f < 60 ? "selected" : f < 88 ? "typing" : "after";
  return (
    <AbsoluteFill style={{ backgroundColor: clay }}>
      <Head label="02   /   Canvas" />
      <div style={{ ...at(100, 165), ...title(112) }}>
        <Rise>
          Double-click to <i style={{ color: red }}>change the hours.</i>
        </Rise>
      </div>
      <div
        style={{
          ...at(152, 339),
          opacity: move(f, 0, 5),
          scale: String(move(f, 0, 13, 0.91, 1)),
          transform: "translateY(" + move(f, 0, 10, 40, 0) + "px)",
        }}
      >
        <Crop name={shot} x={115} y={545} w={1616} h={626} s={2.75} />
        {f < 60 ? (
          <Cursor
            x={move(f, 1, 32, 1200, 423, true)}
            y={move(f, 1, 32, 485, 115, true)}
            clicks={[35, 39]}
          />
        ) : null}
        {f >= 60 && f < 88 ? (
          <>
            {[
              [60, 76, 89, 1442],
              [76, 83, 167, 695],
            ].map(([start, stop, top, right]) => {
              const x = interpolate(f, [start, stop], [184, right], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return f < stop ? (
                <div
                  key={start}
                  style={{
                    ...at(x, top),
                    height: 62,
                    width: right - x,
                    background: "#e7e8e8",
                    borderLeft: f >= start ? "4px solid #201f1c" : undefined,
                  }}
                />
              ) : null;
            })}
          </>
        ) : null}
      </div>
    </AbsoluteFill>
  );
}
function Copy() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: ink, color: paper }}>
      <Head label="03   /   Master Prompt" />
      <div style={{ ...at(100, 255), ...title(125) }}>
        <Rise>Copy the</Rise>
        <Rise delay={3}>
          <i style={{ color: "#ff916a" }}>Master Prompt.</i>
        </Rise>
        <div
          style={{
            marginTop: 70,
            fontFamily: sans,
            fontSize: 49,
            lineHeight: 1.22,
            letterSpacing: -1.6,
            opacity: move(f, 58, 70),
            transform: "translateY(" + move(f, 58, 70, 26, 0) + "px)",
          }}
        >
          Paste it into your
          <br />
          AI coding tool.
        </div>
      </div>
      {f < 60 ? (
        <div
          style={{
            ...at(806, 311),
            rotate: move(f, 46, 60, 0, 7, true) + "deg",
            scale: String(move(f, 45, 59, 1, 0.84, true)),
            opacity: move(f, 52, 60, 1, 0),
            transform: "translateX(" + move(f, 0, 16, 95, 0) + "px)",
          }}
        >
          <Crop name="after" x={938} y={0} w={1054} h={420} s={2.1} />
          <Cursor
            x={move(f, 6, 39, 294, 879, true)}
            y={move(f, 6, 39, 344, 61, true)}
            clicks={[45]}
          />
        </div>
      ) : (
        <div
          style={{
            ...at(790, 238),
            rotate: move(f, 60, 80, -8, 0) + "deg",
            scale: String(move(f, 60, 76, 0.82, 1)),
            opacity: move(f, 60, 67),
            transform: "translateY(" + move(f, 60, 73, 40, 0) + "px)",
          }}
        >
          <Crop name="prompt" x={281} y={165} w={1036} h={673} s={1.18} />
        </div>
      )}
    </AbsoluteFill>
  );
}
function Result() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#233628", color: paper }}>
      <Head label="Juniper   /   Test build" />
      <div style={{ ...at(99, 241), ...title(126) }}>
        <Rise>One prompt.</Rise>
        <Rise delay={3}>
          <i style={{ color: "#d3e3a5" }}>Eight sections.</i>
        </Rise>
        <div
          style={{
            fontFamily: sans,
            fontSize: 45,
            lineHeight: 1.24,
            letterSpacing: -1.35,
            marginTop: 67,
          }}
        >
          <Rise delay={18}>
            The AI build kept every line
            <br />
            of copy in the right order.
          </Rise>
          <div style={{ fontSize: 36, marginTop: 60, color: "#d3e3a5" }}>
            <Rise delay={47}>No overflow at 375, 768 or 1280 px.</Rise>
          </div>
        </div>
      </div>
      <div
        style={{
          ...at(949, 187),
          transform:
            "perspective(2100px) rotateY(" +
            move(f, 0, 29, -27, 0) +
            "deg) translateY(" +
            move(f, 0, 25, 770, 0) +
            "px)",
          width: 825,
          height: 893,
          overflow: "hidden",
          borderRadius: "16px 16px 0 0",
        }}
      >
        <Img
          src={staticFile("site.png")}
          style={{
            width: 825,
            transform: "translateY(" + move(f, 36, 99, 0, -981, true) + "px)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
}
// Studio captures use the same viewport sizes as the template previews.
function Chrome({ children, w }: { children: React.ReactNode; w: number }) {
  return (
    <div
      style={{
        width: w,
        borderRadius: 14,
        overflow: "hidden",
        backgroundColor: paper,
        boxShadow: "0 40px 90px #0009, 0 0 0 1px #ffffff1f",
      }}
    >
      <div style={{ height: 34, display: "flex", alignItems: "center", gap: 9, padding: "0 16px", backgroundColor: "#e9e2d4" }}>
        {[red, "#b59a7a", "#fffaf0"].map((c) => (
          <i key={c} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c, boxShadow: "inset 0 0 0 1px #0002" }} />
        ))}
      </div>
      {children}
    </div>
  );
}
function Apps() {
  const f = useCurrentFrame();
  const swap = move(f, 43, 65, 0, 1, true);
  const enter = move(f, 4, 27);
  return (
    <AbsoluteFill style={{ backgroundColor: ink, color: paper }}>
      <Head label="App templates" />
      <div style={{ ...at(100, 155), ...title(105) }}>
        <Rise>Websites, dashboards</Rise>
        <Rise delay={4}><i style={{ color: "#ff916a" }}>and mobile apps.</i></Rise>
      </div>
      {["app-site.png", "app-dashboard.png"].map((src, i) => (
        <div key={src} style={{
          ...at(100, 407),
          opacity: i ? swap : 1 - swap,
          transform: `perspective(1800px) translateX(${i ? (1 - swap) * 290 : -swap * 290}px) translateY(${(1 - enter) * 380}px) rotateY(${i ? 20 * (1 - swap) : -20 * swap}deg)`,
        }}>
          <Chrome w={928}>
            <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
          </Chrome>
        </div>
      ))}
      <div style={{
        ...at(1230, 143),
        transform: `perspective(1700px) translateY(${(1 - enter) * 930}px) rotateY(${(1 - enter) * -36}deg) scale(${move(f, 25, 119, 1, 1.035)})`,
        width: 424, padding: 12, borderRadius: 52, backgroundColor: "#0e0e0d",
        boxShadow: "0 30px 65px #0009, 0 0 0 3px #80796b",
      }}>
        <Img src={staticFile("app-mobile.png")} style={{ width: 400, display: "block", borderRadius: 40 }} />
      </div>
    </AbsoluteFill>
  );
}

// Snapshot of node scripts/token-budget.mjs. The test prompt is separate from the skill.
const estimates = [
  ["Small UI fix", 1884],
  ["Landing page", 4406],
  ["App or dashboard", 4436],
  ["All rules loaded", 8604],
] as const;
function Budget() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: paper }}>
      <Head label="Estimated input tokens" />
      <div style={{ ...at(100, 180), ...title(110) }}>
        <Rise>The skill loads rules <i style={{ color: red }}>as needed.</i></Rise>
      </div>
      <div style={{ ...at(105, 354), width: 1710 }}>
        {estimates.map(([label, tokens], i) => (
          <div key={label} style={{
            height: 117, display: "flex", alignItems: "center", gap: 36,
            fontSize: 46, letterSpacing: -1.4, borderTop: "2px solid #d6cdbd",
            opacity: move(f, 7 + i * 6, 17 + i * 6),
          }}>
            <div style={{ width: 454 }}>{label}</div>
            <div style={{
              width: 940 * tokens / estimates[3][1], height: 44,
              backgroundColor: i === 3 ? "#aaa192" : i === 0 ? red : ink,
              transformOrigin: "left",
              transform: `scaleX(${move(f, 12 + i * 6, 36 + i * 6)})`,
            }} />
            <div style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums", fontSize: 58, fontWeight: 580 }}>
              {tokens.toLocaleString("en-US")}
            </div>
          </div>
        ))}
        <div style={{ borderTop: "2px solid #d6cdbd", paddingTop: 32, fontSize: 42, letterSpacing: -1 }}>
          <Rise delay={35}>Juniper test prompt alone <b style={{ color: red }}>&asymp; 2,265 tokens</b></Rise>
        </div>
        <div style={{ fontSize: 31, marginTop: 15, color: "#665d50" }}>
          Skill and rule files estimated at four characters per token. Output excluded.
        </div>
      </div>
    </AbsoluteFill>
  );
}
function Close() {
  const f = useCurrentFrame();
  const index =
    f < 45 ? 75 - f : Math.max(0, Math.round(move(f, 45, 135, 30, 0, true)));
  const fit = move(f, 35, 55, 1, 0.8);

  return (
    <AbsoluteFill style={{ backgroundColor: clay }}>
      <AbsoluteFill
        style={{
          transformOrigin: "82% 50%",
          transform:
            "scale(" + fit + ") translateY(" + move(f, 35, 55, 0, 30) + "px)",
        }}
      >
        <Flight frame={index} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: move(f, 41, 52) }}>
        <Head label="Free and open source" />
      </AbsoluteFill>
      <div style={{ ...at(100, 210), ...title(143) }}>
        <Rise delay={40}>
          Try <i style={{ color: red }}>layoutkit.</i>
        </Rise>
      </div>
      <div style={{ ...at(105, 430), width: 920 }}>
        {[
          "Open the studio in your browser.",
          "Pick a website or app template.",
          "Paste the Master Prompt into your AI.",
        ].map((line, i) => (
          <Rise key={line} delay={50 + i * 13}>
            <div
              style={{
                padding: "21px 0",
                display: "flex",
                alignItems: "center",
                borderTop: "2px solid #c9beae",
                fontSize: 49,
                letterSpacing: -1.8,
              }}
            >
              <span
                style={{ fontSize: 32, width: 82, fontWeight: 650, color: red }}
              >
                0{i + 1}
              </span>
              {line}
            </div>
          </Rise>
        ))}
      </div>
      <div
        style={{
          ...at(102, 885),
          fontWeight: 650,
          fontSize: 52,
          letterSpacing: -1.9,
        }}
      >
        <Rise delay={60}>shiroe28.github.io/layoutkit-skill</Rise>
      </div>
      <div style={{ ...at(104, 962), fontSize: 30, letterSpacing: -0.6, color: "#665d50" }}>
        <Rise delay={66}>Code: github.com/Shiroe28/layoutkit-skill</Rise>
      </div>
    </AbsoluteFill>
  );
}
function Film() {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{ backgroundColor: paper, color: ink, fontFamily: sans }}
    >
      <Track name="Walkthrough">
        <Sequence
          name="Break apart and fly through"
          from={0}
          durationInFrames={5 * fps}
        >
          <Intro />
        </Sequence>
        <Sequence
          name="Give the skill a brief"
          from={5 * fps}
          durationInFrames={80}
        >
          <Skill />
        </Sequence>
        <Sequence name="Six real templates" from={200} durationInFrames={80}>
          <Gallery />
        </Sequence>
        <Sequence name="Choose Juniper" from={280} durationInFrames={5 * fps}>
          <Pick />
        </Sequence>
        <Sequence
          name="Edit dinner hours"
          from={400}
          durationInFrames={5 * fps}
        >
          <Edit />
        </Sequence>
        <Sequence name="Hand off to AI" from={520} durationInFrames={5 * fps}>
          <Copy />
        </Sequence>
        <Sequence name="Test result" from={640} durationInFrames={5 * fps}>
          <Result />
        </Sequence>
        <Sequence name="Websites and apps" from={760} durationInFrames={120}>
          <Apps />
        </Sequence>
        <Sequence name="Token estimates" from={880} durationInFrames={140}>
          <Budget />
        </Sequence>
        <Sequence
          name="Quick start"
          from={42.5 * fps}
          durationInFrames={7.5 * fps}
        >
          <Close />
        </Sequence>
      </Track>
      <Track name="Scene transitions">
        <Sequence name="Template reveal" from={200 - 10} durationInFrames={23}>
          <Plates color="#b13417" vertical />
        </Sequence>
        <Sequence name="Select template" from={280 - 10} durationInFrames={23}>
          <Plates color={clay} />
        </Sequence>
        <Sequence name="Into the prompt" from={520 - 10} durationInFrames={23}>
          <Plates color={ink} vertical />
        </Sequence>
        <Sequence name="Into the build" from={640 - 10} durationInFrames={23}>
          <Plates color="#233628" />
        </Sequence>
        <Sequence
          name="Into the apps"
          from={760 - 10}
          durationInFrames={23}
        >
          <Plates color={ink} vertical />
        </Sequence>
        <Sequence name="Into token estimates" from={870} durationInFrames={23}>
          <Plates color={paper} />
        </Sequence>
      </Track>
      <Audio src={staticFile("score.wav")} />
    </AbsoluteFill>
  );
}
export const MyComposition = () => (
  <Composition
    id="Layoutkit"
    component={Film}
    width={1920}
    height={1080}
    fps={24}
    durationInFrames={1200}
  />
);
