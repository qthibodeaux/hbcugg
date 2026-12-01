import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { teamAccent, teamColor, teamLogo, teamMeta, withAlpha } from "./exportData";
import { SKINNY_H, SKINNY_W } from "./WeeklySkinnyStrip";

const W12_VERTICAL_CUTOUTS = {
  swacaamu: "/pics/w12/cutouts/aamuw12.png",
  swacfamu: "/pics/w12/cutouts/famuw12.png",
  swacjsu: "/pics/w12/cutouts/jsuw12.png",
  meacnccu: "/pics/w12/cutouts/nccuw12.png",
  meacnsu: "/pics/w12/cutouts/nsuw12.png",
  swacpvamu: "/pics/w12/cutouts/pvamuw12.png",
  meacscsu: "/pics/w12/cutouts/scsuw12.png",
  swacuapb: "/pics/w12/cutouts/uapbw12.png",
};

const W12_HORIZONTALS = {
  swacaamu: "/pics/w12/aamuhoritzontal.jpg",
  swacfamu: "/pics/w12/famuhortizontal.jpg",
  meacnccu: "/pics/w12/nccentral.jpg",
  meacnsu: "/pics/w12/norfolkhorizotnal.jpg",
  swacpvamu: "/pics/w12/pvamuhoritzontal.jpg",
  swacuapb: "/pics/w12/uapbhoritzontal.jpg",
};

const W12_THEMES = ["cinema", "diagonal", "broadsheet", "chrome", "typo", "polaroid", "ticket", "neon"];

const sidesOf = (game) => ({
  away: game?.awayTeam ?? game?.away ?? {},
  home: game?.homeTeam ?? game?.home ?? {},
});

const pickWinner = (game) => {
  const { away, home } = sidesOf(game);
  const awayScore = Number(game?.awayScore);
  const homeScore = Number(game?.homeScore);
  if (Number.isFinite(awayScore) && Number.isFinite(homeScore) && awayScore !== homeScore) {
    return awayScore > homeScore ? away : home;
  }
  if (game?.winnerTeamId) {
    return away?.teamId === game.winnerTeamId ? away : home;
  }
  return home ?? away ?? null;
};

const conferenceLogoFor = (game, winnerMeta) => {
  const { away, home } = sidesOf(game);
  const awayConf = teamMeta(away?.teamId)?.conference ?? away?.conference;
  const homeConf = teamMeta(home?.teamId)?.conference ?? home?.conference;
  const title = `${game?.gameTitle ?? ""} ${game?.eventName ?? ""}`.toLowerCase();
  if (title.includes("celebration bowl")) return "/assets/celebrationbowl.png";
  if ((awayConf === "SWAC" && homeConf === "MEAC") || (awayConf === "MEAC" && homeConf === "SWAC")) {
    return "/assets/meacswachallengelogo.png";
  }
  const conf = winnerMeta?.conference ?? homeConf ?? awayConf;
  return conf === "MEAC" ? "/assets/meaclogo.png" : "/assets/swaclogo.png";
};

const luminanceOf = (hex) => {
  const raw = String(hex ?? "").replace("#", "");
  if (raw.length !== 6) return 128;
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};

const readableAccent = (primary, accent, isDarkBg) => {
  if (isDarkBg) {
    if (luminanceOf(primary) >= 115) return primary;
    if (luminanceOf(accent) >= 120) return accent;
    return "#FDE047";
  }
  if (luminanceOf(primary) <= 145) return primary;
  if (luminanceOf(accent) <= 145) return accent;
  return "#0F172A";
};

const CutoutImg = ({ src, h, shadow = "0 12px 24px rgba(0,0,0,0.55)" }) => (
  <Flex w="full" h={`${h}px`} align="flex-end" justify="center" overflow="hidden" flexShrink={0}>
    <Image
      src={src}
      alt=""
      h={`${h}px`}
      w="auto"
      maxW="none"
      objectFit="contain"
      style={shadow ? { filter: `drop-shadow(${shadow})` } : undefined}
    />
  </Flex>
);

