import { Box, Text } from "@chakra-ui/react";
import { BannerControlStrip, BannerGhostWord, BannerTitleArea } from "../banner/BannerFrame";
import { useLayoutDensity } from "../../../hooks/useLayoutDensity";

export const StatsScopeHeading = ({ title, ghost, children }) => (
  <>
    <BannerGhostWord text={ghost} />
    {children}
    <Box position="relative" zIndex={1}>
      <Text
        fontWeight="black"
        fontStyle="italic"
        color="white"
        textTransform="uppercase"
        lineHeight={0.85}
        letterSpacing="-0.04em"
        fontSize="clamp(2.6rem, 7vw, 7.5rem)"
        whiteSpace="nowrap"
      >
        {title}
      </Text>
    </Box>
  </>
);

export const StatsDesktopBanner = ({ gradient, heading, children }) => (
  <Box
    position="relative"
    overflow="hidden"
    borderRadius="2xl"
    border="1px solid"
    borderColor="whiteAlpha.100"
    h="full"
    w="full"
    bg={gradient}
    display="flex"
    flexDirection="column"
  >
    <BannerTitleArea>{heading}</BannerTitleArea>
    {children != null ? <BannerControlStrip>{children}</BannerControlStrip> : null}
  </Box>
);

export const StatsScopeBanner = ({ gradient, heading, children }) => {
  const { isMobile } = useLayoutDensity();

  if (isMobile) {
    return (
      <Box key="mobile" position="relative" overflow="hidden" h="full" w="full" display="flex" flexDirection="column">
        <Box position="relative" overflow="hidden" flex="1" minH={0} bg={gradient} display="flex" flexDirection="column">
          <BannerTitleArea>{heading}</BannerTitleArea>
        </Box>
        <BannerControlStrip bg="transparent" borderTop="none">{children}</BannerControlStrip>
      </Box>
    );
  }

  return (
    <StatsDesktopBanner gradient={gradient} heading={heading}>{children}</StatsDesktopBanner>
  );
};
