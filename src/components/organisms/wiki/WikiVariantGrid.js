import React from 'react';
import { WikiCtx, mergeWikiData } from './WikiCtx';
import { useLayoutDensity } from "../../../hooks/useLayoutDensity";
import PageShell from '../../layouts/PageShell';
import WikiHeroBanner from './WikiHeroBanner';
import IdentityCard from './IdentityCard';
import QuickFactsCard from './QuickFactsCard';
import StadiumCard from './StadiumCard';
import BandShowcaseCard from './BandShowcaseCard';
import TraditionsBanner from './TraditionsBanner';
import RivalryCard from './RivalryCard';
import HistoryTimelineCard from './HistoryTimelineCard';
import NotableAlumniCard from './NotableAlumniCard';
import FootballLegacyCard from './FootballLegacyCard';
import FunFactsCard from './FunFactsCard';
import SocialInfluencerCard from './SocialInfluencerCard';
import BrandingCard from './BrandingCard';

// Square corners on mobile — one wrapper instead of editing every slot, and
// it stays a plain PageShell.Slot on desktop. `mobileCols` lets a slot claim
// a different span on mobile, for cards too cramped to share a row there.
const Slot = ({ radius = "none", cols, rows, mobileCols, mobileRows, children, ...rest }) => {
  const { isMobile } = useLayoutDensity();
  return (
    <PageShell.Slot
      cols={isMobile && mobileCols ? mobileCols : cols}
      rows={isMobile && mobileRows ? mobileRows : rows}
      radius={isMobile ? "none" : radius}
      {...rest}
    >
      {children}
    </PageShell.Slot>
  );
};

const WikiVariantGrid = ({ team, data }) => (
  <WikiCtx.Provider value={mergeWikiData(team, data)}>
    <PageShell embedded>
      <Slot cols={4}><WikiHeroBanner /></Slot>
      <Slot cols={2} rows={2} radius="xl"><IdentityCard /></Slot>
      {/* Mobile stacks these two as single rows in the right-hand half,
          beside the school column, instead of each taking a quarter-width
          column of their own (which wrapped "Suburban / Urban" and
          "SWAC · East" onto three lines apiece). */}
      <Slot cols={1} mobileCols={2} rows={2} mobileRows={1} radius="xl"><QuickFactsCard /></Slot>
      <Slot cols={1} mobileCols={2} rows={2} mobileRows={1} radius="xl"><StadiumCard /></Slot>
      <Slot cols={4} radius="xl"><BandShowcaseCard /></Slot>
      <Slot cols={4} radius="xl"><TraditionsBanner /></Slot>
      <Slot cols={1} radius="xl"><RivalryCard /></Slot>
      <Slot cols={2} radius="xl"><HistoryTimelineCard /></Slot>
      <Slot cols={1} radius="xl"><NotableAlumniCard /></Slot>
      <Slot cols={4} radius="xl"><FootballLegacyCard /></Slot>
      <Slot cols={1} radius="xl"><FunFactsCard /></Slot>
      <Slot cols={2} radius="xl"><SocialInfluencerCard /></Slot>
      <Slot cols={1} radius="xl"><BrandingCard /></Slot>
    </PageShell>
  </WikiCtx.Provider>
);

export default WikiVariantGrid;
