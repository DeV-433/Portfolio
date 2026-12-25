import { useLayoutEffect, useRef } from "react";
import "./welcome.css";

const visitKey = "seaside-intro-seen";
const currentPaths = Array.from({ length: 22 }, (_, i) => (
  <path
    key={i}
    d={`M-10 ${150 + i * 14} C330 ${-190 + i * 29} 560 ${620 - i * 15} 850 ${300 + i * 6} S1250 ${-40 + i * 21} 1460 ${110 + i * 16}`}
  />
));

export function firstLanding() {
  if (
    (location.hash && location.hash !== "#home") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return false;
  if (new URLSearchParams(location.search).get("intro") === "replay")
    return true;
  try {
    return !localStorage.getItem(visitKey);
  } catch {
    return false;
  }
}

export function Mark() {
  return (
    <svg viewBox="0 0 64 36" width="54" fill="currentColor" aria-hidden="true">
      <path
        pathLength="1"
        fillRule="evenodd"
        d="M7 4H20C39 4 33 32 14 32H1ZM14 11L11 25H15C24 25 27 11 19 11Z"
      />
      <path pathLength="1" d="M29 4H38L40 23L51 4H61L43 32H34Z" />
    </svg>
  );
}

export function Name() {
  return (
    <>
      <span>Devanshu</span> <span>Verma</span>
    </>
  );
}

export default function Welcome({ finish }) {
  const name = useRef(null);
  const percent = useRef(null);
  useLayoutEffect(() => {
    document.documentElement.dataset.welcome = "";
    try {
      localStorage.setItem(visitKey, "1");
    } catch {}
    const target = document.querySelector(".intro h1");
    const layer = name.current;
    let measureFrame = 0;
    const position = () => {
      // Batch all layout reads before writing styles to avoid forced reflows.
      const fontSize = getComputedStyle(target).fontSize;
      const bounds = target.getBoundingClientRect();
      const lines = [
        target.children[0].getBoundingClientRect(),
        target.children[1].getBoundingClientRect(),
      ];
      const scale = Math.min(
        1.24,
        (innerWidth * 0.84) / lines[0].width,
        (innerHeight * 0.52) / bounds.height,
      );
      layer.style.fontSize = fontSize;
      for (let i = 0; i < 2; i++) {
        const line = lines[i];
        const text = layer.children[i];
        text.style.left = line.left + "px";
        text.style.top = line.top + "px";
        text.style.setProperty(
          "--from-x",
          (innerWidth - line.width * scale) / 2 - line.left + "px",
        );
        text.style.setProperty(
          "--from-y",
          innerHeight * 0.47 + (i - 1) * line.height * scale - line.top + "px",
        );
        text.style.setProperty("--from-scale", scale);
      }
    };
    const schedulePosition = () => {
      if (measureFrame) return;
      measureFrame = requestAnimationFrame(() => {
        measureFrame = 0;
        position();
      });
    };
    position();
    const observer = new ResizeObserver(schedulePosition);
    observer.observe(target);
    observer.observe(target.firstElementChild);
    window.addEventListener("resize", schedulePosition);
    const skip = () => finish(false);
    const onKey = (e) => {
      if (["Shift", "Control", "Alt", "Meta", "Tab"].includes(e.key)) return;
      skip();
    };
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => {
      if (reduced.matches) skip();
    };
    const timer = setTimeout(skip, 1500);
    const begin = performance.now();
    let frame;
    let lastValue = 0;
    const percentText = percent.current?.firstChild;
    function count(now) {
      const progress = Math.min(1, Math.max(0, (now - begin) / 950));
      const value = Math.floor(100 * progress);
      if (value !== lastValue && percentText) {
        lastValue = value;
        percentText.nodeValue = String(value).padStart(3, "0");
      }
      if (progress < 1) frame = requestAnimationFrame(count);
    }
    frame = requestAnimationFrame(count);
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", skip);
    reduced.addEventListener("change", onMotion);
    return () => {
      delete document.documentElement.dataset.welcome;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      if (measureFrame) cancelAnimationFrame(measureFrame);
      observer.disconnect();
      window.removeEventListener("resize", schedulePosition);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", skip);
      reduced.removeEventListener("change", onMotion);
    };
  }, [finish]);
  return (
    <div className="welcome" aria-hidden="true" onClick={() => finish(false)}>
      <div className="curtain">
        <div className="curtain-stage">
          <svg
            className="currents"
            viewBox="0 0 1440 540"
            preserveAspectRatio="none"
          >
            {currentPaths}
          </svg>
          <div className="opening-name" ref={name}>
            <span>
              <b>
                <i>Devanshu</i>
              </b>
            </span>{" "}
            <span>
              <b>
                <i>Verma</i>
              </b>
            </span>
          </div>
          <div className="meter">
            <i />
            <span ref={percent}>000</span>%
          </div>
        </div>
      </div>
    </div>
  );
}
