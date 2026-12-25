import { useEffect, useRef, useState } from "react";
import { motion, useSpring } from "motion/react";
import preset from "./aurora.json";
import "./icon-swap.css";

// Project the five Aurora stops onto a static CSS surface. The hero has no render loop.
const mesh = preset.colors
  .map((color, i) => {
    const [x, y] = preset.offsets[i];
    return (
      "radial-gradient(ellipse at " +
      (50 + 100 * x) +
      "% " +
      (50 + 100 * y) +
      "%, " +
      color +
      " 0%, transparent 46%)"
    );
  })
  .join(",");
export function Aurora() {
  return (
    <div
      className="aurora"
      style={{ backgroundImage: mesh }}
      aria-hidden="true"
    />
  );
}

// Hover.dev Slide Tabs, adapted for anchors, scroll-spy state and keyboard focus.
export function SlideLinks({ active, labels, close }) {
  const track = useRef(null);
  const [position, set] = useState({ left: 0, width: 0, opacity: 0 });
  function moveTo(link) {
    if (!link) return set((p) => ({ ...p, opacity: 0 }));
    set({ left: link.offsetLeft, width: link.offsetWidth, opacity: 1 });
  }
  const settle = () =>
    moveTo(track.current?.querySelector('[aria-current="location"]'));
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const mobile = matchMedia("(max-width: 1020px)");
    let observer;
    function sync() {
      observer?.disconnect();
      if (mobile.matches) return;
      settle();
      observer = new ResizeObserver(settle);
      observer.observe(el);
    }
    sync();
    mobile.addEventListener("change", sync);
    return () => {
      observer?.disconnect();
      mobile.removeEventListener("change", sync);
    };
  }, [active]);
  return (
    <div
      className="slide-links"
      ref={track}
      onMouseLeave={settle}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) settle();
      }}
    >
      {labels.map((label) => (
        <a
          href={"#" + label.toLowerCase()}
          key={label}
          aria-current={active === label.toLowerCase() ? "location" : undefined}
          onFocus={(e) => moveTo(e.currentTarget)}
          onMouseEnter={(e) => moveTo(e.currentTarget)}
          onClick={() => {
            moveTo(null);
            close();
          }}
        >
          {label}
        </a>
      ))}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={position}
        transition={{ type: "spring", stiffness: 440, damping: 34 }}
      />
    </div>
  );
}

export function IconSwap({ active, first, second }) {
  return (
    <span
      aria-hidden="true"
      className="t-icon-swap"
      data-state={active ? "b" : "a"}
    >
      <span className="t-icon" data-icon="a">
        {first}
      </span>
      <span className="t-icon" data-icon="b">
        {second}
      </span>
    </span>
  );
}

export function CopyMark({ copied }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="copy-mark"
      aria-hidden="true"
    >
      <rect x="8" y="8" width="13" height="13" rx="3" />
      <path d="M15 5V4a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2h1" />
      <path
        pathLength="1"
        className="tick"
        d="m4 12 5 5L20 6"
        strokeDasharray="1"
        strokeDashoffset={copied ? 0 : 1}
      />
    </svg>
  );
}

const spring = { stiffness: 380, damping: 31, mass: 0.55 };

export function CursorFollower() {
  const ring = useRef(null);
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  useEffect(() => {
    const el = ring.current;
    const media = matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    function hide() {
      el.removeAttribute("data-visible");
      el.removeAttribute("data-down");
      delete document.documentElement.dataset.customCursor;
    }
    function move(event) {
      if (event.pointerType !== "mouse") return hide();
      if (!el.hasAttribute("data-visible")) {
        x.jump(event.clientX);
        y.jump(event.clientY);
        el.dataset.visible = "";
        document.documentElement.dataset.customCursor = "";
      } else {
        x.set(event.clientX);
        y.set(event.clientY);
      }
    }
    function over(event) {
      const hover = !!event.target.closest(
        "button, a, .bio-window, .heatmap i",
      );
      if (el.hasAttribute("data-hover") !== hover) {
        el.toggleAttribute("data-hover", hover);
      }
    }
    function press(event) {
      el.toggleAttribute("data-down", event.type === "pointerdown");
    }
    let controller;
    function sync() {
      controller?.abort();
      hide();
      if (!media.matches) return;
      controller = new AbortController();
      const options = { signal: controller.signal, passive: true };
      document.addEventListener("pointermove", move, options);
      document.addEventListener("pointerover", over, options);
      document.addEventListener("pointerdown", press, options);
      document.addEventListener("pointerup", press, options);
      document.addEventListener("pointercancel", hide, options);
      document.documentElement.addEventListener("pointerleave", hide, options);
      window.addEventListener("blur", hide, options);
    }
    sync();
    media.addEventListener("change", sync);
    return () => {
      controller?.abort();
      delete document.documentElement.dataset.customCursor;
      media.removeEventListener("change", sync);
    };
  }, [x, y]);
  return (
    <motion.div
      className="cursor-ring"
      aria-hidden="true"
      ref={ring}
      style={{ x, y }}
    />
  );
}
