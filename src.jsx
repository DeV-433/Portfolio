import Welcome, { Currents, firstLanding, Mark, Name } from "./Welcome";
import {
  memo,
  useState,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Sun,
  Moon,
  Menu,
  X,
  Mail,
  MapPin,
  FileText,
  ArrowLeft,
  GraduationCap,
  BriefcaseBusiness,
  ChevronRight,
  Shuffle,
  Terminal,
  FlaskConical,
  Database,
  Braces,
  Boxes,
  Server,
  Trophy,
  GitBranch,
} from "lucide-react";
import { siGithub, siX } from "simple-icons";
import Personal from "./Personal";
import Work, { demo, source } from "./Work";
import fallbackActivity from "./activity.json";

import {
  CursorFollower,
  Scrollbar,
  Aurora,
  SlideLinks,
  IconSwap,
  CopyMark,
  pointerQuery,
  useMediaQuery,
} from "./Interactions";
import "./style.css";
import "./interactions.css";
const email = "devanshuverma372@gmail.com";
const github = "https://github.com/DeV-433";
const socials = [
  ["GitHub", github, siGithub.path],
  [
    "LinkedIn",
    "https://www.linkedin.com/in/devanshu-verma-283b71324/",
    "M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2M4 9v11h3V9zm1.5-5a1.75 1.75 0 1 0 .01 3.5A1.75 1.75 0 0 0 5.5 4M10 9v11h3v-6c0-3 4-3 4 0v6h3v-7c0-5-5-5-7-2.7V9Z",
  ],
  ["X", "https://x.com/devanshu71", siX.path],
];
function Socials({ includeEmail = true }) {
  return (
    <div className="socials">
      {socials.map(([name, url, path]) => (
        <a
          key={name}
          href={url}
          aria-label={name}
          target="_blank"
          rel="noreferrer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fillRule="evenodd" fill="currentColor" d={path} />
          </svg>
        </a>
      ))}
      {includeEmail && (
        <a href={"mailto:" + email} aria-label="Email">
          <Mail />
        </a>
      )}
    </div>
  );
}
const sections = ["About", "Skills", "Work", "Journey", "Activity", "Contact"];
function Status({ href }) {
  return (
    <a className="status" href={href}>
      <i />
      Open to internships
    </a>
  );
}
function Theme({ night, toggle }) {
  return (
    <button
      className="theme"
      aria-pressed={night}
      aria-label="Dark mode"
      title={night ? "Light mode" : "Dark mode"}
      onClick={toggle}
    >
      <span className="theme-knob" aria-hidden="true" />
      <Sun size={17} />
      <Moon size={17} />
    </button>
  );
}
function Header({ night, toggle, recruiter, menuOpen, setMenuOpen }) {
  const [stuck, stick] = useState(false);
  const headerRef = useRef(null),
    nav = useRef(null),
    menu = useRef(null);
  const [active, setActive] = useState("");
  const open = !recruiter && menuOpen;
  useEffect(() => {
    const targets = recruiter
      ? []
      : sections
          .map((label) => document.getElementById(label.toLowerCase()))
          .filter(Boolean);
    let stops = [],
      limit = 1,
      vh = innerHeight,
      frame = 0,
      measureFrame = 0,
      lastActive = "",
      solid = false;
    stick(false);
    setActive("");
    function update() {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const progress = Math.min(y / limit, 1);
      if (solid !== y > 4) {
        solid = y > 4;
        stick(solid);
      }
      const current =
        targets[
          progress >= 0.999
            ? targets.length - 1
            : stops.findLastIndex((top) => top <= y + vh * 0.34)
        ]?.id || "";
      if (current !== lastActive) {
        lastActive = current;
        setActive(current);
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      measureFrame = 0;
      vh = innerHeight;
      limit = Math.max(1, document.documentElement.scrollHeight - vh);
      stops = targets.map((item) => item.offsetTop);
      schedule();
    }
    function scheduleMeasure() {
      if (!measureFrame) measureFrame = requestAnimationFrame(measure);
    }
    const sizes = new ResizeObserver(scheduleMeasure);
    sizes.observe(document.body);
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measureFrame);
      sizes.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, [recruiter]);
  useEffect(() => {
    if (recruiter) setMenuOpen(false);
  }, [recruiter, setMenuOpen]);
  useEffect(() => {
    const mobile = matchMedia("(max-width: 1020px)");
    const onResize = () => {
      if (!mobile.matches) setMenuOpen(false);
    };
    mobile.addEventListener("change", onResize);
    return () => mobile.removeEventListener("change", onResize);
  }, [setMenuOpen]);
  const mobileNav = useMediaQuery("(max-width: 1020px)");
  useEffect(() => {
    document.documentElement.toggleAttribute("data-menu-open", open);
    if (!open)
      return () => document.documentElement.removeAttribute("data-menu-open");
    nav.current?.querySelector("a")?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menu.current?.focus();
        return;
      }
      if (e.key === "Tab" && headerRef.current) {
        const focusables = [
          ...headerRef.current.querySelectorAll(
            "a[href], button:not([disabled])",
          ),
        ].filter((el) => el.getClientRects().length > 0);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.removeAttribute("data-menu-open");
    };
  }, [open, setMenuOpen]);
  return (
    <>
      <div
        className={"header-blur" + (stuck && !open ? " active" : "")}
        aria-hidden="true"
      >
        <i />
        <i />
        <i />
        <i />
      </div>
      <header
        ref={headerRef}
        className={(stuck ? "solid" : "") + (open ? " open" : "")}
      >
        <a
          className="logo"
          inert={recruiter}
          href="#home"
          aria-label="Home"
          onClick={() => setMenuOpen(false)}
        >
          <Mark />
        </a>
        {!recruiter && (
          <nav
            id="primary-nav"
            aria-label="Primary"
            className={open ? "open" : ""}
            ref={nav}
            inert={mobileNav && !open}
            onClick={(e) => {
              if (mobileNav && e.target === e.currentTarget) setMenuOpen(false);
            }}
          >
            <SlideLinks
              active={active}
              labels={sections}
              close={() => setMenuOpen(false)}
            />
          </nav>
        )}
        <div className="tools">
          {!recruiter && (
            <button
              className="menu"
              ref={menu}
              aria-label={open ? "Close menu" : "Menu"}
              aria-controls="primary-nav"
              aria-expanded={open}
              onClick={() => setMenuOpen(!open)}
            >
              <IconSwap active={open} first={<Menu />} second={<X />} />
            </button>
          )}
          <a
            href={recruiter ? "#home" : "#recruiter"}
            className="mode"
            onClick={() => setMenuOpen(false)}
          >
            {recruiter ? (
              <>
                <ArrowLeft size={16} /> Back to portfolio
              </>
            ) : (
              <>
                <BriefcaseBusiness size={16} /> Recruiter view
              </>
            )}
          </a>
          <Theme night={night} toggle={toggle} />
        </div>
      </header>
    </>
  );
}
function Hero({ activity }) {
  return (
    <section id="home">
      <Aurora />
      <div className="intro">
        <Status href="#contact" />
        <h1>
          <Name />
        </h1>
        <p>
          AI engineer focused on retrieval,
          <br />
          agents and backend systems.
        </p>
        <div className="actions">
          <a className="btn" href="#about">
            Explore <ArrowDown size={18} />
          </a>
          <a
            className="btn ghost"
            href="./my_resume.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Résumé <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
      <Personal activity={activity} />
      <div className="base">
        <Socials />
      </div>
    </section>
  );
}
const notes = [
  [
    "Retrieval",
    "A search for “sign in” should still find a function named authenticate. That gap between the words we use and the code we write is what drew me to semantic search.",
  ],
  [
    "Agents",
    "When an agent reads a repository, every tool call costs time. In Codrix I capped the loop at six rounds so a question can’t send it searching indefinitely.",
  ],
  [
    "Reliability",
    "A slow model shouldn’t leave someone staring at a frozen page. I stream progress from Go, retry temporary failures, and switch providers if the primary model stays unavailable.",
  ],
];
function About() {
  const [i, set] = useState(0);
  return (
    <section id="about" className="block">
      <div className="label">01　/　About me</div>
      <div className="columns">
        <div>
          <h2>Hi, I’m Devanshu.</h2>
          <p>
            I’m a B.Tech student at IIIT Naya Raipur, studying Data Science and
            Artificial Intelligence. I spend a lot of time thinking about what
            happens between asking an AI a question and getting a useful answer.
          </p>
          <p className="small">
            My coursework in algorithms, machine learning and databases comes
            together in Codrix.ai. Building it has taken me from parsing syntax
            trees to running a streaming API on AWS.
          </p>
          <div className="facts">
            <a
              href="https://www.openstreetmap.org/search?query=Raipur%2C%20India"
              target="_blank"
              rel="noreferrer"
            >
              <MapPin />
              Raipur, India
            </a>
            <a href="#journey">
              <GraduationCap />
              May 2028 · 8.67/10
            </a>
          </div>
        </div>
        <article className="notebook">
          <div className="terminal">
            <Terminal />
            field-notes.md<span aria-hidden="true">● ● ●</span>
          </div>
          <div className="tabs">
            {notes.map(([name], j) => (
              <button key={name} aria-pressed={i === j} onClick={() => set(j)}>
                {name}
              </button>
            ))}
          </div>
          <div className="panes" aria-live="polite">
            {notes.map(([label, text], j) => (
              <p key={label} aria-hidden={i !== j}>
                {text}
              </p>
            ))}
          </div>
          <button onClick={() => set((i + 1) % notes.length)}>
            Next note <ChevronRight size={16} />
          </button>
        </article>
      </div>
    </section>
  );
}
const groups = [
  ["Languages", Braces, "Python|C++|Go|Java|SQL"],
  ["AI & ML", FlaskConical, "RAG|LLMs|AI agents|PyTorch|TensorFlow"],
  [
    "Frameworks",
    Boxes,
    "FastAPI|React|Node.js|LangChain|LangGraph|Pydantic AI",
  ],
  ["Data", Database, "MySQL|Neo4j|ChromaDB|Pinecone|FAISS"],
  ["Tools & cloud", Server, "Git|Docker|AWS|VS Code|Arduino IDE"],
];
const descriptions = [
  "Scripting, model experiments and data pipelines",
  "Algorithms and memory-conscious programming",
  "Concurrent HTTP services and progress streams",
  "Object-oriented application development",
  "Queries, joins and aggregations",
  "Retrieve evidence before generating an answer",
  "Language models for reasoning over code",
  "Tool selection and bounded reasoning loops",
  "Neural network research and training",
  "Building and training machine learning models",
  "Typed Python APIs",
  "Interactive web interfaces",
  "JavaScript services and code indexing",
  "Connecting models, retrievers and tools",
  "Stateful workflows for agents",
  "Typed inputs and structured agent responses",
  "Relational data and transactions",
  "Traversing relationships in graphs",
  "Local vector search",
  "Managed vector indexes",
  "Similarity search across dense vectors",
  "Branching and version control",
  "Packaging services into containers",
  "EC2 hosting and Bedrock inference",
  "Editing and debugging code",
  "Writing and uploading microcontroller sketches",
];
const inventory = groups.flatMap(([name, Icon, items], group) =>
  items.split("|").map((item) => ({ name, Icon, item, group })),
);
const groupedInventory = groups.map(([name, Icon], group) => ({
  name,
  Icon,
  items: inventory
    .map((skill, index) => ({ ...skill, index }))
    .filter((skill) => skill.group === group),
}));
function Skills() {
  const [selected, pick] = useState(0);
  const [preview, show] = useState(null);
  const readout = useRef(null);
  const stacked = useMediaQuery("(max-width: 1020px)");
  const [inline, setInline] = useState(false);
  function selectSkill(index) {
    // When the summary has scrolled behind the header, keep feedback near the tap.
    setInline(stacked && readout.current.getBoundingClientRect().top < 88);
    pick(index);
  }
  const current = preview ?? selected;
  const { name, item, Icon } = inventory[current];
  return (
    <section id="skills" className="block">
      <div className="label">02　/　Technical skills</div>
      <div className="columns">
        <div>
          <h2>Tech stack</h2>
          <p>Select a technology to see how I use it.</p>
          <div className="readout" ref={readout}>
            <div key={current} aria-live="polite" aria-atomic="true">
              <small>
                <Icon size={18} />
                {name}
              </small>
              <h3>{item}</h3>
              <p>{descriptions[current]}</p>
            </div>
            <button
              aria-label="Pick a random skill"
              title="Random skill"
              onClick={() =>
                selectSkill(
                  (selected +
                    1 +
                    Math.floor(Math.random() * (inventory.length - 1))) %
                    inventory.length,
                )
              }
            >
              <Shuffle size={20} />
            </button>
          </div>
        </div>
        <div className="keys">
          {groupedInventory.map(({ name, Icon, items }, group) => (
            <div key={name}>
              <strong>
                <Icon size={16} />
                {name}
              </strong>
              <div>
                {items.map((skill) => (
                  <button
                    key={skill.index}
                    aria-pressed={selected === skill.index}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") show(skill.index);
                    }}
                    onPointerLeave={() => show(null)}
                    onFocus={() => show(skill.index)}
                    onBlur={() => show(null)}
                    onClick={() => selectSkill(skill.index)}
                  >
                    {skill.item}
                  </button>
                ))}
              </div>
              {stacked && inline && inventory[selected].group === group && (
                <p className="skill-description" aria-hidden="true">
                  {descriptions[selected]}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
const milestones = [
  [
    GraduationCap,
    "IIIT Naya Raipur",
    "B.Tech · Expected May 2028",
    "My degree spans statistical analysis, machine learning, databases and reinforcement learning. I’m currently at 8.67/10.",
  ],
  [
    Trophy,
    "AI for Bharat",
    "Amazon Web Services · Prototype phase",
    "Our team advanced to the prototype submission phase of Amazon’s AI for Bharat Hackathon. We presented Codrix.ai using AWS Bedrock, EC2 and the Converse API.",
  ],
  [
    GitBranch,
    "Codrix.ai",
    "Code intelligence · Engineering",
    "I built contextplus to index 36 programming languages, connected retrieval to an agent and added editable diagrams so developers could trace a code path visually.",
  ],
];
function Journey() {
  const [i, set] = useState(1);
  const [Icon, , tag, story] = milestones[i];
  return (
    <section id="journey" className="block">
      <div className="label">04　/　Journey</div>
      <h2>Milestones</h2>
      <div className="trail">
        {milestones.map(([Glyph, name], j) => (
          <button key={name} aria-pressed={j === i} onClick={() => set(j)}>
            <Glyph />
            {name}
          </button>
        ))}
      </div>
      <article aria-live="polite">
        <Icon size={42} />
        <div key={i}>
          <strong>{tag}</strong>
          <p>{story}</p>
        </div>
      </article>
    </section>
  );
}
const calendarDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const formatDate = (date) => calendarDate.format(new Date(date + "T00:00:00Z"));
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
function isValidActivity(data) {
  return (
    data &&
    typeof data.total === "number" &&
    Number.isFinite(data.total) &&
    data.total >= 0 &&
    Array.isArray(data.days) &&
    data.days.length >= 365 &&
    data.days.every(
      (d) =>
        Array.isArray(d) &&
        typeof d[0] === "string" &&
        datePattern.test(d[0]) &&
        Number.isFinite(d[1]) &&
        d[1] >= 0 &&
        Number.isInteger(d[2]) &&
        d[2] >= 0 &&
        d[2] <= 4,
    )
  );
}
const Calendar = memo(function Calendar({ activity }) {
  const { days, total } = activity;
  const [selectedDate, selectDate] = useState(null);
  const { dayMap, months, through, cells } = useMemo(() => {
    const map = new Map();
    const labels = [];
    for (let i = 0; i < days.length; i++) {
      const entry = days[i];
      map.set(entry[0], i);
      if (entry[0].endsWith("-01") && i < days.length - 16) {
        labels.push({
          date: entry[0],
          col: Math.floor(i / 7) + 1,
          label: formatDate(entry[0]).split(" ")[1],
        });
      }
    }
    return {
      dayMap: map,
      // Keep the year grid stable as the pointer moves between days.
      cells: days.map(([date, , level]) => (
        <i key={date} data-date={date} className={"lv" + level} />
      )),
      months: labels,
      through: formatDate(days.at(-1)[0]),
    };
  }, [days]);
  const index = dayMap.get(selectedDate);
  const day = days[index];
  const grid = useRef(null);
  const keyboard = useRef(false);
  useLayoutEffect(() => {
    if (index === undefined) return;
    const cell = grid.current.children[index];
    cell.classList.add("chosen");
    if (keyboard.current) {
      cell.scrollIntoView({
        block: "nearest",
        inline: "nearest",
        behavior: "instant",
      });
    }
    return () => cell.classList.remove("chosen");
  }, [index, days]);
  const select = (entry) => selectDate(entry ? entry[0] : null);
  const weeks = Math.ceil(days.length / 7);
  const caption = day
    ? day[1] +
      " contribution" +
      (day[1] === 1 ? "" : "s") +
      " · " +
      formatDate(day[0])
    : "Through " + through;
  return (
    <div className="calendar">
      <div className="line">
        <strong>GitHub activity</strong>
        <a href={github} target="_blank" rel="noreferrer">
          DeV-433 <ArrowUpRight size={15} />
        </a>
      </div>
      <div
        className="graph"
        role="group"
        style={{ "--weeks": weeks }}
        onMouseLeave={() => select(null)}
        onBlur={() => select(null)}
        onPointerOver={() => {
          keyboard.current = false;
        }}
        onKeyDown={(e) => {
          keyboard.current = true;
          if (e.key === "Home") {
            e.preventDefault();
            select(days[0]);
            return;
          }
          if (e.key === "End") {
            e.preventDefault();
            select(days[days.length - 1]);
            return;
          }
          const delta = {
            ArrowRight: 7,
            ArrowLeft: -7,
            ArrowUp: -1,
            ArrowDown: 1,
          }[e.key];
          if (delta) {
            e.preventDefault();
            const current = index ?? days.length - 1;
            select(
              days[Math.min(days.length - 1, Math.max(0, current + delta))],
            );
          }
        }}
        tabIndex={0}
        aria-label={
          total + " contributions. Use arrow keys to inspect daily activity."
        }
      >
        <div className="year">
          <div className="months">
            {months.map((m) => (
              <span style={{ gridColumn: m.col }} key={m.date}>
                {m.label}
              </span>
            ))}
          </div>
          <div
            className="heatmap"
            ref={grid}
            onPointerOver={(e) => {
              const date = e.target?.dataset?.date;
              if (date) selectDate(date);
            }}
            onClick={(e) => {
              const date = e.target?.dataset?.date;
              if (date) selectDate(date);
            }}
          >
            {cells}
          </div>
        </div>
      </div>
      <div className="line">
        <span>{total} contributions</span>
        <span className="legend" aria-hidden="true">
          Less <i />
          <i className="lv1" />
          <i className="lv2" />
          <i className="lv3" />
          <i className="lv4" /> More
        </span>
        <span aria-live="polite">{caption}</span>
      </div>
    </div>
  );
});
function Activity({ activity }) {
  return (
    <section className="block" id="activity">
      <div className="label">05　/　Activity</div>
      <h2>A year in code</h2>
      <Calendar activity={activity} />
    </section>
  );
}
function Email({ icon = false }) {
  const [copied, set] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="email" data-copied={copied}>
      <a href={"mailto:" + email}>
        {icon && <Mail size={17} />}
        {email}
      </a>
      <button
        aria-label="Copy email"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            set(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => set(false), 1600);
          } catch {
            location.href = "mailto:" + email;
          }
        }}
      >
        <CopyMark copied={copied} />
      </button>
      <span role="status">{copied ? "Copied" : ""}</span>
    </div>
  );
}
function Contact() {
  return (
    <footer id="contact">
      <Currents />
      <div className="label">06　/　Contact</div>
      <h2>Let’s talk.</h2>
      <Email />
      <div className="foot">
        <Status href={"mailto:" + email} />
        <Socials />
        <a href="#recruiter">Recruiter view ↗</a>
        <a href="./my_resume.pdf" target="_blank" rel="noreferrer">
          Résumé ↗
        </a>
        <a
          href="https://leetcode.com/u/DevanshuV79"
          target="_blank"
          rel="noreferrer"
        >
          LeetCode ↗
        </a>
        <a href="#home">
          Back to top <ArrowUp size={17} />
        </a>
      </div>
      <div className="signature" aria-hidden="true">
        Devanshu Verma
      </div>
    </footer>
  );
}
function Recruiter({ activity }) {
  const mobile = useMediaQuery("(max-width: 720px)");
  const leetcode = (
    <a
      href="https://leetcode.com/u/DevanshuV79"
      target="_blank"
      rel="noreferrer"
    >
      LeetCode ↗
    </a>
  );
  const project = (
    <section>
      <h2>Selected project</h2>
      <strong>Codrix.ai · Code intelligence</strong>
      <p>
        Built a code index for 36 languages using tree-sitter and Jina
        embeddings. Developed a retrieval agent on Amazon Bedrock, a Go
        streaming API on EC2, and a tool for generating editable architecture,
        sequence and ER diagrams.
      </p>
      <div className="links">
        <a href={demo} target="_blank" rel="noreferrer">
          Live demo ↗
        </a>
        <a href={source} target="_blank" rel="noreferrer">
          Source code ↗
        </a>
      </div>
    </section>
  );
  return (
    <article className="profile">
      <div className="line identity">
        <div>
          <h1>Devanshu Verma</h1>
          <p>AI Engineer · Raipur, India</p>
        </div>
        {!mobile && <Socials />}
      </div>
      <p className="summary">
        I build retrieval systems, AI agents and backend services. I am seeking
        an internship in AI or software engineering.
      </p>
      <div className="actions">
        <a
          className="btn"
          href="./my_resume.pdf"
          target="_blank"
          rel="noreferrer"
        >
          <FileText size={16} />
          View résumé
        </a>
        {mobile && <Socials includeEmail={false} />}
        <Email icon={mobile} />
        {!mobile && leetcode}
      </div>
      <div className="brief">
        {mobile && project}
        <section>
          <h2>Education</h2>
          <strong>IIIT Naya Raipur</strong>
          <p>
            B.Tech, Data Science & Artificial Intelligence
            <br />
            Expected May 2028 · CGPA 8.67/10
          </p>
        </section>
        <section>
          <h2>Achievement</h2>
          <strong>Amazon’s AI for Bharat Hackathon</strong>
          <p>
            Advanced to the prototype submission phase with Codrix.ai on AWS.
          </p>
        </section>
        {!mobile && project}
        <section className="profile-skills">
          <div className="line">
            <h2>Technical skills</h2>
            {mobile && leetcode}
          </div>
          {groups.map(([name, , items]) => (
            <p key={name}>
              <strong>{name}</strong> <span>{items.split("|").join(", ")}</span>
            </p>
          ))}
        </section>
      </div>
      <Calendar activity={activity} />
    </article>
  );
}
// Observe individual rows so tall sections still unfold progressively on phones.
function observeReveals() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let previousY = scrollY;
  const observer = new IntersectionObserver((entries) => {
    const movingUp = scrollY < previousY;
    previousY = scrollY;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      // Skip entrances above the viewport when arriving via a deep link.
      if (!isIntersecting && boundingClientRect.bottom > 0) continue;
      target.dataset.reveal =
        movingUp || boundingClientRect.top < 0 ? "done" : "visible";
      observer.unobserve(target);
    }
  });
  function finish(event) {
    if (
      event.target.dataset.reveal === "visible" &&
      event.animationName === "unfold"
    ) {
      event.target.dataset.reveal = "done";
    }
  }
  document.addEventListener("animationend", finish);
  document.addEventListener("animationcancel", finish);
  const groups = [
    [0, ".label"],
    [70, "h2"],
    [
      130,
      ".columns > :first-child > p:first-of-type, .trail, .calendar > .line:first-child, footer > .email",
    ],
    [
      190,
      ".columns > :first-child > p + p, .notebook, .panel, .readout, #journey article, .graph",
    ],
    [
      250,
      ".facts, .columns .actions, .calendar > .line:last-child, .foot, .signature",
    ],
  ];
  function watch(element, delay) {
    element.style.setProperty("--delay", delay + "ms");
    element.dataset.reveal = "waiting";
    observer.observe(element);
  }
  for (const section of document.querySelectorAll(".block, footer")) {
    for (const [delay, selector] of groups) {
      section.querySelectorAll(selector).forEach((el) => watch(el, delay));
    }
    section
      .querySelectorAll(".keys > div")
      .forEach((row, i) => watch(row, 100 + i * 60));
  }
  return () => {
    observer.disconnect();
    document.removeEventListener("animationend", finish);
    document.removeEventListener("animationcancel", finish);
  };
}

