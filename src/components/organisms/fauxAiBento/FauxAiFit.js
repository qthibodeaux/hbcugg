import { useCallback, useState } from "react";
import { Box } from "@chakra-ui/react";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Fit: shows a fixed-size layout (a 16:9 slide, 120rem by 67.5rem) as large as the room allows,
// centered, with nothing cut and nothing to scroll. The scale is the smaller of room width over design width and
// room height over design height, measured from the parent (a ResizeObserver on a callback ref, no effect), so
// it follows every resize. Pair it with the game export slides: they are drawn to fill exactly this frame.
// ─────────────────────────────────────────────────────────────────────────────

const rootPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

export const FauxAiFit = ({ w = 120, h = 67.5, children }) => {
  const [scale, setScale] = useState(1);

  const ref = useCallback((el) => {
    if (!el) return undefined;
    const room = el.parentElement;
    const measure = () => {
      const root = rootPx();
      const next = Math.min(room.clientWidth / (w * root), room.clientHeight / (h * root));
      setScale((s) => (Math.abs(s - next) > 0.002 ? next : s));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(room);
    return () => ro.disconnect();
  }, [w, h]);

  return (
    <Box ref={ref} position="absolute" top="50%" left="50%" style={{ width: `${w}rem`, height: `${h}rem`, transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: "center center" }}>
      {children}
    </Box>
  );
};

export default FauxAiFit;
