import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { contrast, teamAccent, teamColor, teamLogo, teamMeta, withAlpha } from "./exportData";

export const SKINNY_W = 200;
export const SKINNY_H = 2200;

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

const cutoutFor = (game, winnerId) => {
  const weekMap = CUTOUTS_BY_WEEK[Number(game?.week)];
  if (!weekMap || !winnerId) return null;
  const v5Id = String(winnerId).replace(/25$/, "");
  return weekMap[v5Id] ?? null;
};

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
  if (conf === "MEAC") return "/assets/meaclogo.png";
  return "/assets/swaclogo.png";
};

const luminanceOf = (hex) => {
  const raw = String(hex ?? "").replace("#", "");
  if (raw.length !== 6) return 128;
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};

const pickWinnerTextColor = (primary, accent, isDarkBg) => {
  if (isDarkBg) {
    if (luminanceOf(primary) >= 105) return primary;
    if (luminanceOf(accent) >= 120) return accent;
    return "#FBBF24";
  }
  if (luminanceOf(primary) <= 150) return primary;
  if (luminanceOf(accent) <= 150) return accent;
  return "#0F172A";
};

const paletteFor = (winnerId, winnerMeta, colorMode) => {
  const primary = teamColor(winnerId, "#18181B");
  const accent = teamAccent(winnerId, "#F4F4F5");
  const isBlackPrimary = primary.toLowerCase() === "#000000" || primary.toLowerCase() === "#0b0b0d";
  const capBg = `linear-gradient(135deg, ${primary} 0%, ${primary} 62%, ${accent} 100%)`;
  const capBorder = `6px solid ${accent}`;

  if (colorMode === "conference") {
    const isMeac = winnerMeta?.conference === "MEAC";
    if (isMeac) {
      return {
        bodyBg: `linear-gradient(180deg, ${withAlpha(primary, 0.16)} 0%, #D8DEE9 28%, #E2E8F0 75%, ${withAlpha(primary, 0.22)} 100%)`,
        flatBg: "#DCE2EC",
        capBg,
        capBorder,
        textColor: "#0F172A",
        winnerColor: pickWinnerTextColor(primary, accent, false),
      };
    }
    return {
      bodyBg: "linear-gradient(180deg, #1E2028 0%, #2B2E38 50%, #1C1E24 100%)",
      flatBg: "#22252E",
      capBg,
      capBorder,
      textColor: "#F4F4F5",
      winnerColor: pickWinnerTextColor(primary, accent, true),
    };
  }

  if (colorMode === "dvd") {
    return {
      bodyBg: `linear-gradient(180deg, ${withAlpha(primary, 0.14)} 0%, #D8DEE9 28%, #E2E8F0 75%, ${withAlpha(primary, 0.2)} 100%)`,
      flatBg: "#DCE2EC",
      capBg,
      capBorder,
      textColor: "#0F172A",
      winnerColor: pickWinnerTextColor(primary, accent, false),
    };
  }

  if (colorMode === "dark") {
    return {
      bodyBg: `linear-gradient(180deg, ${withAlpha(primary, 0.32)} 0%, #0B0B0D 32%, #0B0B0D 75%, ${withAlpha(primary, 0.25)} 100%)`,
      flatBg: "#0B0B0D",
      capBg,
      capBorder,
      textColor: "#F4F4F5",
      winnerColor: pickWinnerTextColor(primary, accent, true),
    };
  }

  // "winner" — full team primary body with secondary/contrast cap
  const bodyBase = isBlackPrimary ? "#18181B" : primary;
  const bodyText = contrast(bodyBase);
  return {
    bodyBg: `linear-gradient(180deg, ${bodyBase} 0%, ${bodyBase} 72%, ${withAlpha("#000000", 0.35)} 100%)`,
    flatBg: bodyBase,
    capBg,
    capBorder,
    textColor: bodyText,
    winnerColor: pickWinnerTextColor(accent, bodyText, luminanceOf(bodyBase) < 128),
  };
};

export const hasSkinnyCutout = (game) => {
  const { away, home } = sidesOf(game);
  const awayScore = Number(game?.awayScore);
  const homeScore = Number(game?.homeScore);
  let winnerId = game?.winnerTeamId;
  if (Number.isFinite(awayScore) && Number.isFinite(homeScore) && awayScore !== homeScore) {
    winnerId = awayScore > homeScore ? away?.teamId : home?.teamId;
  }
  return Boolean(cutoutFor(game, winnerId));
};