function readStoredTheme() {
  try {
    return localStorage.getItem("valley-theme");
  } catch {
    return null;
  }
}
function writeStoredTheme(value) {
  try {
    localStorage.setItem("valley-theme", value);
  } catch {}
}
function App() {
  const [welcome, setWelcome] = useState(firstLanding);
  const [menuOpen, setMenuOpen] = useState(false);
  const customCursor = useMediaQuery(pointerQuery);
  const finePointer = useMediaQuery("(min-width: 721px) and (pointer: fine)");
  const [liveActivity, setActivity] = useState(fallbackActivity);
  const [recruiter, route] = useState(location.hash === "#recruiter");
  const [theme, set] = useState(readStoredTheme);
  const night = theme ? theme === "dark" : recruiter;
  const nightRef = useRef(night);
  nightRef.current = night;
  const themeTransition = useRef(0);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", night);
  }, [night]);
  const toggle = () => {
    const value = nightRef.current ? "light" : "dark";
    nightRef.current = value === "dark";
    writeStoredTheme(value);
    const root = document.documentElement;
    const id = ++themeTransition.current;
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      delete root.dataset.themeSwap;
      delete root.dataset.themeDir;
      set(value);
      return;
    }
    try {
      root.dataset.themeDir = value === "dark" ? "down" : "up";
      const transition = document.startViewTransition(() => {
        root.dataset.themeSwap = "";
        flushSync(() => set(value));
      });
      transition.ready.catch(() => {});
      transition.finished
        .catch(() => {})
        .finally(() => {
          if (themeTransition.current === id) {
            delete root.dataset.themeSwap;
            delete root.dataset.themeDir;
          }
        });
    } catch {
      delete root.dataset.themeSwap;
      delete root.dataset.themeDir;
      set(value);
    }
  };
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/activity", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isValidActivity(data)) setActivity(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const change = () => route(location.hash === "#recruiter");
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title =
      "Devanshu Verma · " + (recruiter ? "Recruiter overview" : "AI Engineer");
    if (recruiter || !location.hash || location.hash === "#home")
      window.scrollTo({ top: 0, behavior: "instant" });
    else
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    if (recruiter) return;
    return observeReveals();
  }, [recruiter]);
  return (
    <>
      {welcome && <Welcome finish={setWelcome} />}
      <div className={"app" + (night ? " dark" : "")} inert={welcome}>
        <a className="skip-link" href={recruiter ? "#main" : "#home"}>
          Skip to content
        </a>
        {!welcome && finePointer && <Scrollbar />}
        <Header {...{ night, toggle, recruiter, menuOpen, setMenuOpen }} />
        {!recruiter && !welcome && customCursor && <CursorFollower />}
        <div className="page-content" inert={menuOpen && !recruiter}>
          <main id="main">
            {recruiter ? (
              <Recruiter activity={liveActivity} />
            ) : (
              <>
                <Hero activity={liveActivity} />
                <About />
                <Skills />
                <Work />
                <Journey />
                <Activity activity={liveActivity} />
              </>
            )}
          </main>
          {!recruiter && <Contact />}
        </div>
      </div>
    </>
  );
}
// Preserve links shared before the move to hash-based navigation.
const url = new URL(location.href);
if (
  url.searchParams.get("view") === "recruiter" ||
  url.hash.startsWith("#r-")
) {
  url.searchParams.delete("view");
  url.hash = "recruiter";
  history.replaceState(history.state, "", url);
} else if (url.hash === "#stack") {
  url.hash = "skills";
  history.replaceState(history.state, "", url);
}

createRoot(document.getElementById("root")).render(<App />);
