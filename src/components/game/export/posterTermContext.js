import { createContext, useContext } from "react";
import { Box } from "@chakra-ui/react";

// ─────────────────────────────────────────────────────────────────────────────
// Poster terms: lets a host surface make a stat's name on an export slide clickable, so it can open that
// stat's definition. Nothing provides it on the export page or in an exported image, so the posters look and
// behave exactly as before there. The Faux AI stage provides it.
//
//   value: { canDefine(rowKey) → boolean, define(rowKey) }
// ─────────────────────────────────────────────────────────────────────────────

export const PosterTermContext = createContext(null);

/** A stat name: plain text, or a button to its definition when the surface supports it. */
export const PosterTerm = ({ rowKey, children }) => {
  const terms = useContext(PosterTermContext);
  if (!terms?.canDefine(rowKey)) return children;
  return (
    <Box
      as="button"
      type="button"
      onClick={(e) => { e.stopPropagation(); terms.define(rowKey); }}
      position="relative"
      zIndex={4}
      cursor="pointer"
      textAlign="inherit"
      textDecoration="underline dotted"
      textDecorationColor="transparent"
      textUnderlineOffset="0.2em"
      _hover={{ textDecorationColor: "var(--chakra-colors-brand-500)" }}
      _focusVisible={{ outline: "0.125rem solid", outlineColor: "brand.500" }}
    >
      {children}
    </Box>
  );
};
