import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { teamAccent, teamColor, teamLogo, teamMeta, withAlpha } from "./exportData";
import { SKINNY_H, SKINNY_W } from "./WeeklySkinnyStrip";

const CUTOUTS_BY_WEEK = {
  11: {
    swacaamu: "/pics/w11/cutouts/aamuw11.png",
    swacasu: "/pics/w11/cutouts/asuw11.png",
    swacfamu: "/pics/w11/cutouts/famuw11.png",
    swacgsu: "/pics/w11/cutouts/gsuw11.png",
    meachu: "/pics/w11/cutouts/huw11.png",
    meacmsu: "/pics/w11/cutouts/msuw11.png",
    swacpvamu: "/pics/w11/cutouts/pvw11.png",
    meacscsu: "/pics/w11/cutouts/scsuw11.png",
    swacsu: "/pics/w11/cutouts/suw11.png",
  },
  12: {
    swacaamu: "/pics/w12/cutouts/aamuw12.png",
    swacfamu: "/pics/w12/cutouts/famuw12.png",
    swacjsu: "/pics/w12/cutouts/jsuw12.png",
    meacnccu: "/pics/w12/cutouts/nccuw12.png",
    meacnsu: "/pics/w12/cutouts/nsuw12.png",
    swacpvamu: "/pics/w12/cutouts/pvamuw12.png",
    meacscsu: "/pics/w12/cutouts/scsuw12.png",
    swacuapb: "/pics/w12/cutouts/uapbw12.png",
  },
};

const THEMES = ["doc", "criterion", "steelbook", "swiss", "vhs", "foil", "swatch", "card", "tape"];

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

const inkFor = (bgHex) => (luminanceOf(bgHex) >= 145 ? "#0F172A" : "#F8FAFC");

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

const PlasticSheen = () => (
  <Box
    position="absolute"
    inset={0}
    pointerEvents="none"
    zIndex={12}
    style={{
      background:
        "linear-gradient(102deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 18%, transparent 34%, rgba(255,255,255,0.06) 76%, rgba(0,0,0,0.18) 100%)",
    }}
  />
);

