import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGenerateBriefing } from "@workspace/api-client-react";
import { ArrowRight, Sparkles, CalendarDays, FileText, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Empty, ErrorState, PageSkeleton, Panel, Pill, Stat } from "@/components/kit";
import { EngagementExplanation } from "@/components/engagement-explanation";
import { MissingSnapshots } from "@/components/missing-snapshots";
import { PIPELINE, pct, errMsg, fmtDate, fmtNum, label, todayIST, useInvalidate, useRole, useWorkspace } from "@/lib/studio";
import { analyticsDateScope, analyticsScopeSearch, dashboardPerformanceView, EVIDENCE_VIEWS, type EvidenceView } from "@/lib/analytics-evidence";

export default function Dashboard() {
  const { data: ws, isLoading, error, refetch } = useWorkspace();
  const { canEdit, session } = useRole();
  const gen = useGenerateBriefing();
  const invalidate = useInvalidate();
  const [, nav] = useLocation();
  const { toast } = useToast();
  const [evidenceView, setEvidenceView] = useState<EvidenceView>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [asOf, setAsOf] = useState("");

  if (isLoading) return <PageSkeleton />;
  if (error || !ws) return <ErrorState message={errMsg(error)} onRetry={() => refetch()} />;

  const s = ws.summary;
  const performance = dashboardPerformanceView(ws.metrics, ws.publications, evidenceView, from, to, asOf);
  const today = todayIST();
  const todays = ws.briefings.find((b) => b.date === today);
  const upcoming = [...ws.calendar].filter((e) => e.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 6);
  const recent = [...ws.content].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);
  const byId = new Map(ws.content.map((c) => [c.id, c]));
  const counts = PIPELINE.map((p) => ({ p, n: ws.content.filter((c) => c.status === p).length }));
  const max = Math.max(1, ...counts.map((c) => c.n));
  const first = (session?.name || ws.profile.name || "").split(" ")[0];

  const generate = () => {
    if (todays) return nav("/daily");
    gen.mutate({ data: {} }, {
      onSuccess: () => { invalidate(); nav("/daily"); },
      onError: (e) => toast({ title: "Briefing unavailable", description: errMsg(e), variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-6">
      <section className="hero-wash rise relative isolate [&>*:not(img)]:relative overflow-hidden rounded-[24px] px-6 py-9 text-[#FBF5EE] md:px-10 md:py-11">
        <img src={`${import.meta.env.BASE_URL}images/luxury-botanical.webp`} alt="" aria-hidden width={1024} height={1024} decoding="async" className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[42%] object-cover object-[60%_55%] opacity-60 [mask-image:linear-gradient(to_right,transparent,black_60%)] md:block" />
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#D89A3D]">{fmtDate(today)}{first && ` · Good to see you, ${first}`}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">Create with <span className="font-display font-normal italic text-[#D89A3D]">purpose.</span></h1>
        <p className="mt-2 max-w-lg text-white/70">Discover meaningful ideas. Build your voice. Grow smarter.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {canEdit || todays ? (
            <Button onClick={generate} disabled={gen.isPending} className="rounded-full bg-[#D89A3D] text-[#4A2A1F] hover:bg-[#F3D3B3]" data-testid="button-generate-strategy">
              <Sparkles className="mr-2 h-4 w-4" />{gen.isPending ? "Reading your studio..." : todays ? "Open Today's Strategy" : "Generate Today's Strategy"}
            </Button>
          ) : null}
          <Link href="/studio" className="inline-flex h-9 items-center rounded-full border border-white/20 px-4 text-sm hover:bg-white/10" data-testid="link-new-content">New content</Link>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Content pieces" value={fmtNum(s.totalContent)} />
        <Stat label="Awaiting review" value={fmtNum(s.awaitingReview)} />
        <Stat label="Scheduled" value={fmtNum(s.scheduled)} />
        <Stat label="Published" value={fmtNum(s.published)} />
      </div>
      <Panel title="Performance summary" action={<Link href={`/analytics${analyticsScopeSearch(evidenceView, from, to, asOf)}`} className="text-xs text-primary hover:underline" data-testid="link-dashboard-analytics">Analytics · same evidence &amp; dates</Link>}>
        <div className="mb-4 space-y-1">
          <Label htmlFor="dashboard-evidence-view" className="text-[11px]">Publication evidence</Label>
          <Select value={evidenceView} onValueChange={value => setEvidenceView(value as EvidenceView)}>
            <SelectTrigger id="dashboard-evidence-view" className="h-8 w-full sm:w-72" data-testid="select-dashboard-evidence-view" aria-describedby="dashboard-evidence-description"><SelectValue /></SelectTrigger>
            <SelectContent>{EVIDENCE_VIEWS.map(view => <SelectItem key={view.value} value={view.value} data-testid={`option-dashboard-evidence-${view.value}`}>{view.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <div className="space-y-1"><Label htmlFor="dashboard-from" className="text-[11px]">Published from</Label><Input id="dashboard-from" type="date" className="h-8 w-40" value={from} onChange={e => setFrom(e.target.value)} data-testid="input-dashboard-from" /></div>
          <div className="space-y-1"><Label htmlFor="dashboard-to" className="text-[11px]">Published to</Label><Input id="dashboard-to" type="date" className="h-8 w-40" value={to} onChange={e => setTo(e.target.value)} data-testid="input-dashboard-to" /></div>
          <div className="space-y-1"><Label htmlFor="dashboard-as-of" className="text-[11px]">Snapshots observed through</Label><Input id="dashboard-as-of" type="date" className="h-8 w-40" value={asOf} onChange={e => setAsOf(e.target.value)} data-testid="input-dashboard-as-of" aria-describedby="dashboard-cutoff-help" /></div>
          {(from || to || asOf) && <Button size="sm" variant="ghost" onClick={() => { setFrom(""); setTo(""); setAsOf(""); }} data-testid="button-dashboard-clear-dates">Clear dates</Button>}
        </div>
        <p id="dashboard-cutoff-help" className="mb-4 text-xs text-muted-foreground">Optional snapshot cutoff, independent of publication dates. Leave blank to use Published to, or no cutoff when Published to is blank.</p>
        {from && to && from > to && <p className="mb-4 text-sm text-destructive" role="alert">Published from must be on or before Published to. No snapshots qualify.</p>}
        <div id="dashboard-evidence-description" className="mb-4 space-y-1 text-xs text-muted-foreground" data-testid="text-dashboard-evidence-scope" role="status">
          <p><strong className="text-foreground">{EVIDENCE_VIEWS.find(view => view.value === evidenceView)?.label}.</strong> {analyticsDateScope(from, to, asOf)} · {performance.observations.length} selected historical observations · {performance.metrics.length} latest snapshots per media ID.</p>
          <p>Outside the publication date range: {performance.outsideDates} observations. Observations after the snapshot cutoff remain in Analytics history but are excluded from totals.</p>
          <p>Excluded by evidence view: {evidenceView === "all" ? "none" : `${evidenceView === "current" ? 0 : performance.counts.current} current, ${evidenceView === "superseded" ? 0 : performance.counts.superseded} superseded, ${evidenceView === "unknown" ? 0 : performance.counts.unknown} unknown-version observations`}. Content workflow counts are unchanged.</p>
          <p>Current means not superseded now. Unknown includes unlinked observations and unavailable publication records; dates or media IDs never establish a version. Historical observations keep their original evidence and are never moved to replacements.</p>
          <p>Views and engagement use only the latest selected snapshot per media ID; cumulative snapshots are never added together. Different media IDs remain separate, even in a correction chain: All evidence is not a deduplicated total across replacement IDs. Followers are account-wide and are not filtered by publication evidence or dates.</p>
        </div>
        {!performance.observations.length && <p className="mb-4 text-sm text-muted-foreground" data-testid="text-dashboard-no-evidence">{ws.metrics.length ? "No observations in this evidence and date view. Choose All evidence and clear dates to see recorded history." : "No metrics recorded. Add metrics in Analytics to see performance."}</p>}
        {!!performance.observations.length && !performance.metrics.length && <p className="mb-4 text-sm text-muted-foreground" data-testid="text-dashboard-no-snapshots">No snapshots qualify on or before the cutoff. Later observations remain available in Analytics history.</p>}
        <MissingSnapshots posts={performance.missingSnapshots} cutoff={asOf || to} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <Stat label="Followers" value={fmtNum(s.followers)} hint={s.followers === null ? "Account-wide · no metrics recorded" : "Account-wide · latest recorded"} />
          <Stat label="Views" value={fmtNum(performance.views)} hint={`Reported for ${performance.viewsSampleSize}/${performance.metrics.length} selected posts`} />
          <Stat label="Engagement · reach-weighted" value={pct(performance.engagementRate)} hint={`${performance.engagementSampleSize}/${performance.metrics.length} selected posts with complete data`} />
        </div>
        <EngagementExplanation />
      </Panel>

      <Panel title="Production pipeline" action={<Link href="/library" className="text-xs text-primary hover:underline">Library</Link>}>
        {ws.content.length === 0 ? (
          <Empty compact icon={<FileText className="h-5 w-5" />} title="The pipeline is clear" body="Generate a briefing or draft your first piece in the studio to see it move from idea to published." />
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4 lg:grid-cols-8">
            {counts.map(({ p, n }) => (
              <Link key={p} href={`/library?status=${p}`} className="group" data-testid={`link-pipeline-${p}`}>
                <div className="flex h-16 items-end rounded-lg bg-muted/60 p-1"><div className="w-full rounded-md bg-[#6B3E2E] transition-opacity group-hover:opacity-80" style={{ height: `${Math.max(6, (n / max) * 100)}%`, opacity: n ? 1 : 0.15 }} /></div>
                <p className="mt-1.5 text-lg font-semibold tabular-nums">{n}</p>
                <p className="text-[11px] leading-tight text-muted-foreground">{label(p)}</p>
              </Link>
            ))}
          </div>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Upcoming" action={<Link href="/calendar" className="text-xs text-primary hover:underline">Calendar</Link>} bodyClass="p-0">
          {upcoming.length === 0 ? <Empty compact icon={<CalendarDays className="h-5 w-5" />} title="Nothing scheduled" body="Plan a slot from the calendar or any content piece." /> : (
            <ul className="divide-y">{upcoming.map((e) => (
              <li key={e.id} className="flex items-center gap-4 px-5 py-3">
                <div className="w-14 text-center"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">{fmtDate(e.date).split(" ")[1]}</p><p className="text-xl font-semibold leading-none">{e.date.slice(8)}</p></div>
                <div className="min-w-0 flex-1"><Link href={`/content/${e.contentId}`} className="block truncate text-sm font-medium hover:text-primary">{byId.get(e.contentId)?.title ?? "Removed content"}</Link><p className="text-xs text-muted-foreground">{e.time} IST{e.assignee && ` · ${e.assignee}`}</p></div>
              </li>))}</ul>
          )}
        </Panel>
        <Panel title="Recently touched" bodyClass="p-0">
          {recent.length === 0 ? <Empty compact icon={<ShieldCheck className="h-5 w-5" />} title="No content yet" body="Everything you create, research or convert shows up here." /> : (
            <ul className="divide-y">{recent.map((c) => (
              <li key={c.id}><Link href={`/content/${c.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/40" data-testid={`link-recent-${c.id}`}>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{c.title}</p><p className="text-xs text-muted-foreground">{c.format} · {c.language} · {fmtDate(c.updatedAt)}</p></div>
                <Pill value={c.status} /><ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Link></li>))}</ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
