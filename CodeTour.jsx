import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Layers,
  Cloud,
  RefreshCw,
  Waypoints,
  FileCode2,
  Radio,
  Monitor,
  Braces,
  Database,
  Workflow,
  Server,
} from "lucide-react";

// Pin the walkthrough to the revision the answers describe.
const revision =
  "https://github.com/sreenivasivbieb/Team_Tajmahal/blob/6a56902e0d3387b18ce7fdc7350fd7679d9cccb7/";
const examples = [
  {
    question: "What if Bedrock goes down?",
    path: [
      [Cloud, "Bedrock"],
      [RefreshCw, "Retry"],
      [Waypoints, "Groq"],
    ],
    answer:
      "Codrix retries temporary errors. If Bedrock still fails and a Groq key is configured, the Go backend sends the request to Groq.",
    file: "vyuha-ai/internal/api/llm.go#L53-L83",
  },
  {
    question: "How do updates reach the UI?",
    path: [
      [Server, "Go server"],
      [Radio, "SSE"],
      [Monitor, "Browser"],
    ],
    answer:
      "The Go server keeps an event stream open. It writes each update as JSON and flushes it immediately, so the browser can show progress.",
    file: "vyuha-ai/internal/api/sse.go#L82-L138",
  },
  {
    question: "How does code become searchable?",
    path: [
      [Braces, "Code"],
      [Workflow, "Jina AI"],
      [Database, "Vectors"],
    ],
    answer:
      "The indexing service sends batches of code to Jina AI. It puts the returned vectors back in input order so each one matches its source.",
    file: "contextplus/src/core/embeddings.ts#L100-L115",
  },
];
export default function CodeTour() {
  const [index, set] = useState(0);
  const { file } = examples[index];
  const move = (delta) =>
    set((i) => (i + delta + examples.length) % examples.length);
  return (
    <aside className="tour" aria-label="Codrix.ai code walkthrough">
      <div className="tour-title">
        <Layers size={21} />
        Codrix.ai<span>Code walkthrough</span>
      </div>
      <div className="tour-pages" aria-live="polite" aria-atomic="true">
        {examples.map(({ question, path, answer }, i) => (
          <div className="tour-page" key={question} aria-hidden={index !== i}>
            <h2>{question}</h2>
            <ol>
              {path.map(([Icon, label]) => (
                <li key={label}>
                  <Icon size={24} />
                  {label}
                </li>
              ))}
            </ol>
            <p>{answer}</p>
          </div>
        ))}
      </div>
      <div className="tour-controls">
        <a
          href={revision + file}
          target="_blank"
          rel="noreferrer"
          aria-label="Open source on GitHub"
        >
          <FileCode2 size={17} />
          {file.split("/").pop().split("#")[0]}
          <ArrowUpRight size={15} />
        </a>
        <button aria-label="Previous question" onClick={() => move(-1)}>
          <ArrowLeft size={17} />
        </button>
        <span>
          {index + 1} / {examples.length}
        </span>
        <button aria-label="Next question" onClick={() => move(1)}>
          <ArrowRight size={17} />
        </button>
      </div>
    </aside>
  );
}
