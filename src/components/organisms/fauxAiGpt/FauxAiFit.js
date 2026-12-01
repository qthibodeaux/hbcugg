import { useCallback, useState } from "react";
import { Box } from "@chakra-ui/react";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Fit: shows a fixed-size layout (a 16:9 slide, 120rem by 67.5rem) as large as the room allows,
// centered, with nothing cut and nothing to scroll. The scale is the smaller of room width over design width and
// room height over design height, measured from the parent (a ResizeObserver on a callback ref, no effect), so
// it follows every resize. Pair it with the game export slides: they are drawn to fill exactly this frame.
// ─────────────────────────────────────────────────────────────────────────────

const rootPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

export const FauxAiFit = ({ w = 120, h = 67.5, fillHeight = false, children }) => {
  const [{ scale, height }, setFit] = useState({ scale: 1, height: h });

  const ref = useCallback((el) => {
    if (!el) return undefined;
    const room = el.parentElement;
    const measure = () => {
      const root = rootPx();
      const next = Math.min(room.clientWidth / (w * root), room.clientHeight / (h * root));
      if (next <= 0) return;
      // Preserve type and tile scale; give the flexible banner the unused vertical space.
      const nextHeight = fillHeight ? room.clientHeight / (next * root) : h;
      setFit((s) => (Math.abs(s.scale - next) > 0.002 || Math.abs(s.height - nextHeight) > 0.01
        ? { scale: next, height: nextHeight } : s));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(room);
    return () => ro.disconnect();
  }, [w, h, fillHeight]);

  return (
    <Box ref={ref} position="absolute" top="50%" left="50%" style={{ width: `${w}rem`, height: `${height}rem`, transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: "center center" }}>
      {children}
    </Box>
  );
};

export default FauxAiFit;
