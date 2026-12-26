import { useEffect, useMemo, useState, useRef } from "react";
import { ArrowUpRight, MapPin, Clock3 } from "lucide-react";

const staticProfiles = [
  [
    "Focus",
    "What I like building",
    "I build tools for the moment you open an unfamiliar codebase and wonder where to start. I’m especially interested in how AI finds the right files.",
    "My toolkit",
    "#skills",
  ],
  [
    "Education",
    "IIIT Naya Raipur",
    "I’m studying Data Science and Artificial Intelligence. I expect to finish my B.Tech in May 2028. My current CGPA is 8.67/10.",
    "My journey",
    "#journey",
  ],
];

function LocalTime() {
  const [now, set] = useState(() => new Date());
  const [full, toggle] = useState(false);
  useEffect(() => {
    const id = setTimeout(
      () => set(new Date()),
      60000 - (Date.now() % 60000) + 10,
    );
    return () => clearTimeout(id);
  }, [now]);
  const time = now.toLocaleTimeString("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: !full,
  });
  return (
    <button
      className="clock"
      onClick={() => toggle(!full)}
      aria-label={
        "Raipur time " +
        time +
        ". Switch to " +
        (full ? "12" : "24") +
        "-hour time"
      }
      title="Switch clock format"
    >
      <Clock3 size={15} />
      {time} IST
    </button>
  );
}

