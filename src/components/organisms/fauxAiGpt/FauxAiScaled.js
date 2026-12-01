import { useCallback, useState } from "react";
import { Box } from "@chakra-ui/react";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Scaled: gives any existing, rem sized component the "fill the stage" behavior without
// rewriting it. The children lay out as they always do at a design width (`base`, in rem), then the whole
// thing is scaled up or down so that width is exactly the width of the frame it sits in. A bigger frame (a
// bigger window, a bigger stream) makes everything bigger together, text, charts and spacing alike.
//
//   - The scale is measured from the frame (a ResizeObserver on a callback ref, no effect), so it follows
//     every resize.
//   - The box reserves the scaled height, so the frame scrolls by what you see, not by the unscaled size.
//   - Views built natively from container units (the week results) do not need this.
// ─────────────────────────────────────────────────────────────────────────────

const rootPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

export const FauxAiScaled = ({ base = 80, children }) => {
  const [m, setM] = useState({ scale: 1, h: null });

  const ref = useCallback((el) => {
    if (!el) return undefined;
    const inner = el.firstElementChild;
    const measure = () => {
      const scale = el.clientWidth / (base * rootPx());
      const h = inner ? inner.offsetHeight * scale : null;
      setM((prev) => (Math.abs(prev.scale - scale) < 0.001 && Math.abs((prev.h ?? 0) - (h ?? 0)) < 1 ? prev : { scale, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [base]);

  return (
    <Box ref={ref} w="full" position="relative" overflow="hidden" style={m.h != null ? { height: m.h } : undefined}>
      <Box style={{ width: `${base}rem`, transform: `scale(${m.scale})`, transformOrigin: "top left" }}>{children}</Box>
    </Box>
  );
};

export default FauxAiScaled;