export const WeeklySkinnyStrip = ({ game, colorMode = "conference", showCutouts = false, innerRef }) => {
  const { away, home } = sidesOf(game);
  const winner = pickWinner(game);
  const winnerId = winner?.teamId;
  const winnerMeta = teamMeta(winnerId);
  const hasWinnerLogo = Boolean(winnerId && winnerMeta);

  const awayMeta = teamMeta(away?.teamId);
  const homeMeta = teamMeta(home?.teamId);
  const awayLabel = (awayMeta?.name || away?.name || away?.shortName || "AWAY").toUpperCase();
  const homeLabel = (homeMeta?.name || home?.name || home?.shortName || "HOME").toUpperCase();
  const awayScore = game?.awayScore ?? "—";
  const homeScore = game?.homeScore ?? "—";
  const spineText = `${awayLabel} ${awayScore} - ${homeLabel} ${homeScore}`;

  const awayScoreNum = Number(game?.awayScore);
  const homeScoreNum = Number(game?.homeScore);
  const hasScores = Number.isFinite(awayScoreNum) && Number.isFinite(homeScoreNum) && awayScoreNum !== homeScoreNum;
  const awayWin = hasScores ? awayScoreNum > homeScoreNum : Boolean(winnerId && away?.teamId === winnerId);
  const homeWin = hasScores ? homeScoreNum > awayScoreNum : Boolean(winnerId && home?.teamId === winnerId);

  const confLogo = conferenceLogoFor(game, winnerMeta);
  const pal = paletteFor(winnerId, winnerMeta, colorMode);
  const cutoutUrl = showCutouts ? cutoutFor(game, winnerId) : null;
  const spineFontSize = cutoutUrl
    ? (spineText.length > 44 ? 32 : spineText.length > 36 ? 38 : 44)
    : (spineText.length > 44 ? 36 : spineText.length > 36 ? 42 : 48);

  return (
    <Flex
      ref={innerRef}
      direction="column"
      align="center"
      justify="space-between"
      w={`${SKINNY_W}px`}
      h={`${SKINNY_H}px`}
      bg={pal.flatBg}
      style={{ backgroundImage: pal.bodyBg }}
      position="relative"
      overflow="hidden"
      flexShrink={0}
      userSelect="none"
    >
      {/* Top curved DVD-style cap with winning team's primary + secondary colors */}
      <Flex
        w="260px"
        h="220px"
        mt="-30px"
        borderRadius="0 0 50% 50%"
        style={{ backgroundImage: pal.capBg, borderBottom: pal.capBorder }}
        align="center"
        justify="center"
        pt="28px"
        flexShrink={0}
        boxShadow="0 8px 24px rgba(0,0,0,0.28)"
      >
        {hasWinnerLogo ? (
          <Image src={teamLogo(winnerId)} alt={winnerMeta.name} w="112px" h="112px" objectFit="contain" />
        ) : (
          <Text fontSize="26px" fontWeight="950" color={contrast(teamColor(winnerId, "#18181B"))} letterSpacing="0.06em" textAlign="center" px={4}>
            {winner?.shortName ?? "WIN"}
          </Text>
        )}
      </Flex>

      {/* Middle vertical spine: [Away Logo] AWAY SCORE - HOME SCORE [Home Logo] (anchored from bottom) */}
      <Flex flex="1" align="center" justify="flex-start" direction="column-reverse" gap="20px" w="full" pt="48px" pb="48px" overflow="hidden">
        {awayMeta && (
          <Image
            src={teamLogo(away.teamId)}
            alt={awayLabel}
            w="46px"
            h="46px"
            objectFit="contain"
            flexShrink={0}
            style={{ transform: "rotate(-90deg)" }}
          />
        )}
        <Text
          color={pal.textColor}
          fontFamily="'Arial Narrow', 'Oswald', 'Roboto Condensed', sans-serif"
          fontSize={`${spineFontSize}px`}
          fontWeight="900"
          letterSpacing="0.02em"
          lineHeight={1}
          whiteSpace="nowrap"
          style={{
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <Box as="span" color={awayWin ? pal.winnerColor : pal.textColor}>
            {awayLabel} {awayScore}
          </Box>
          <Box as="span" color={pal.textColor}>
            {" - "}
          </Box>
          <Box as="span" color={homeWin ? pal.winnerColor : pal.textColor}>
            {homeLabel} {homeScore}
          </Box>
        </Text>
        {homeMeta && (
          <Image
            src={teamLogo(home.teamId)}
            alt={homeLabel}
            w="46px"
            h="46px"
            objectFit="contain"
            flexShrink={0}
            style={{ transform: "rotate(-90deg)" }}
          />
        )}
      </Flex>

      {/* Bottom: conference logo + player cutout flush at the bottom */}
      <Flex direction="column" align="center" justify="flex-end" w="full" flexShrink={0}>
        <Flex w="full" h={cutoutUrl ? "96px" : "170px"} align="center" justify="center" pb={cutoutUrl ? "12px" : "28px"}>
          <Image src={confLogo} alt="Conference" w={cutoutUrl ? "82px" : "104px"} h={cutoutUrl ? "82px" : "104px"} objectFit="contain" />
        </Flex>
        {cutoutUrl && (
          <Flex w="full" h="360px" align="flex-end" justify="center" overflow="hidden" px="4px">
            <Image src={cutoutUrl} alt="" w="full" h="full" objectFit="contain" objectPosition="bottom center" />
          </Flex>
        )}
      </Flex>
    </Flex>
  );
};
