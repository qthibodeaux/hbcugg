import { useState } from "react";
import { Flex, Text } from "@chakra-ui/react";
import { Download } from "lucide-react";
import { backgroundOf, downloadDataUrl } from "../../game/export/exportImage";

// ─────────────────────────────────────────────────────────────────────────────
// Export a card as a PNG — the Team Analytics charts (Week Review, Scatter).
// Captures the card the ref points at, as it looks on screen, at 2x. Anything
// inside it marked data-export-skip="true" (controls, this button) is left out.
// ─────────────────────────────────────────────────────────────────────────────

// A picture that can't be fetched (a school site that blocks other sites) is swapped for this empty
// pixel instead of failing the whole export; the poster keeps whatever sits behind it.
const BLANK = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

export const exportCardPng = async (node, filename) => {
  const { toPng } = await import("html-to-image");
  const url = await toPng(node, {
    pixelRatio: 2,
    backgroundColor: backgroundOf(node, "#141416"),
    cacheBust: true,
    imagePlaceholder: BLANK,
    filter: (n) => !(n instanceof HTMLElement && n.dataset.exportSkip === "true"),
  });
  downloadDataUrl(url, filename);
};

/**
 * `target` is a ref to the card; `filename` a string or a function returning one.
 * `compact` drops the label for a tight header (icon only).
 */
export const ExportCardButton = ({ target, filename, compact = false }) => {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    if (!target?.current || busy) return;
    setBusy(true);
    try {
      await exportCardPng(target.current, typeof filename === "function" ? filename() : filename);
    } catch (err) {
      // html-to-image rejects with a bare Event when an image fails to load; keep it out of the overlay.
      console.error("Export failed", err);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Flex
      as="button"
      type="button"
      data-export-skip="true"
      onClick={run}
      disabled={busy}
      align="center"
      justify="center"
      gap={1.5}
      px={compact ? 0 : 3}
      w={compact ? "1.75rem" : undefined}
      h={compact ? "1.75rem" : "2rem"}
      title="Export as image"
      aria-label="Export as image"
      borderRadius="md"
      border="1px solid"
      borderColor="line.strong"
      color="text.secondary"
      flexShrink={0}
      opacity={busy ? 0.5 : 1}
      _hover={busy ? undefined : { bg: "line", color: "text.primary" }}
    >
      <Download size={14} />
      {!compact && <Text fontSize="11px" fontWeight="900" textTransform="uppercase" letterSpacing="0.1em">{busy ? "Saving" : "Export"}</Text>}
    </Flex>
  );
};

export default ExportCardButton;
