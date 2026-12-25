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
          <linearGradient id="ridge">
            <stop stopColor="#2e91a3" />
            <stop offset="1" stopColor="#69dfb2" />
          </linearGradient>
        </defs>
        <g
          className="orbit"
          style={{
            transform:
              "translate(" +
              -page * 86 +
              "px," +
              (page === 1 ? -23 : 0) +
              "px)",
          }}
        >
          <circle cx="336" cy="96" r="49" fill="#fcffdf" />
          {[66, 84, 102, 120].map((r) => (
            <circle
              key={r}
              cx="336"
              cy="96"
              r={r}
              fill="none"
              stroke="#fff"
              opacity=".26"
              strokeDasharray="2 4"
            />
          ))}
        </g>
        <path d="M0 64 Q92 42 230 100 T500 77V160H0" fill="url(#ridge)" />
        <path
          d="M0 120 C90 138 135 60 249 85S420 140 500 58V160H0"
          fill="#167982"
        />
        <path
          d="M0 86 C120 71 148 177 295 119 S422 65 500 96V160H0"
          fill="#0a475d"
        />
        <path d="M0 145 Q87 89 225 133 T500 113V160H0" fill="#0a293b" />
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
            start.current = { id: e.pointerId, x: e.clientX, y: e.clientY, captured: false };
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
