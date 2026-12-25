import { lazy, Suspense, useEffect, useState, useRef } from "react";
import {
  FolderGit2,
  MessagesSquare,
  Workflow,
  ArrowUpRight,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import aurora from "./aurora.json";
const loadMeshGradient = () =>
  import("@paper-design/shaders-react").then((m) => ({
    default: m.MeshGradient,
  }));
const MeshGradient = lazy(loadMeshGradient);
export const source = "https://github.com/sreenivasivbieb/Team_Tajmahal";
export const demo = "https://teamtajmahal.vercel.app/";
const steps = [
  [
    FolderGit2,
    "Index a repository",
    "My contextplus engine parses code in 36 languages with tree-sitter. Jina embeddings let you search for a concept even when you don’t know the function name.",
    "tree-sitter · Jina AI · Node.js",
  ],
  [
    MessagesSquare,
    "Ask a question",
    "An agent on Amazon Bedrock can make up to six rounds of tool calls to trace an answer through the code. A Go service streams its progress as it works.",
    "Go · Server-Sent Events · Bedrock",
  ],
  [
    Workflow,
    "Draw the architecture",
    "Turn a prompt into an architecture, sequence, or entity relationship diagram. Ask for changes in plain English as you explore the system.",
    "React · LLM inference · AWS EC2",
  ],
];
export default function Work({ night }) {
  const [index, set] = useState(0);
  const [Icon, title, body, tags] = steps[index];
  const panel = useRef();
  const visible = useInView(panel);
  const near = useInView(panel, { once: true, margin: "400px" });
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(false);
  useEffect(() => {
    if (near) {
      setReady(true);
      setWebgl(!!document.createElement("canvas").getContext("webgl2"));
      return;
    }
    let idle;
    const timer = setTimeout(() => {
      const warm = () => {
        loadMeshGradient().then(() => {
          setReady(true);
          setWebgl(!!document.createElement("canvas").getContext("webgl2"));
        });
      };
      idle = window.requestIdleCallback
        ? requestIdleCallback(warm, { timeout: 2000 })
        : setTimeout(warm, 200);
    }, 1700);
    return () => {
      clearTimeout(timer);
      if (idle) {
        window.cancelIdleCallback
          ? cancelIdleCallback(idle)
          : clearTimeout(idle);
      }
    };
  }, [near]);
  return (
    <section id="work" className="block">
      <div className="label">03　/　Featured project</div>
      <div className="columns">
        <div>
          <h2>Codrix.ai</h2>
          <p>
            Where does a request go after it hits the API? I built Codrix to
            answer questions like that straight from a GitHub repository.
          </p>
          <p className="small">
            Built for Amazon’s AI for Bharat Hackathon, where we advanced to the
            prototype phase.
          </p>
          <div className="actions">
            <a className="btn" href={demo} target="_blank" rel="noreferrer">
              Live demo <ArrowUpRight size={18} />
            </a>
            <a
              className="source"
              href={source}
              target="_blank"
              rel="noreferrer"
            >
              Source code <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <div className="panel" ref={panel}>
          {ready && webgl && (
            <Suspense fallback={null}>
              <MeshGradient
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                }}
                colors={night ? aurora.colors.slice(0, 3) : aurora.colors}
                speed={visible && !reduced ? aurora.speed : 0}
              />
            </Suspense>
          )}
          <div className="card">
            <div className="steps">
              {steps.map((s, i) => (
                <button
                  key={i}
                  aria-label={s[1]}
                  aria-pressed={i === index}
                  onClick={() => set(i)}
                >
                  {["Index", "Ask", "Visualize"][i]}
                </button>
              ))}
            </div>
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              aria-live="polite"
            >
              <Icon size={32} />
              <h3>{title}</h3>
              <p>{body}</p>
              <strong>{tags}</strong>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
