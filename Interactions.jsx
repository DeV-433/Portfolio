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

export const pointerQuery =
  "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)";

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && matchMedia(query).matches,
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

// Hover.dev Slide Tabs, adapted for anchors, scroll-spy state and keyboard focus.
export function SlideLinks({ active, labels, close }) {
  const track = useRef(null);
  const pinned = useRef(null);
  const hovered = useRef(null);
  const clearPin = useRef(null);
  const [position, set] = useState({ left: 0, width: 0, opacity: 0 });
  function moveTo(link) {
    set((prev) => {
      if (!link) return prev.opacity === 0 ? prev : { ...prev, opacity: 0 };
      const next = { left: link.offsetLeft, width: link.offsetWidth, opacity: 1 };
      return prev.left === next.left &&
        prev.width === next.width &&
        prev.opacity === next.opacity
        ? prev
        : next;
    });
  }
  const settle = () => {
    const el = track.current;
    if (!el) return;
    if (hovered.current && el.contains(hovered.current)) {
      moveTo(hovered.current);
      return;
    }
    const selector = pinned.current
      ? `a[href="#${pinned.current}"]`
      : '[aria-current="location"]';
    moveTo(el.querySelector(selector));
  };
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
  }, []);
  useEffect(() => {
    if (pinned.current && active === pinned.current) {
      pinned.current = null;
      clearTimeout(clearPin.current);
    }
    if (!matchMedia("(max-width: 1020px)").matches) settle();
  }, [active]);
  useEffect(() => () => clearTimeout(clearPin.current), []);
  return (
    <div
      className="slide-links"
      ref={track}
      onMouseLeave={() => {
        hovered.current = null;
        settle();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          hovered.current = null;
          settle();
        }
      }}
    >
      {labels.map((label) => {
        const id = label.toLowerCase();
        return (
          <a
            href={"#" + id}
            key={label}
            aria-current={active === id ? "location" : undefined}
            onFocus={(e) => {
              hovered.current = e.currentTarget;
              moveTo(e.currentTarget);
            }}
            onMouseEnter={(e) => {
              hovered.current = e.currentTarget;
              moveTo(e.currentTarget);
            }}
            onClick={(e) => {
              if (
                !matchMedia("(max-width: 1020px)").matches &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches
              ) {
                pinned.current = id;
                clearTimeout(clearPin.current);
                clearPin.current = setTimeout(() => {
                  pinned.current = null;
                  settle();
                }, 1000);
              }
              moveTo(e.currentTarget);
              close();
            }}
          >
            {label}
          </a>
        );
      })}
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
    const media = matchMedia(pointerQuery);
    function hide() {
      el.removeAttribute("data-visible");
      el.removeAttribute("data-hover");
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
      if (event.pointerType !== "mouse" || !el.hasAttribute("data-visible"))
        return;
      const hover = !!event.target?.closest?.(
        "button, a, .bio-window, .heatmap i",
      );
      if (el.hasAttribute("data-hover") !== hover) {
        el.toggleAttribute("data-hover", hover);
      }
    }
    function press(event) {
      if (event.pointerType !== "mouse") return;
      if (event.type === "pointerdown" && event.button !== 0) return;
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

// Desktop-only overlay scrollbar: reveals near the right edge and expands while hovered/dragged.
export function Scrollbar() {
  const rail = useRef(null);
  const thumb = useRef(null);
  useEffect(() => {
    const el = rail.current;
    const bar = thumb.current;
    if (!el || !bar) return;
    let frame = 0;
    let dragFrame = 0;
    let pendingScrollY = 0;
    let maxScroll = 0;
    let trackHeight = 0;
    let trackTop = 0;
    let viewportWidth = window.innerWidth;
    let thumbHeight = 0;
    let dragging = false;
    let activePointerId = null;
    let dragOffset = 0;
    let near = false;
    let scrollTimer = 0;
    let scrolling = false;
    let lastVisible = false;
    let lastDragging = false;

    function syncVisibility() {
      const visible = maxScroll > 4 && (near || scrolling || dragging);
      if (visible !== lastVisible) {
        lastVisible = visible;
        el.toggleAttribute("data-visible", visible);
      }
      if (dragging !== lastDragging) {
        lastDragging = dragging;
        el.toggleAttribute("data-dragging", dragging);
        document.documentElement.toggleAttribute("data-scrollbar-drag", dragging);
      }
    }
    function position() {
      frame = 0;
      const y =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      const travel = Math.max(0, trackHeight - thumbHeight);
      bar.style.transform = `translate3d(0, ${y * travel}px, 0)`;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(position);
    }
    function scheduleScroll(top) {
      const travel = Math.max(1, trackHeight - thumbHeight);
      const clamped = Math.min(travel, Math.max(0, top));
      pendingScrollY = (clamped / travel) * maxScroll;
      if (!dragFrame) {
        dragFrame = requestAnimationFrame(() => {
          dragFrame = 0;
          window.scrollTo({ top: pendingScrollY, behavior: "instant" });
        });
      }
    }
    function endDrag(pointerId) {
      if (!dragging) return;
      dragging = false;
      activePointerId = null;
      if (
        pointerId !== undefined &&
        el.hasPointerCapture?.(pointerId)
      ) {
        try {
          el.releasePointerCapture(pointerId);
        } catch {}
      }
      syncVisibility();
    }
    function measure() {
      const vh = window.innerHeight;
      const sh = document.documentElement.scrollHeight;
      viewportWidth = window.innerWidth;
      maxScroll = Math.max(0, sh - vh);
      trackHeight = el.clientHeight;
      trackTop = el.getBoundingClientRect().top;
      thumbHeight =
        maxScroll > 4 ? Math.max(40, Math.round((vh / sh) * trackHeight)) : 0;
      bar.style.height = thumbHeight + "px";
      if (maxScroll <= 4 && dragging) endDrag(activePointerId);
      syncVisibility();
      schedule();
    }
    function onPointerMove(e) {
      if (dragging) {
        if (activePointerId !== null && e.pointerId !== activePointerId) return;
        scheduleScroll(e.clientY - trackTop - dragOffset);
        return;
      }
      if (e.pointerType !== "mouse") return;
      const close = e.clientX >= viewportWidth - 52;
      if (close !== near) {
        near = close;
        syncVisibility();
      }
    }
    function onScroll() {
      if (!scrolling) {
        scrolling = true;
        syncVisibility();
      }
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        scrolling = false;
        syncVisibility();
      }, 750);
      schedule();
    }
    function onLeave() {
      if (dragging) return;
      near = false;
      syncVisibility();
    }
    function onBlur() {
      near = false;
      endDrag(activePointerId);
      syncVisibility();
    }
    function onPointerDown(e) {
      if (dragging || e.button !== 0 || maxScroll <= 4) return;
      e.preventDefault();
      dragging = true;
      activePointerId = e.pointerId;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      const barRect = bar.getBoundingClientRect();
      if (e.target === bar) {
        dragOffset = e.clientY - barRect.top;
      } else {
        dragOffset = thumbHeight / 2;
        scheduleScroll(e.clientY - trackTop - dragOffset);
      }
      syncVisibility();
    }
    function onPointerUp(e) {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId))
        return;
      near = e.pointerType === "mouse" && e.clientX >= viewportWidth - 52;
      endDrag(e.pointerId);
    }
    function onLostCapture() {
      endDrag();
    }

    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onBlur);
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
    el.addEventListener("lostpointercapture", onLostCapture);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(dragFrame);
      clearTimeout(scrollTimer);
      document.documentElement.removeAttribute("data-scrollbar-drag");
      sizes.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onBlur);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
      el.removeEventListener("lostpointercapture", onLostCapture);
    };
  }, []);
  return (
    <div className="custom-scrollbar" ref={rail} aria-hidden="true">
      <div className="custom-scrollbar-thumb" ref={thumb} />
    </div>
  );
}
