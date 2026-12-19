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
function Form({ end = false }) {
  const f = useCurrentFrame(),
    idx = end ? Math.round(move(f, 0, 95, 54, 95, true)) : Math.min(95, f);
  return (
    <Img
      src={staticFile("form/" + String(idx).padStart(3, "0") + ".png")}
      style={{
        ...at(end ? 1020 : 860, end ? 125 : 50),
        width: end ? 900 : 1050,
        transform: "translateY(" + -10 * Math.sin(f * 0.045) + "px)",
      }}
    />
  );
}
function Intro() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Head label="Visual layout studio" />
      <Form />
      <div style={{ ...at(100, 275), ...title(159) }}>
        <Rise delay={-10}>Another generic</Rise>
        <Rise delay={-5}>
          AI <i style={{ color: red }}>website?</i>
        </Rise>
        <div
          style={{
            fontFamily: sans,
            fontSize: 55,
            letterSpacing: -2,
            lineHeight: 1.13,
            marginTop: 76,
            fontWeight: 500,
            opacity: move(f, 47, 58),
            transform: "translateY(" + move(f, 47, 60, 24, 0) + "px)",
          }}
        >
          Design the page first.
          <br />
          Then let AI write the code.
        </div>
      </div>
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
              transform: "translate(112px,14px)",
              opacity: move(f, 91, 96),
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
            transform: "translateY(" + move(f, 36, 108, 0, -981, true) + "px)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
}
function Budget() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Head label="Estimated input tokens" />
      <div style={{ ...at(100, 210), ...title(114) }}>
        <Rise>
          The skill loads rules <i style={{ color: red }}>as needed.</i>
        </Rise>
      </div>
      <div style={{ ...at(106, 405), width: 1700 }}>
        {[
          ["Small UI fix", 1783],
          ["Landing page from scratch", 4305],
          ["All rules loaded", 7063],
        ].map(([label, v], i) => (
          <div
            key={label}
            style={{
              height: 133,
              display: "flex",
              alignItems: "center",
              gap: 36,
              fontSize: 43,
              letterSpacing: -1.4,
              borderTop: "2px solid #d6cdbd",
              opacity: move(f, 9 + i * 9, 20 + i * 9),
            }}
          >
            <div style={{ width: 558 }}>{label}</div>
            <div style={{ width: 810 }}>
              <div
                style={{
                  width: (810 * Number(v)) / 7063,
                  height: 48,
                  backgroundColor: i === 0 ? red : i === 1 ? ink : "#998f7f",
                  transformOrigin: "left",
                  transform:
                    "scaleX(" + move(f, 14 + i * 9, 47 + i * 9, 0, 1) + ")",
                }}
              />
            </div>
            <div
              style={{
                fontVariantNumeric: "tabular-nums",
                marginLeft: "auto",
                fontSize: 58,
                fontWeight: 580,
              }}
            >
              {v.toLocaleString("en-US")}
            </div>
          </div>
        ))}
        <div
          style={{
            borderTop: "2px solid #d6cdbd",
            paddingTop: 44,
            fontSize: 39,
            letterSpacing: -0.9,
            opacity: move(f, 77, 92),
          }}
        >
          Juniper’s exported Master Prompt{" "}
          <b style={{ color: red }}>≈ 2,265 tokens</b>
        </div>
        <div style={{ fontSize: 29, marginTop: 16, color: "#665d50" }}>
          Estimates use four characters per token. Model output is excluded.
        </div>
      </div>
    </AbsoluteFill>
  );
}
function Close() {
  return (
    <AbsoluteFill style={{ backgroundColor: clay }}>
      <Head label="Free and open source" />
      <Form end />
      <div style={{ ...at(100, 210), ...title(143) }}>
        <Rise>
          Try <i style={{ color: red }}>layoutkit.</i>
        </Rise>
      </div>
      <div style={{ ...at(105, 430), width: 920 }}>
        {[
          "Download and unzip the project.",
          "Open studio/index.html.",
          "Pick a template and start editing.",
        ].map((line, i) => (
          <Rise key={line} delay={10 + i * 13}>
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
        <Rise delay={26}>github.com/Shiroe28/layoutkit-skill</Rise>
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
        <Sequence name="The problem" from={0} durationInFrames={5 * fps}>
          <Intro />
        </Sequence>
        <Sequence
          name="Choose Juniper"
          from={5 * fps}
          durationInFrames={5 * fps}
        >
          <Pick />
        </Sequence>
        <Sequence
          name="Edit dinner hours"
          from={10 * fps}
          durationInFrames={5 * fps}
        >
          <Edit />
        </Sequence>
        <Sequence
          name="Hand off to AI"
          from={15 * fps}
          durationInFrames={5 * fps}
        >
          <Copy />
        </Sequence>
        <Sequence name="Test result" from={20 * fps} durationInFrames={5 * fps}>
          <Result />
        </Sequence>
        <Sequence
          name="Context estimates"
          from={25 * fps}
          durationInFrames={7.5 * fps}
        >
          <Budget />
        </Sequence>
        <Sequence
          name="Quick start"
          from={32.5 * fps}
          durationInFrames={7.5 * fps}
        >
          <Close />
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
    durationInFrames={960}
  />
);
