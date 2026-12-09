import { ArrowRight, Sparkles, CheckCircle2, Play, Users, MessageSquare, Video, TrendingUp } from 'lucide-react';

interface HeroProps {
  onGetDemo?: () => void;
  onWatchTour?: () => void;
}

export function Hero({ onGetDemo, onWatchTour }: HeroProps) {
  return (
    <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 overflow-hidden bg-white">
      <div aria-hidden="true" className="absolute inset-0 bg-grid-soft opacity-70 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)] pointer-events-none" />
      <div aria-hidden="true" className="absolute -top-20 left-1/4 w-[520px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,112,243,0.12),transparent_70%)] blur-2xl pointer-events-none" />
      <div aria-hidden="true" className="absolute top-20 right-1/4 w-[520px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14),transparent_70%)] blur-2xl pointer-events-none" />
      {/* Subtle background glow */}
      <div
        aria-hidden="true"
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-neutral-200/50 via-neutral-100/30 to-transparent blur-3xl -z-10 rounded-full pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Copy */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          {/* Eyebrow Pill */}
          <div className="eyebrow">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Real Estate Sales &amp; Marketing OS</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-[2.5rem] sm:text-6xl lg:text-7xl font-bold tracking-[-0.04em] text-[#171717] leading-[1.08] text-balance">
            The all-in-one AI CRM built for{' '}
            <span className="text-gradient-brand">
              high-growth property teams.
            </span>
          </h1>

          {/* Subtext */}
          <p className="text-lg sm:text-xl text-neutral-600 max-w-2xl mx-auto font-normal leading-relaxed">
            Capture enquiries from Meta and property portals, trigger instant verified WhatsApp follow-ups, synthesize studio-grade marketing reels with Video Lab, and close deals faster.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGetDemo}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-[15px] font-medium text-white bg-[#171717] hover:bg-zinc-700 transition-all active:scale-[0.98]"
            >
              Get a demo
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#intro"
              onClick={(e) => {
                e.preventDefault();
                onWatchTour?.();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-[15px] font-medium text-neutral-800 bg-white hover:bg-neutral-50 border border-neutral-200 transition-all"
            >
              <Play className="w-4 h-4 fill-neutral-800 text-neutral-800" />
              Watch product tour
            </a>
          </div>

          {/* Micro Trust Proof */}
          <div className="flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-[13px] text-neutral-500 pt-2 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              14-day free trial
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Zero setup fees
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Meta &amp; WhatsApp integrations
            </span>
          </div>
        </div>

        {/* Dashboard Preview Section */}
        <div className="mt-12 sm:mt-16 relative max-w-6xl mx-auto">
          {/* Subtle outer glow */}
          <div className="absolute -inset-2 sm:-inset-4 bg-gradient-to-b from-neutral-200/60 to-neutral-300/20 rounded-3xl sm:rounded-[32px] blur-xl -z-10" />

          {/* Mockup Frame */}
          <div className="rounded-2xl border border-neutral-200 bg-white shadow-[0_30px_80px_-30px_rgba(23,23,23,0.25)] overflow-hidden">
            {/* Mock Window Controls Header */}
            <div className="h-10 bg-neutral-100/90 border-b border-neutral-200 px-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-neutral-300" />
                <div className="w-3 h-3 rounded-full bg-neutral-300" />
                <div className="w-3 h-3 rounded-full bg-neutral-300" />
                <span className="ml-3 hidden sm:inline text-[11px] font-medium text-neutral-500">Dashboard preview</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold text-neutral-700 bg-white px-2 py-0.5 rounded-full border border-neutral-300">
                Sample data · illustrative only
              </div>
            </div>

            {/* Mock Dashboard Body */}
            <div className="p-4 sm:p-6 lg:p-8 bg-neutral-50/60 space-y-6">
              {/* Stat Cards Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 bg-white rounded-xl border border-neutral-200 hover-lift">
                  <div className="flex items-center justify-between gap-2 text-neutral-500 text-[12px] font-medium">
                    <span>Active Leads</span>
                    <Users className="w-4 h-4 text-neutral-400 shrink-0" />
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-[#0A0A0A] mt-1 tabular-nums">2,480</div>
                  <span className="text-[11px] text-emerald-600 font-medium">Across all channels</span>
                </div>

                <div className="p-4 bg-white rounded-xl border border-neutral-200 hover-lift">
                  <div className="flex items-center justify-between gap-2 text-neutral-500 text-[12px] font-medium">
                    <span>Site Visits Booked</span>
                    <TrendingUp className="w-4 h-4 text-neutral-400 shrink-0" />
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-[#0A0A0A] mt-1 tabular-nums">142</div>
                  <span className="text-[11px] text-emerald-600 font-medium">Booked via WhatsApp</span>
                </div>

                <div className="p-4 bg-white rounded-xl border border-neutral-200 hover-lift">
                  <div className="flex items-center justify-between gap-2 text-neutral-500 text-[12px] font-medium">
                    <span>AI Reels Produced</span>
                    <Video className="w-4 h-4 text-neutral-400 shrink-0" />
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-[#0A0A0A] mt-1 tabular-nums">38</div>
                  <span className="text-[11px] text-emerald-600 font-medium">Ready to publish</span>
                </div>

                <div className="p-4 bg-white rounded-xl border border-neutral-200 hover-lift">
                  <div className="flex items-center justify-between gap-2 text-neutral-500 text-[12px] font-medium">
                    <span>Pipeline Value</span>
                    <Sparkles className="w-4 h-4 text-neutral-400 shrink-0" />
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-[#0A0A0A] mt-1 tabular-nums">₹46.2 Cr</div>
                  <span className="text-[11px] text-neutral-500 font-medium">Deals in negotiation</span>
                </div>
              </div>

              {/* Mock Two-Column Core Feature UI */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left: Video Lab & AI Reel Studio Preview */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-neutral-200 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center">
                        <Video className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-[14px] font-bold text-[#0A0A0A]">Video Lab: Creator Reel Builder</h4>
                        <p className="text-[11px] text-neutral-500">Automated A-roll speech captions, animated hook &amp; B-roll cuts</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold bg-neutral-900 text-white px-2.5 py-1 rounded-full whitespace-nowrap">
                      Ready to Render
                    </span>
                  </div>

                  {/* Mock Video Lab Timeline Bar */}
                  <div className="p-3 bg-neutral-900 rounded-xl text-white space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 text-[11px] text-neutral-400">
                      <span>Preview Reel: Luxury 4BHK Penthouse</span>
                      <span className="text-emerald-400 font-mono">00:32 • 1080x1920</span>
                    </div>
                    <div className="h-7 bg-neutral-800 rounded-lg flex items-center p-1 gap-1 overflow-hidden">
                      <div className="h-full w-1/4 bg-amber-500/80 rounded text-[9px] flex items-center justify-center font-bold text-black overflow-hidden">HOOK</div>
                      <div className="h-full w-1/3 bg-blue-500/80 rounded text-[9px] flex items-center justify-center font-bold overflow-hidden whitespace-nowrap">LIVING<span className="hidden sm:inline">&nbsp;ROOM</span></div>
                      <div className="h-full w-1/4 bg-emerald-500/80 rounded text-[9px] flex items-center justify-center font-bold overflow-hidden">TERRACE</div>
                      <div className="h-full flex-1 min-w-0 bg-purple-500/80 rounded text-[9px] flex items-center justify-center font-bold overflow-hidden whitespace-nowrap">CTA</div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-neutral-300">
                      <span>✓ VidStab Active</span>
                      <span>✓ Color Balanced</span>
                      <span>✓ EBU -14 LUFS Loudness</span>
                    </div>
                  </div>
                </div>

                {/* Right: WhatsApp Lead Journey Preview */}
                <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-neutral-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-[14px] font-bold text-[#0A0A0A]">Instant WhatsApp Lead Journey</h4>
                        <p className="text-[11px] text-neutral-500">Auto-qualification &amp; site visit booking</p>
                      </div>
                    </div>
                  </div>

                  {/* Mock Chat Bubble Stream */}
                  <div className="space-y-2 text-[12px]">
                    <div className="p-2.5 rounded-xl bg-neutral-100 max-w-[85%] text-neutral-800">
                      👋 Hi Rajesh, thank you for your enquiry on <strong>The Grand Mirage Luxury Suites</strong>! Here is the official brochure &amp; floor plan.
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-600 text-white max-w-[85%] ml-auto">
                      Can I visit this Saturday around 11:30 AM?
                    </div>
                    <div className="p-2.5 rounded-xl bg-neutral-100 max-w-[85%] text-neutral-800 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Confirmed! Assigned to Senior Broker Vikram. Calendar invite sent.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