const Barcode = ({ color = "#111827" }) => (
  <Flex align="stretch" justify="center" gap="2px" h="28px" w="140px">
    {[4, 2, 6, 2, 3, 5, 2, 4, 2, 6, 3, 2, 5, 2, 4, 3, 6, 2].map((w, i) => (
      <Box key={i} w={`${w}px`} bg={color} opacity={i % 2 === 0 ? 0.9 : 0.45} />
    ))}
  </Flex>
);

export const WeeklySkinnyW12CollectorStrip = ({ game, index = 0, innerRef }) => {
  const { away, home } = sidesOf(game);
  const winner = pickWinner(game);
  const winnerId = winner?.teamId;
  const winnerMeta = teamMeta(winnerId);
  const hasWinnerLogo = Boolean(winnerId && winnerMeta);

  const awayMeta = teamMeta(away?.teamId);
  const homeMeta = teamMeta(home?.teamId);
  const awayLabel = (awayMeta?.name || away?.name || away?.shortName || "AWAY").toUpperCase();
  const homeLabel = (homeMeta?.name || home?.name || home?.shortName || "HOME").toUpperCase();
  const awayShort = (awayMeta?.shortName || away?.shortName || "AWY").toUpperCase();
  const homeShort = (homeMeta?.shortName || home?.shortName || "HME").toUpperCase();
  const awayScore = game?.awayScore ?? "—";
  const homeScore = game?.homeScore ?? "—";

  const awayScoreNum = Number(game?.awayScore);
  const homeScoreNum = Number(game?.homeScore);
  const hasScores = Number.isFinite(awayScoreNum) && Number.isFinite(homeScoreNum) && awayScoreNum !== homeScoreNum;
  const awayWin = hasScores ? awayScoreNum > homeScoreNum : Boolean(winnerId && away?.teamId === winnerId);
  const homeWin = hasScores ? homeScoreNum > awayScoreNum : Boolean(winnerId && home?.teamId === winnerId);

  const primary = teamColor(winnerId, "#18181B");
  const accent = teamAccent(winnerId, "#FACC15");
  const isBlackPrimary = primary.toLowerCase() === "#000000" || primary.toLowerCase() === "#0b0b0d";
  const confLogo = conferenceLogoFor(game, winnerMeta);

  const v5Winner = winnerId ? String(winnerId).replace(/25$/, "") : "";
  const v5Away = away?.teamId ? String(away.teamId).replace(/25$/, "") : "";
  const v5Home = home?.teamId ? String(home.teamId).replace(/25$/, "") : "";
  const cutoutUrl = W12_VERTICAL_CUTOUTS[v5Winner] ?? W12_VERTICAL_CUTOUTS[v5Home] ?? W12_VERTICAL_CUTOUTS[v5Away] ?? null;
  const horizUrl = W12_HORIZONTALS[v5Winner] ?? W12_HORIZONTALS[v5Home] ?? W12_HORIZONTALS[v5Away] ?? null;

  const theme = W12_THEMES[index % W12_THEMES.length];
  const fullSpineText = `${awayLabel} ${awayScore} - ${homeLabel} ${homeScore}`;
  const fontSize = fullSpineText.length > 44 ? 32 : fullSpineText.length > 36 ? 38 : 44;
  const brightWin = readableAccent(primary, accent, true);
  const darkWin = readableAccent(primary, accent, false);

  return (
    <Flex
      ref={innerRef}
      direction="column"
      align="center"
      justify="space-between"
      w={`${SKINNY_W}px`}
      h={`${SKINNY_H}px`}
      bg={
        theme === "broadsheet"
          ? "#F3EEE2"
          : theme === "ticket"
            ? "#FEF3C7"
            : theme === "chrome"
              ? "#E2E8F0"
              : "#0B0C10"
      }
      style={
        theme === "chrome"
          ? { backgroundImage: "linear-gradient(155deg, #F8FAFC 0%, #CBD5E1 35%, #E0E7FF 65%, #94A3B8 100%)" }
          : theme === "neon"
            ? { backgroundImage: `linear-gradient(180deg, #07080D 0%, ${withAlpha(primary, 0.35)} 50%, #07080D 100%)` }
            : theme === "typo"
              ? { backgroundImage: `linear-gradient(180deg, ${isBlackPrimary ? "#18181B" : primary} 0%, #09090B 70%)` }
              : theme === "polaroid"
                ? { backgroundImage: "linear-gradient(180deg, #1E293B 0%, #0F172A 100%)" }
                : theme === "diagonal"
                  ? { backgroundImage: `linear-gradient(165deg, ${isBlackPrimary ? "#27272A" : primary} 0%, ${isBlackPrimary ? "#27272A" : primary} 42%, #111318 42.2%, #111318 100%)` }
                  : undefined
      }
      position="relative"
      overflow="hidden"
      flexShrink={0}
      userSelect="none"
    >
      {/* #1 CINEMA — Letterboxed widescreen film strip + vertical cutout */}
      {theme === "cinema" && (
        <>
          <Flex direction="column" align="center" w="full" pt="28px" gap="10px" zIndex={4}>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="104px" h="104px" objectFit="contain" />}
            <Text fontSize="14px" fontWeight="950" color="#A1A1AA" letterSpacing="0.24em">WIDESCREEN · WK 12</Text>
          </Flex>
          {horizUrl && (
            <Flex direction="column" w="full" bg="#000000" py="12px" borderTop="3px solid #27272A" borderBottom="3px solid #27272A" zIndex={4}>
              <Image src={horizUrl} alt="" w="full" h="170px" objectFit="cover" />
            </Flex>
          )}
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <Text fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={`${fontSize}px`} fontWeight="950" color="#F4F4F5" lineHeight={1} whiteSpace="nowrap" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontVariantNumeric: "tabular-nums" }}>
              <Box as="span" color={awayWin ? brightWin : "#F4F4F5"}>{awayLabel} {awayScore}</Box>
              <Box as="span" opacity={0.5}> - </Box>
              <Box as="span" color={homeWin ? brightWin : "#F4F4F5"}>{homeLabel} {homeScore}</Box>
            </Text>
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={580} />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.8))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #2 DIAGONAL — Angled team split + sideways 90deg horizontal action strip */}
      {theme === "diagonal" && (
        <>
          <Flex direction="column" align="center" w="full" pt="28px" gap="12px" zIndex={4}>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="110px" h="110px" objectFit="contain" />}
            <Flex bg="#09090B" px="14px" py="6px" borderRadius="sm">
              <Text fontSize="22px" fontWeight="950" color={brightWin} style={{ fontVariantNumeric: "tabular-nums" }}>
                {awayShort} {awayScore} · {homeShort} {homeScore}
              </Text>
            </Flex>
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <Text fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={`${fontSize}px`} fontWeight="950" color="#F8FAFC" lineHeight={1} whiteSpace="nowrap" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontVariantNumeric: "tabular-nums" }}>
              <Box as="span" color={awayWin ? brightWin : "#F8FAFC"}>{awayLabel} {awayScore}</Box>
              <Box as="span" opacity={0.5}> - </Box>
              <Box as="span" color={homeWin ? brightWin : "#F8FAFC"}>{homeLabel} {homeScore}</Box>
            </Text>
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={680} />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.8))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #3 BROADSHEET — Vintage Sports Newspaper Front Page */}
      {theme === "broadsheet" && (
        <>
          <Flex direction="column" align="center" w="full" px="10px" pt="24px" gap="8px" zIndex={4}>
            <Box w="full" borderTop="4px solid #111827" borderBottom="2px solid #111827" py="6px" textAlign="center">
              <Text fontFamily="Georgia, serif" fontSize="14px" fontWeight="900" color="#111827" letterSpacing="0.14em">GRIDIRON EDITION</Text>
            </Box>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="92px" h="92px" objectFit="contain" />}
            {horizUrl && (
              <Box w="full" border="2px solid #111827" p="3px" bg="#FFFFFF">
                <Image src={horizUrl} alt="" w="full" h="150px" objectFit="cover" style={{ filter: "contrast(1.1) grayscale(0.2)" }} />
              </Box>
            )}
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <Text fontFamily="Georgia, serif" fontSize={`${fontSize}px`} fontWeight="900" color="#111827" lineHeight={1} whiteSpace="nowrap" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontVariantNumeric: "tabular-nums" }}>
              <Box as="span" color={awayWin ? darkWin : "#111827"}>{awayLabel} {awayScore}</Box>
              <Box as="span" opacity={0.5}> - </Box>
              <Box as="span" color={homeWin ? darkWin : "#111827"}>{homeLabel} {homeScore}</Box>
            </Text>
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={580} shadow={null} />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" />
            </Box>
          </Flex>
        </>
      )}

      {/* #4 CHROME — Holographic silver trading-card spine + tilted photo card */}
      {theme === "chrome" && (
        <>
          <Flex direction="column" align="center" w="full" pt="26px" gap="12px" zIndex={4}>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="102px" h="102px" objectFit="contain" />}
            {horizUrl && (
              <Box w="176px" p="5px" bg="#FFFFFF" borderRadius="sm" boxShadow="0 8px 20px rgba(0,0,0,0.28)" style={{ transform: "rotate(-4deg)" }}>
                <Image src={horizUrl} alt="" w="full" h="135px" objectFit="cover" />
              </Box>
            )}
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <Text fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={`${fontSize}px`} fontWeight="950" color="#0F172A" lineHeight={1} whiteSpace="nowrap" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontVariantNumeric: "tabular-nums" }}>
              <Box as="span" color={awayWin ? darkWin : "#0F172A"}>{awayLabel} {awayScore}</Box>
              <Box as="span" opacity={0.45}> - </Box>
              <Box as="span" color={homeWin ? darkWin : "#0F172A"}>{homeLabel} {homeScore}</Box>
            </Text>
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={640} />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" />
            </Box>
          </Flex>
        </>
      )}

      {/* #5 TYPO — Giant 140px ghosted score numbers behind horizontal matchup bar */}
      {theme === "typo" && (
        <>
          <Box position="absolute" top="18%" left={0} right={0} textAlign="center" pointerEvents="none" zIndex={1} opacity={0.14}>
            <Text fontSize="140px" fontWeight="950" color="#FFFFFF" lineHeight={0.85} style={{ fontVariantNumeric: "tabular-nums" }}>
              {awayScore}
            </Text>
            <Text fontSize="140px" fontWeight="950" color="#FFFFFF" lineHeight={0.85} style={{ fontVariantNumeric: "tabular-nums" }}>
              {homeScore}
            </Text>
          </Box>
          <Flex direction="column" align="center" w="full" pt="28px" gap="12px" zIndex={4}>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="110px" h="110px" objectFit="contain" />}
          </Flex>
          <Flex flex="1" align="center" justify="center" direction="column" gap="18px" w="full" zIndex={4}>
            <Text fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={`${fontSize}px`} fontWeight="950" color="#F8FAFC" lineHeight={1} whiteSpace="nowrap" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontVariantNumeric: "tabular-nums" }}>
              <Box as="span" color={awayWin ? brightWin : "#F8FAFC"}>{awayLabel} {awayScore}</Box>
              <Box as="span" opacity={0.5}> - </Box>
              <Box as="span" color={homeWin ? brightWin : "#F8FAFC"}>{homeLabel} {homeScore}</Box>
            </Text>
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={700} />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.8))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #6 POLAROID — Tilted instant-photo snapshot + vertical cutout */}
      {theme === "polaroid" && (
        <>
          <Flex direction="column" align="center" w="full" pt="26px" gap="14px" zIndex={4}>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="96px" h="96px" objectFit="contain" />}
            {horizUrl && (
              <Flex direction="column" w="176px" bg="#FFFFFF" p="6px" pb="16px" boxShadow="0 10px 24px rgba(0,0,0,0.45)" style={{ transform: "rotate(3deg)" }} gap="6px">
                <Image src={horizUrl} alt="" w="full" h="130px" objectFit="cover" />
                <Text fontSize="13px" fontWeight="950" color="#0F172A" textAlign="center" letterSpacing="0.06em">
                  {awayShort} {awayScore} - {homeShort} {homeScore}
                </Text>
              </Flex>
            )}
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <Text fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={`${fontSize}px`} fontWeight="950" color="#F8FAFC" lineHeight={1} whiteSpace="nowrap" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontVariantNumeric: "tabular-nums" }}>
              <Box as="span" color={awayWin ? brightWin : "#F8FAFC"}>{awayLabel} {awayScore}</Box>
              <Box as="span" opacity={0.5}> - </Box>
              <Box as="span" color={homeWin ? brightWin : "#F8FAFC"}>{homeLabel} {homeScore}</Box>
            </Text>
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={620} />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.8))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #7 TICKET — Game-Day Ticket Stub with barcode + perforated tear line */}
      {theme === "ticket" && (
        <>
          <Flex direction="column" align="center" w="full" pt="26px" gap="10px" zIndex={4}>
            <Text fontSize="13px" fontWeight="950" color="#78350F" letterSpacing="0.2em">ADMIT ONE · WK 12</Text>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="100px" h="100px" objectFit="contain" />}
            <Barcode color="#111827" />
            <Box w="full" borderBottom="3px dashed #92400E" pt="6px" />
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <Text fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={`${fontSize}px`} fontWeight="950" color="#111827" lineHeight={1} whiteSpace="nowrap" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontVariantNumeric: "tabular-nums" }}>
              <Box as="span" color={awayWin ? darkWin : "#111827"}>{awayLabel} {awayScore}</Box>
              <Box as="span" opacity={0.5}> - </Box>
              <Box as="span" color={homeWin ? darkWin : "#111827"}>{homeLabel} {homeScore}</Box>
            </Text>
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={660} />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" />
            </Box>
          </Flex>
        </>
      )}

      {/* #8 NEON — Night-Game Neon Glow + tinted horizontal header */}
      {theme === "neon" && (
        <>
          <Box position="absolute" inset="10px" border="2px solid" borderColor={brightWin} borderRadius="md" pointerEvents="none" zIndex={2} style={{ boxShadow: `0 0 18px ${withAlpha(brightWin, 0.45)}` }} />
          <Flex direction="column" align="center" w="full" pt="28px" gap="10px" zIndex={4}>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="102px" h="102px" objectFit="contain" />}
            {horizUrl && (
              <Box w="172px" h="120px" borderRadius="sm" overflow="hidden" border={`2px solid ${brightWin}`}>
                <Image src={horizUrl} alt="" w="full" h="full" objectFit="cover" />
              </Box>
            )}
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <Text fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={`${fontSize}px`} fontWeight="950" color="#F8FAFC" lineHeight={1} whiteSpace="nowrap" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontVariantNumeric: "tabular-nums" }}>
              <Box as="span" color={awayWin ? brightWin : "#F8FAFC"} style={awayWin ? { textShadow: `0 0 14px ${brightWin}` } : undefined}>{awayLabel} {awayScore}</Box>
              <Box as="span" opacity={0.5}> - </Box>
              <Box as="span" color={homeWin ? brightWin : "#F8FAFC"} style={homeWin ? { textShadow: `0 0 14px ${brightWin}` } : undefined}>{homeLabel} {homeScore}</Box>
            </Text>
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={620} />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.8))" }} />
            </Box>
          </Flex>
        </>
      )}
    </Flex>
  );
};
