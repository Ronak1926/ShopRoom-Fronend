"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import ShopkeeperShell from "@/components/shopkeeper/ShopkeeperShell";
import DashboardHero from "./_components/DashboardHero";
import StatCards from "./_components/StatCards";
import RecentActivityCard from "./_components/RecentActivityCard";
import RecentNotificationsTable from "./_components/RecentNotificationsTable";
import RoomInsightsCard from "./_components/RoomInsightsCard";
import MembersTable from "@/components/shopkeeper/MembersTable";
import DashboardSkeleton from "./_components/DashboardSkeleton";
import ShareModal from "@/components/ui/ShareModal";
import WhenVisible from "@/components/ui/WhenVisible";
import ChartCardSkeleton from "./_components/ChartCardSkeleton";
import { useDashboardData, joinsByDay, joinTrend } from "./_hooks/useDashboardData";
import { useDashboardMetrics } from "./_hooks/useDashboardMetrics";
import { DEFAULT_RANGE_DAYS, rangeLabel, rangeSpanLabel } from "./_data/ranges";

const MEMBERS_ANCHOR = "room-members";

// Recharts is the heaviest thing on the page and nothing above the fold needs
// it, so the four chart cards arrive on their own with a skeleton in place.
// next/dynamic only accepts an inline options literal, hence the repetition.
const PerformanceChart = dynamic(() => import("./_components/PerformanceChart"), {
  ssr: false,
  loading: () => <ChartCardSkeleton />,
});
const AudienceLocationCard = dynamic(() => import("./_components/AudienceLocationCard"), {
  ssr: false,
  loading: () => <ChartCardSkeleton />,
});
const MemberGrowthChart = dynamic(() => import("./_components/MemberGrowthChart"), {
  ssr: false,
  loading: () => <ChartCardSkeleton />,
});
const EngagementFunnel = dynamic(() => import("./_components/EngagementFunnel"), {
  ssr: false,
  loading: () => <ChartCardSkeleton />,
});

export default function ShopkeeperDashboard() {
  const { data, loading, error, reload } = useDashboardData();
  const [rangeDays, setRangeDays] = useState<number>(DEFAULT_RANGE_DAYS);
  const [showShare, setShowShare] = useState(false);

  const trend = useMemo(
    () => joinTrend(data?.members ?? [], rangeDays),
    [data?.members, rangeDays],
  );
  const joins = useMemo(
    () => joinsByDay(data?.members ?? [], rangeDays),
    [data?.members, rangeDays],
  );
  const { metrics, error: metricsError } = useDashboardMetrics(rangeDays, data?.designs ?? []);

  function scrollToMembers() {
    document.getElementById(MEMBERS_ANCHOR)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <ShopkeeperShell topBar={{ inviteLink: data?.inviteLink ?? undefined, onShareClick: () => setShowShare(true) }}>
          {!data ? (
            loading ? (
              <DashboardSkeleton />
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-(--color-border-strong) bg-(--color-bg-surface) py-16 px-6 text-center">
                <p className="text-[13px] text-(--color-text-secondary)">
                  {error ?? "Could not load your dashboard."}
                </p>
                <button
                  type="button"
                  onClick={() => void reload()}
                  className="flex items-center gap-1.5 h-9 px-4 rounded-lg border border-(--color-border-default) text-[12.5px] font-semibold text-(--color-text-secondary) hover:bg-(--color-bg-surface-hover) transition-colors cursor-pointer"
                >
                  <RefreshOutlinedIcon sx={{ fontSize: 15 }} />
                  Try again
                </button>
              </div>
            )
          ) : (
            <div className="flex flex-col gap-5">
              <DashboardHero
                data={data}
                rangeDays={rangeDays}
                onRangeChange={setRangeDays}
                rangeSpan={rangeSpanLabel(rangeDays)}
                onShare={() => setShowShare(true)}
              />

              {metricsError && !metrics && (
                <p role="alert" className="rounded-xl bg-(--color-danger-bg) px-4 py-3 text-[13px] text-(--color-danger)">
                  Could not load notification results. Refresh to try again.
                </p>
              )}

              {metrics ? (
                <StatCards
                  data={data}
                  metrics={metrics}
                  memberDelta={trend.delta}
                  windowLabel={`vs previous ${rangeDays} days`}
                />
              ) : (
                <ChartCardSkeleton />
              )}

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                <div className="xl:col-span-5 min-w-0">
                  <WhenVisible fallback={<ChartCardSkeleton />}>
                    {metrics ? <PerformanceChart series={metrics.series} rangeLabel={rangeLabel(rangeDays)} /> : <ChartCardSkeleton />}
                  </WhenVisible>
                </div>
                <div className="xl:col-span-3 min-w-0">
                  <WhenVisible fallback={<ChartCardSkeleton />}>
                    <AudienceLocationCard
                      audience={data.audience}
                      hasCoordinates={data.hasCoordinates}
                      onViewMembers={scrollToMembers}
                    />
                  </WhenVisible>
                </div>
                <div className="xl:col-span-4 min-w-0">
                  <WhenVisible fallback={<ChartCardSkeleton />}>
                    {metrics ? <RecentActivityCard sends={metrics.recent} /> : <ChartCardSkeleton />}
                  </WhenVisible>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                <div className="xl:col-span-7 min-w-0">
                  <WhenVisible fallback={<ChartCardSkeleton />}>
                    <MemberGrowthChart
                      joins={joins}
                      delta={trend.delta}
                      windowLabel={`vs previous ${rangeDays} days`}
                    />
                  </WhenVisible>
                </div>
                <div className="xl:col-span-5 min-w-0">
                  <WhenVisible fallback={<ChartCardSkeleton />}>
                    {metrics ? <EngagementFunnel metrics={metrics} /> : <ChartCardSkeleton />}
                  </WhenVisible>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <div className="xl:col-span-7 min-w-0">
                  <WhenVisible fallback={<ChartCardSkeleton />}>
                    {metrics ? <RecentNotificationsTable sends={metrics.recent} /> : <ChartCardSkeleton />}
                  </WhenVisible>
                </div>
                <div className="xl:col-span-5 min-w-0">
                  {metrics ? (
                    <RoomInsightsCard
                      membersTotal={data.membersTotal}
                      newMembers={trend.count}
                      newMembersDelta={trend.delta}
                      activeMembers={metrics.insights.activeMembers}
                      returningMembers={metrics.insights.returningMembers}
                      engagementScore={metrics.insights.engagementScore}
                      windowLabel={`vs previous ${rangeDays} days`}
                    />
                  ) : (
                    <ChartCardSkeleton />
                  )}
                </div>
              </div>

              <div id={MEMBERS_ANCHOR}>
                <WhenVisible fallback={<ChartCardSkeleton />}>
                  <MembersTable variant="preview" />
                </WhenVisible>
              </div>
            </div>
          )}

      {showShare && data?.inviteLink && (
        <ShareModal inviteLink={data.inviteLink} shopName={data.shopName} audience="shopkeeper" posterHref="/shopkeeper/poster" onClose={() => setShowShare(false)} />
      )}
    </ShopkeeperShell>
  );
}
