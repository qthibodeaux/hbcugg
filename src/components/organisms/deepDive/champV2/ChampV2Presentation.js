import { useRef, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { ChevronLeft, ChevronRight, Moon, Sun, X } from "lucide-react";
import useMountEffect from "../../../../hooks/useMountEffect";
import { ExportCardButton } from "../../stats/ExportCardButton";
import { POSTER_W_REM, fgOf, caps, tab } from "./champV2Kit";
import { POSTER_NOTES } from "./champV2Data";

// ─────────────────────────────────────────────────────────────────────────────
// Full-viewport Presentation Mode for SWAC Championship V2.
// Mounts only while presenting so useMountEffect cleanly wires keyboard arrows,
// Escape, and viewport resize with automatic cleanup on unmount.
// ─────────────────────────────────────────────────────────────────────────────

const fitZoom = (w, h, posterPx) => {
  const maxW = Math.max(320, w - 160);
  const maxH = Math.max(240, h - 156);
  // Posters are 87.5rem (1400px) wide and roughly 1000-1350px tall; fit width first,
  // and cap by height using a conservative 1220px estimate so slides stay centered.
  return Math.max(0.28, Math.min(1, maxW / posterPx, maxH / 1220));
};

export const ChampV2Presentation = ({ pal, scheme, onToggleScheme, slides, index, onIndex, onClose }) => {
  const fg = fgOf(pal);
  const posterPx = POSTER_W_REM * 16;
  const posterRef = useRef(null);
  const indexRef = useRef(index);
  indexRef.current = index;

  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));

  useMountEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        onIndex((indexRef.current + 1) % slides.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onIndex((indexRef.current - 1 + slides.length) % slides.length);
      }
    };
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight });

    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  });

  const current = slides[index] ?? slides[0];
  const note = POSTER_NOTES[current.id];
  const { Poster } = current;
  const zoom = fitZoom(vp.w, vp.h, posterPx);
  const prev = () => onIndex((index - 1 + slides.length) % slides.length);
  const next = () => onIndex((index + 1) % slides.length);

  return (
    <Flex position="fixed" inset={0} zIndex={2000} direction="column" bg={pal.bg} color={pal.ink}>
      {/* Top presentation bar */}
      <Flex align="center" justify="space-between" px="1.5rem" h="3.75rem" borderBottom={`0.0625rem solid ${fg(0.14)}`} bg={pal.panel} flexShrink={0}>
        <Flex align="center" gap="1rem" minW={0}>
          <Text fontSize="0.875rem" fontWeight="950" color={pal.brand} {...caps}>{current.groupLabel}</Text>
          <Text fontSize="0.875rem" color={fg(0.35)}>·</Text>
          <Text fontSize="1rem" fontWeight="900" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{current.chip}</Text>
          <Text fontSize="0.875rem" fontWeight="900" color={fg(0.55)} ml="0.5rem" {...tab}>
            {index + 1} / {slides.length}
          </Text>
        </Flex>

        <Flex align="center" gap="0.75rem" flexShrink={0}>
          {onToggleScheme && (
            <Flex
              as="button"
              type="button"
              onClick={onToggleScheme}
              align="center"
              gap="0.4rem"
              px="0.85rem"
              h="2.2rem"
              borderRadius="md"
              border={`0.0625rem solid ${fg(0.2)}`}
              bg={fg(0.06)}
              _hover={{ bg: fg(0.14) }}
            >
              {scheme === "light" ? <Moon size={15} /> : <Sun size={15} />}
              <Text fontSize="0.8rem" fontWeight="900" {...caps}>{scheme === "light" ? "Night" : "Light"}</Text>
            </Flex>
          )}
          <ExportCardButton target={posterRef} filename={() => `swac-championship-v2-2026-${current.id}-${scheme}.png`} />
          <Flex
            as="button"
            type="button"
            onClick={onClose}
            align="center"
            gap="0.4rem"
            px="0.85rem"
            h="2.2rem"
            borderRadius="md"
            border={`0.0625rem solid ${fg(0.2)}`}
            bg={fg(0.06)}
            _hover={{ bg: fg(0.14) }}
          >
            <X size={16} />
            <Text fontSize="0.8rem" fontWeight="900" {...caps}>Exit</Text>
          </Flex>
        </Flex>
      </Flex>

      {/* Main slide stage */}
      <Flex flex={1} position="relative" align="center" justify="center" overflow="auto" p="1rem">
        <Flex
          as="button"
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          position="fixed"
          left="1.25rem"
          top="50%"
          transform="translateY(-50%)"
          zIndex={10}
          w="3rem"
          h="3rem"
          align="center"
          justify="center"
          borderRadius="md"
          bg={pal.panel}
          border={`0.0625rem solid ${fg(0.2)}`}
          _hover={{ bg: fg(0.14) }}
        >
          <ChevronLeft size={22} />
        </Flex>

        <Box w="fit-content" boxShadow="0 1.25rem 3.5rem rgba(0,0,0,0.45)" style={{ zoom }}>
          <Poster pal={pal} />
        </Box>

        <Flex
          as="button"
          type="button"
          onClick={next}
          aria-label="Next slide"
          position="fixed"
          right="1.25rem"
          top="50%"
          transform="translateY(-50%)"
          zIndex={10}
          w="3rem"
          h="3rem"
          align="center"
          justify="center"
          borderRadius="md"
          bg={pal.panel}
          border={`0.0625rem solid ${fg(0.2)}`}
          _hover={{ bg: fg(0.14) }}
        >
          <ChevronRight size={22} />
        </Flex>
      </Flex>

      {/* Presenter note strip */}
      {note && (
        <Flex align="center" justify="center" px="2rem" py="0.55rem" borderTop={`0.0625rem solid ${fg(0.12)}`} bg={pal.bg} flexShrink={0}>
          <Text fontSize="0.92rem" fontWeight="700" color={fg(0.85)} textAlign="center" maxW="72rem" lineHeight={1.35}>
            <Box as="span" fontWeight="950" color={pal.brand} mr="0.5rem" {...caps}>Why it matters:</Box>
            {note.why}
          </Text>
        </Flex>
      )}

      {/* Bottom quick-jump slide rail */}
      <Flex align="center" justify="center" gap="0.4rem" px="1rem" h="3.25rem" borderTop={`0.0625rem solid ${fg(0.14)}`} bg={pal.panel} overflowX="auto" flexShrink={0}>
        {slides.map((s, i) => {
          const active = i === index;
          return (
            <Flex
              key={s.id}
              as="button"
              type="button"
              onClick={() => onIndex(i)}
              px="0.65rem"
              h="1.9rem"
              align="center"
              borderRadius="sm"
              bg={active ? pal.brand : fg(0.06)}
              color={active ? "#FFFFFF" : fg(0.75)}
              _hover={{ bg: active ? pal.brand : fg(0.14) }}
              flexShrink={0}
            >
              <Text fontSize="0.75rem" fontWeight="900" whiteSpace="nowrap" {...tab}>
                {i + 1}. {s.chip}
              </Text>
            </Flex>
          );
        })}
      </Flex>

      {/* Off-screen full-size copy for PNG export while presenting */}
      <Box position="fixed" left="-1250rem" top={0} aria-hidden="true" pointerEvents="none">
        <Poster pal={pal} innerRef={posterRef} />
      </Box>
    </Flex>
  );
};