const CutoutImg = ({ src, h, align = "bottom", shadow = "0 12px 24px rgba(0,0,0,0.55)" }) => (
  <Flex w="full" h={`${h}px`} align={align === "top" ? "flex-start" : align === "center" ? "center" : "flex-end"} justify="center" overflow="hidden" flexShrink={0}>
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

const RentalSticker = ({ label, sub }) => (
  <Flex
    direction="column"
    align="center"
    justify="center"
    bg="#FACC15"
    color="#111827"
    px="12px"
    py="6px"
    borderRadius="sm"
    border="2px solid #111827"
    boxShadow="0 4px 10px rgba(0,0,0,0.35)"
    style={{ transform: "rotate(-6deg)" }}
  >
    <Text fontSize="10px" fontWeight="900" letterSpacing="0.14em" lineHeight={1}>{sub}</Text>
    <Text fontSize="18px" fontWeight="950" letterSpacing="-0.02em" lineHeight={1.1}>{label}</Text>
  </Flex>
);

const SpineMatchup = ({ awayLabel, homeLabel, awayScore, homeScore, awayWin, homeWin, awayId, homeId, awayMeta, homeMeta, baseText, winInk, fontSize, serif = false, italic = false, topDown = false }) => (
  <Flex align="center" justify="center" direction={topDown ? "column" : "column-reverse"} gap="14px" zIndex={4}>
    {awayMeta && (
      <Image
        src={teamLogo(awayId)}
        alt={awayLabel}
        w="40px"
        h="40px"
        objectFit="contain"
        flexShrink={0}
        style={{ transform: topDown ? "rotate(90deg)" : "rotate(-90deg)" }}
      />
    )}
    <Text
      color={baseText}
      fontFamily={serif ? "Georgia, 'Times New Roman', serif" : "'Arial Narrow', 'Oswald', sans-serif"}
      fontStyle={italic ? "italic" : "normal"}
      fontSize={`${fontSize}px`}
      fontWeight="900"
      letterSpacing={serif ? "0.04em" : "0.02em"}
      lineHeight={1}
      whiteSpace="nowrap"
      style={{
        writingMode: "vertical-rl",
        transform: topDown ? "none" : "rotate(180deg)",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <Box as="span" color={awayWin ? winInk : baseText}>{awayLabel} {awayScore}</Box>
      <Box as="span" color={baseText} opacity={0.6}>{" - "}</Box>
      <Box as="span" color={homeWin ? winInk : baseText}>{homeLabel} {homeScore}</Box>
    </Text>
    {homeMeta && (
      <Image
        src={teamLogo(homeId)}
        alt={homeLabel}
        w="40px"
        h="40px"
        objectFit="contain"
        flexShrink={0}
        style={{ transform: topDown ? "rotate(90deg)" : "rotate(-90deg)" }}
      />
    )}
  </Flex>
);

export const WeeklySkinnyCollectorStrip = ({ game, detail, index = 0, innerRef }) => {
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
  const cutoutUrl = CUTOUTS_BY_WEEK[Number(game?.week)]?.[v5Winner] ?? null;

  const spineNum = String(index + 1).padStart(2, "0");
  const theme = THEMES[index % THEMES.length];
  const fullSpineText = `${awayLabel} ${awayScore} - ${homeLabel} ${homeScore}`;
  const fontSize = fullSpineText.length > 44 ? 32 : fullSpineText.length > 36 ? 38 : 44;
  const dateTag = (game?.dateLabel ?? `WK ${game?.week ?? 11}`).toUpperCase();

  // Distinct backgrounds per theme (including bright yellow/gold VHS, warm cream, cobalt, crimson, emerald)
  const bgMap = {
    doc: "linear-gradient(180deg, #111114 0%, #1D1D22 100%)",
    criterion: "linear-gradient(180deg, #F6F3EC 0%, #EAE4D7 100%)",
    steelbook: "linear-gradient(165deg, #222731 0%, #3A4152 48%, #161920 100%)",
    swiss: "#F8FAFC",
    vhs: "linear-gradient(180deg, #F59E0B 0%, #FBBF24 55%, #D97706 100%)",
    foil: "linear-gradient(180deg, #0D0D11 0%, #16161D 60%, #09090C 100%)",
    swatch: isBlackPrimary
      ? `linear-gradient(180deg, ${accent} 0%, #18181B 100%)`
      : `linear-gradient(180deg, ${primary} 0%, ${primary} 65%, ${withAlpha("#000000", 0.38)} 100%)`,
    card: `linear-gradient(155deg, ${isBlackPrimary ? "#1E293B" : primary} 0%, #0F172A 65%, #09090B 100%)`,
    tape: "linear-gradient(180deg, #2563EB 0%, #1D4ED8 50%, #1E3A8A 100%)",
  };

  const isLightBody = theme === "criterion" || theme === "swiss" || theme === "vhs";
  const baseText =
    theme === "swatch" && !isBlackPrimary
      ? inkFor(primary)
      : isLightBody
        ? "#0F172A"
        : "#F8FAFC";

  const winInk =
    theme === "foil"
      ? "#FDE68A"
      : theme === "doc"
        ? "#F87171"
        : theme === "vhs"
          ? "#7C2D12"
          : theme === "tape"
            ? "#FDE047"
            : theme === "swatch" && !isBlackPrimary
              ? (luminanceOf(accent) >= 120 ? accent : "#FDE047")
              : readableAccent(primary, accent, !isLightBody);

  const sharedMatchupProps = {
    awayLabel,
    homeLabel,
    awayScore,
    homeScore,
    awayWin,
    homeWin,
    awayId: away.teamId,
    homeId: home.teamId,
    awayMeta,
    homeMeta,
    baseText,
    winInk,
    fontSize,
  };

  return (
    <Flex
      ref={innerRef}
      direction="column"
      align="center"
      justify="space-between"
      w={`${SKINNY_W}px`}
      h={`${SKINNY_H}px`}
      bg={theme === "swiss" ? "#FFFFFF" : "#141416"}
      style={{ backgroundImage: theme === "swiss" ? "none" : bgMap[theme] }}
      position="relative"
      overflow="hidden"
      flexShrink={0}
      userSelect="none"
    >
      <PlasticSheen />

      {theme === "doc" && <Box position="absolute" right="10px" top={0} bottom={0} w="8px" bg="#E53E3E" zIndex={2} />}
      {theme === "steelbook" && <Box position="absolute" left="12px" top={0} bottom={0} w="6px" bg={isBlackPrimary ? accent : primary} zIndex={2} />}
      {theme === "foil" && <Box position="absolute" inset="14px" border="2px solid #D4AF37" opacity={0.7} pointerEvents="none" zIndex={2} />}

      {/* #01 DOC — Medium-large 500px cutout with sides bleeding */}
      {theme === "doc" && (
        <>
          <Flex direction="column" align="center" w="full" pt="28px" gap="12px" zIndex={4}>
            <Flex bg="#E53E3E" px="14px" py="6px">
              <Text fontSize="16px" fontWeight="950" color="white" letterSpacing="0.12em">VOL. {spineNum} · {dateTag}</Text>
            </Flex>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="100px" h="100px" objectFit="contain" />}
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <SpineMatchup {...sharedMatchupProps} />
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={5}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={500} shadow="0 12px 24px rgba(0,0,0,0.65)" />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.75))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #02 CRITERION — Short names (NC CENTRAL / SC STATE), big 3X CHAMP badge, taller cutout */}
      {theme === "criterion" && (
        <>
          <Flex direction="column" align="center" w="full" pt="28px" gap="12px" zIndex={4}>
            <Flex w="56px" h="56px" borderRadius="full" border="3px solid #111827" align="center" justify="center">
              <Text fontSize="22px" fontWeight="900" color="#111827" fontFamily="Georgia, serif">{spineNum}</Text>
            </Flex>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="104px" h="104px" objectFit="contain" />}
            <Flex bg="#900027" px="16px" py="8px" borderRadius="sm">
              <Text fontSize="24px" fontWeight="950" color="#FDE68A" letterSpacing="0.1em" lineHeight={1}>3X CHAMP</Text>
            </Flex>
          </Flex>
          <Flex flex="1" align="center" justify="center" direction="column" w="full" py="8px" overflow="hidden" zIndex={4}>
            <SpineMatchup
              {...sharedMatchupProps}
              awayLabel={awayMeta?.shortName ? (awayMeta.shortName === "NCCU" ? "NC CENTRAL" : awayMeta.shortName) : awayShort}
              homeLabel={homeMeta?.shortName ? (homeMeta.shortName === "SCSU" ? "SC STATE" : homeMeta.shortName) : homeShort}
              serif
              fontSize={54}
            />
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={860} shadow={null} />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={5}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.45))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #03 STEELBOOK — Clean top cap, J STATE / BAMA STATE, bigger 62px font, no margin sticker */}
      {theme === "steelbook" && (
        <>
          <Flex w="260px" h="210px" mt="-30px" borderRadius="0 0 50% 50%" style={{ backgroundImage: `linear-gradient(135deg, ${primary} 0%, ${primary} 62%, ${accent} 100%)`, borderBottom: `6px solid ${accent}` }} align="center" justify="center" pt="26px" flexShrink={0} boxShadow="0 8px 24px rgba(0,0,0,0.35)" zIndex={4}>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="112px" h="112px" objectFit="contain" />}
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <SpineMatchup
              {...sharedMatchupProps}
              awayLabel={awayMeta?.shortName === "JSU" ? "J STATE" : awayLabel}
              homeLabel={homeMeta?.shortName === "ASU" ? "BAMA STATE" : homeLabel}
              topDown
              fontSize={62}
            />
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={740} shadow="0 12px 24px rgba(0,0,0,0.65)" />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.75))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #04 SWISS — Solid #FFFFFF background, feet touching top header, taller 640px cutout */}
      {theme === "swiss" && (
        <>
          <Flex direction="column" align="center" w="full" bg={isBlackPrimary ? accent : primary} pt="28px" pb="18px" gap="10px" zIndex={4}>
            <Text fontSize="16px" fontWeight="950" color={inkFor(isBlackPrimary ? accent : primary)} letterSpacing="0.14em">NO. {spineNum} · {dateTag}</Text>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="96px" h="96px" objectFit="contain" />}
          </Flex>
          {cutoutUrl && (
            <Flex w="full" h="440px" pt={0} align="flex-start" justify="center" zIndex={4}>
              <Image src={cutoutUrl} alt="" w="full" h="full" objectFit="contain" objectPosition="top center" style={{ filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.28))" }} />
            </Flex>
          )}
          <Flex flex="1" align="center" justify="center" direction="column" gap="20px" w="full" py="12px" zIndex={4}>
            <Flex direction="column" align="center" gap="6px">
              <Flex
                px="18px"
                py="6px"
                borderRadius="md"
                bg={awayWin ? primary : "transparent"}
                align="center"
                justify="center"
              >
                <Text fontSize="100px" fontWeight="950" lineHeight={0.88} color={awayWin ? "#FFFFFF" : "#0F172A"} style={{ fontVariantNumeric: "tabular-nums" }}>
                  {awayScore}
                </Text>
              </Flex>
              <Text fontSize="15px" fontWeight="950" letterSpacing="0.2em" color="#64748B">FINAL</Text>
              <Flex
                px="18px"
                py="8px"
                borderRadius="md"
                bg={homeWin ? primary : "transparent"}
                align="center"
                justify="center"
              >
                <Text fontSize="100px" fontWeight="950" lineHeight={0.88} color={homeWin ? "#FFFFFF" : "#0F172A"} style={{ fontVariantNumeric: "tabular-nums" }}>
                  {homeScore}
                </Text>
              </Flex>
            </Flex>
            <Text color="#0F172A" fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize="42px" fontWeight="950" letterSpacing="0.03em" lineHeight={1} whiteSpace="nowrap" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
              <Box as="span" color={awayWin ? winInk : "#0F172A"}>{awayLabel}</Box>
              <Box as="span" opacity={0.45}> / </Box>
              <Box as="span" color={homeWin ? winInk : "#0F172A"}>{homeLabel}</Box>
            </Text>
          </Flex>
          <Flex pb="22px" zIndex={4}><Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" /></Flex>
        </>
      )}

      {/* #05 VHS — Bright Retro Gold/Amber spine (no VHS badge) + taller 620px duo cutout */}
      {theme === "vhs" && (
        <>
          <Flex direction="column" align="center" w="full" pt="22px" gap="10px" zIndex={4}>
            <Box w="full" h="14px" bg="#111827" />
            <Box w="full" h="8px" bg={primary} />
            <Flex pt="8px" align="center" justify="center">{hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="104px" h="104px" objectFit="contain" />}</Flex>
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <SpineMatchup {...sharedMatchupProps} italic />
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={620} shadow="0 12px 24px rgba(0,0,0,0.45)" />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.55))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #06 FOIL — Gold Foil Championship border + 620px cutout + big bottom conf logo */}
      {theme === "foil" && (
        <>
          <Flex w="260px" h="210px" mt="-30px" borderRadius="0 0 50% 50%" style={{ backgroundImage: `linear-gradient(135deg, ${primary} 0%, ${primary} 62%, ${accent} 100%)`, borderBottom: "6px solid #D4AF37" }} align="center" justify="center" direction="column" pt="26px" gap="4px" flexShrink={0} zIndex={4}>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="98px" h="98px" objectFit="contain" />}
            <Text fontSize="16px" fontWeight="950" color="#FDE68A" letterSpacing="0.14em">GOLD · #{spineNum}</Text>
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <SpineMatchup {...sharedMatchupProps} serif />
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" px="14px" pb="16px" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={620} shadow="0 10px 22px rgba(0,0,0,0.65)" />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.75))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #07 SWATCH — Valley / FAMU: Stadium Scoreboard + horizontal WE BRAGG DIFFERENT header */}
      {theme === "swatch" && (
        <>
          <Flex direction="column" align="center" w="full" pt="24px" gap="6px" zIndex={4}>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="104px" h="104px" objectFit="contain" />}
          </Flex>
          {cutoutUrl && (
            <Flex w="full" pt="4px" zIndex={4}>
              <CutoutImg src={cutoutUrl} h={420} align="center" shadow="0 12px 24px rgba(0,0,0,0.45)" />
            </Flex>
          )}
          <Flex flex="1" direction="column" align="center" justify="center" w="full" px="6px" gap="0" zIndex={4}>
            {/* Horizontal Stadium Marquee */}
            <Flex w="188px" bg="#F4811F" px="8px" py="7px" borderRadius="6px 6px 0 0" border="2px solid #0B0D10" borderBottom="none" justify="center" align="center">
              <Text fontSize="15px" fontWeight="950" color="#0B0D10" letterSpacing="0.06em" textAlign="center" lineHeight={1.05}>
                WE BRAGG DIFFERENT
              </Text>
            </Flex>
            {/* Stadium Scoreboard Housing */}
            {(() => {
              const q = detail?.score_by_quarter;
              const labels = Array.isArray(q?.labels) && q.labels.length >= 4 ? q.labels.slice(0, 4) : ["Q1", "Q2", "Q3", "Q4"];
              const awayQ = Array.isArray(q?.away) ? q.away.slice(0, 4) : ["—", "—", "—", "—"];
              const homeQ = Array.isArray(q?.home) ? q.home.slice(0, 4) : ["—", "—", "—", "—"];
              const vAway = awayMeta?.shortName === "MVSU" ? "VALLEY" : awayShort;
              const vHome = homeMeta?.shortName === "FAMU" ? "FAMU" : homeShort;
              const famuInk = homeWin ? "#FACC15" : "#F8FAFC";
              const valleyInk = awayWin ? "#FACC15" : "#F8FAFC";

              const BoardCol = ({ teamLabel, quarters, total, color, isHeader = false }) => (
                <Flex
                  direction="row"
                  align="center"
                  px="6px"
                  py="8px"
                  bg={isHeader ? "#161920" : "#0B0D10"}
                  borderRight={isHeader ? "1px solid #2D333F" : "none"}
                  style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontVariantNumeric: "tabular-nums" }}
                >
                  <Text h="168px" fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={isHeader ? "20px" : "34px"} fontWeight="950" color={color} opacity={isHeader ? 0.65 : 1} lineHeight={1} display="flex" alignItems="center" justifyContent="flex-start" borderBottom="1px solid #2D333F" pb="8px">
                    {teamLabel}
                  </Text>
                  {quarters.map((val, idx) => (
                    <Text key={idx} h="54px" fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={isHeader ? "20px" : "34px"} fontWeight="950" color={color} opacity={isHeader ? 0.65 : 1} lineHeight={1} display="flex" alignItems="center" justifyContent="center" borderBottom="1px solid #1E232C">
                      {val}
                    </Text>
                  ))}
                  <Text h="74px" fontFamily="'Arial Narrow', 'Oswald', sans-serif" fontSize={isHeader ? "20px" : "38px"} fontWeight="950" color={color} opacity={isHeader ? 0.85 : 1} lineHeight={1} display="flex" alignItems="center" justifyContent="center" borderTop="2px solid #F4811F" pt="6px">
                    {total}
                  </Text>
                </Flex>
              );

              return (
                <Flex direction="row" align="stretch" justify="center" w="188px" bg="#0B0D10" border="2px solid #0B0D10" borderRadius="0 0 6px 6px" boxShadow="0 10px 24px rgba(0,0,0,0.5)" overflow="hidden">
                  <BoardCol teamLabel="TEAM" quarters={labels} total="F" color="#94A3B8" isHeader />
                  <BoardCol teamLabel={vAway} quarters={awayQ} total={awayScore} color={valleyInk} />
                  <BoardCol teamLabel={vHome} quarters={homeQ} total={homeScore} color={famuInk} />
                </Flex>
              );
            })()}
          </Flex>
          <Flex pb="22px" zIndex={4}><Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" /></Flex>
        </>
      )}

      {/* #08 CARD — Sports Card with HUGE 720px cutout + big bottom conf logo */}
      {theme === "card" && (
        <>
          <Flex direction="column" align="center" w="full" pt="28px" gap="10px" zIndex={4}>
            <Flex w="176px" justify="space-between" align="center" borderBottom="2px solid" borderColor="#F8FAFC" pb="6px">
              <Text fontSize="16px" fontWeight="950" color="#F8FAFC" letterSpacing="0.12em">HBCUGG</Text>
              <Text fontSize="16px" fontWeight="950" color="#FDE047" letterSpacing="0.12em">#{spineNum}</Text>
            </Flex>
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="96px" h="96px" objectFit="contain" />}
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="10px" overflow="hidden" zIndex={4}>
            <SpineMatchup {...sharedMatchupProps} fontSize={Math.min(fontSize, 32)} />
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={720} shadow="0 12px 24px rgba(0,0,0,0.6)" />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.75))" }} />
            </Box>
          </Flex>
        </>
      )}

      {/* #09 TAPE — Cobalt Blue Broadcast Tape (clean top header, no TAPE #09 text) + 560px cutout */}
      {theme === "tape" && (
        <>
          <Flex direction="column" align="center" w="full" pt="0" gap="16px" zIndex={4}>
            <Box w="full" h="20px" bg={accent} />
            <Box w="full" h="8px" bg={primary} mt="-16px" />
            {hasWinnerLogo && <Image src={teamLogo(winnerId)} alt="" w="112px" h="112px" objectFit="contain" mt="8px" />}
          </Flex>
          <Flex flex="1" align="center" justify="center" w="full" py="12px" overflow="hidden" zIndex={4}>
            <SpineMatchup {...sharedMatchupProps} italic />
          </Flex>
          <Flex direction="column" align="center" justify="flex-end" w="full" position="relative" flexShrink={0} zIndex={4}>
            <Box mb="8px" zIndex={6}><RentalSticker label="FINAL" sub={`WK ${game?.week ?? 11}`} /></Box>
            {cutoutUrl && <CutoutImg src={cutoutUrl} h={560} shadow="0 12px 24px rgba(0,0,0,0.55)" />}
            <Box position="absolute" bottom="18px" left="50%" style={{ transform: "translateX(-50%)" }} zIndex={6}>
              <Image src={confLogo} alt="Conference" w="96px" h="96px" objectFit="contain" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.75))" }} />
            </Box>
          </Flex>
        </>
      )}
    </Flex>
  );
};