function Horizon({ page }) {
  return (
    <div className="horizon">
      <div className="line">
        <span>
          <MapPin size={16} /> Raipur, India
        </span>
        <LocalTime />
      </div>
      <svg viewBox="0 0 500 160" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="water" x2="0" y2="1">
            <stop stopColor="var(--mist)" />
            <stop offset="1" stopColor="var(--lake)" />
          </linearGradient>
          <radialGradient id="halo">
            <stop stopColor="var(--sun)" stopOpacity=".8" />
            <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
          </radialGradient>
          <path
            id="pine"
            d="M0 0l-3 8h1l-3 6h2l-4 7h6v3h2v-3h6l-4-7h2L2 8h1Z"
          />
          <g id="grove">
            <use href="#pine" transform="translate(0 8) scale(.7)" />
            <use href="#pine" x="7" />
            <use href="#pine" transform="translate(15 6) scale(.8)" />
            <use href="#pine" transform="translate(22 12) scale(.55)" />
          </g>
        </defs>
        <path
          className="stars"
          stroke="#def8ff"
          strokeLinecap="round"
          strokeWidth="1.6"
          d="M32 48h0m32-21h0m36 36h0m43-32h0m14 21h0m31-32h0m29 19h0m41-28h0m21 37h0m30-22h0m27-9h0m39 47h0m17-32h0m61 27h0m23-17h0"
        />
        <g
          className="orbit"
          style={{
            transform: `translate(${-page * 86}px, ${page === 1 ? -14 : 0}px)`,
          }}
        >
          <circle cx="336" cy="80" r="112" fill="url(#halo)" />
          <circle cx="336" cy="80" r="31" fill="var(--sun)" />
          {[49, 68, 87].map((r) => (
            <circle
              key={r}
              cx="336"
              cy="80"
              r={r}
              fill="none"
              stroke="#fff"
              opacity=".34"
              strokeDasharray="1 4"
            />
          ))}
        </g>
        <path
          stroke="var(--near)"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          d="M133 51q5 0 8 4 2-5 7-6m7-8q4 0 6 3 1-4 5-5m-53 3q3 0 5 2 2-3 4-3"
        />
        <path
          fill="var(--far)"
          d="M0 76Q40 57 76 71T150 80L197 63Q205 60 219 66L287 93Q316 100 371 82L419 67L500 89V120H0Z"
        />
        <path
          fill="var(--middle)"
          d="M0 54Q52 58 102 79T184 90Q211 77 253 94T316 101Q382 91 417 74T500 53V115H0Z"
        />
        <path fill="url(#water)" d="M0 106H500V160H0Z" />
        <path
          stroke="var(--sun)"
          strokeWidth="1.4"
          opacity=".74"
          strokeLinecap="round"
          style={{ transform: `translateX(${-page * 86}px)` }}
          className="reflection"
          d="M305 108h60m-47 3h37m-30 4h24m-32 3h8m5 4h24m-20 4h9m-19 5h15m-2 6h6m-16 6h3"
        />
        <path
          fill="var(--near)"
          d="M0 74Q60 72 110 91T212 104L265 111H0ZM500 72Q455 78 420 96T357 113H500Z"
        />
        <g fill="var(--near)">
          <use href="#grove" transform="translate(95 75) scale(.7)" />
          <use href="#grove" transform="translate(389 98) scale(.44)" />
          <use href="#grove" transform="translate(399 91) scale(.62)" />
        </g>
        <path
          fill="var(--shore)"
          d="M0 85Q55 86 103 111T208 138L288 160H0ZM500 94Q466 97 450 113T381 143L323 160H500Z"
        />
        <g fill="var(--shore)">
          <use href="#grove" transform="translate(0 47) scale(1.9)" />
          <use href="#grove" transform="translate(41 70) scale(1.3)" />
          <use href="#grove" transform="translate(65 86) scale(.82)" />
          <use href="#grove" transform="translate(113 109) scale(.68)" />
          <use href="#grove" transform="translate(429 111) scale(.9)" />
          <use href="#grove" transform="translate(448 92) scale(1.25)" />
          <use href="#grove" transform="translate(469 66) scale(1.85)" />
        </g>
      </svg>
    </div>
  );
}
export default function Personal({ activity }) {
  const card = useRef(null);
  const profiles = useMemo(
    () => [
      ...staticProfiles,
      [
        "Activity",
        "DeV-433 on GitHub",
        "I made " +
          activity.total +
          " contributions across " +
          activity.days.filter(([, count]) => count > 0).length +
          " active days in the year through " +
          new Date(activity.days.at(-1)[0] + "T00:00:00Z").toLocaleDateString(
            "en-GB",
            {
              dateStyle: "medium",
              timeZone: "UTC",
            },
          ) +
          ". Explore the calendar to see when I was coding.",
        "My activity",
        "#activity",
      ],
    ],
    [activity],
  );
  const [page, select] = useState(0);
  const start = useRef(null);
  const tabs = useRef(null);
  useEffect(() => {
    const el = card.current;
    const observer = new IntersectionObserver(([entry]) => {
      el.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  function go(i, focus = false) {
    const next = (i + profiles.length) % profiles.length;
    select(next);
    if (focus) tabs.current.children[next].focus({ preventScroll: true });
  }
  return (
    <aside className="personal" ref={card} aria-label="About Devanshu">
      <Horizon page={page} />
      <div
        className="bio-tabs"
        role="tablist"
        aria-label="Profile"
        ref={tabs}
        onKeyDown={(e) => {
          const target = {
            ArrowRight: page + 1,
            ArrowLeft: page - 1,
            Home: 0,
            End: profiles.length - 1,
          }[e.key];
          if (target !== undefined) {
            e.preventDefault();
            go(target, true);
          }
        }}
      >
        {profiles.map(([label], i) => (
          <button
            key={label}
            id={"tab-" + i}
            role="tab"
            aria-controls={"bio-" + i}
            aria-selected={page === i}
            tabIndex={i === page ? 0 : -1}
            onClick={() => go(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className="bio-window"
        onPointerDown={(e) => {
          if (e.isPrimary && e.button === 0 && !e.target.closest("a")) {
            start.current = {
              id: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              captured: false,
            };
            if (e.pointerType !== "touch") {
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
                start.current.captured = true;
                e.currentTarget.dataset.dragging = "";
              } catch {}
            }
          }
        }}
        onPointerMove={(e) => {
          const s = start.current;
          if (!s || e.pointerId !== s.id || s.captured) return;
          const dx = Math.abs(e.clientX - s.x);
          const dy = Math.abs(e.clientY - s.y);
          if (dx > 8 && dx > dy * 1.4) {
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
              s.captured = true;
              e.currentTarget.dataset.dragging = "";
            } catch {}
          }
        }}
        onPointerCancel={(e) => {
          start.current = null;
          delete e.currentTarget.dataset.dragging;
        }}
        onPointerUp={(e) => {
          const s = start.current;
          delete e.currentTarget.dataset.dragging;
          if (!s || e.pointerId !== s.id) return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4)
            go(page - Math.sign(dx));
          start.current = null;
        }}
      >
        <div
          className="bio-track"
          style={{ transform: "translateX(" + -page * 100 + "%)" }}
        >
          {profiles.map(([label, title, body, action, href], i) => (
            <section
              key={label}
              id={"bio-" + i}
              role="tabpanel"
              aria-labelledby={"tab-" + i}
              inert={page !== i}
            >
              <h2>{title}</h2>
              <p>{body}</p>
              <a href={href}>
                {action}
                <ArrowUpRight size={17} />
              </a>
            </section>
          ))}
        </div>
      </div>
    </aside>
  );
}
