import { useState } from 'react';

const DEMO_FLOWS = [
    {
        id: 'acme-support',
        company: 'Acme Support',
        publicId: '8f3a-4c1e',
        updated: '2 min',
        badgeBg: 'bg-zinc-900 text-white',
        initials: 'AS',
        welcome:
            'Hi there! Welcome to Acme Support — choose a topic below to get instant answers.',
        rootQuestion: 'Pricing & Plans',
        hybridReply:
            'Our Starter plan is free for 1 workspace, and Team unlocks unlimited admin seats.',
        options: [
            {
                id: 'starter-tier',
                label: 'Starter vs Pro limits',
                reply: 'Starter supports 1 company chatbot with up to 10 nested FAQ levels. Pro adds priority SLAs and custom domains.',
            },
            {
                id: 'annual-billing',
                label: 'Annual billing discount',
                reply: 'Annual workspaces save 20% and include instant role management for owners and admins.',
            },
        ],
    },
    {
        id: 'onboarding',
        company: 'Northstar Studio',
        publicId: '2c91-9a04',
        updated: '6 min',
        badgeBg: 'bg-[#A855F7] text-white',
        initials: 'NS',
        welcome:
            'Welcome to Northstar Studio! Need help launching your embedded FAQ widget?',
        rootQuestion: 'Website Integration',
        hybridReply:
            'Copy either the floating corner launcher script or the responsive iframe snippet into your HTML.',
        options: [
            {
                id: 'floating-script',
                label: 'Floating corner widget',
                reply: 'Paste the floating <script> snippet before </body> — it loads your published widget in an isolated corner frame.',
            },
            {
                id: 'publish-check',
                label: 'Publishing requirements',
                reply: 'Every chatbot starts in draft mode and requires at least 1 active root FAQ before going live.',
            },
        ],
    },
    {
        id: 'workspace-roles',
        company: 'Vertex Cloud',
        publicId: '4e12-b78f',
        updated: '12 min',
        badgeBg: 'bg-indigo-700 text-white',
        initials: 'VC',
        welcome:
            'Hello from Vertex Cloud! Ask about team permissions or FAQ authoring access.',
        rootQuestion: 'Team & Permissions',
        hybridReply:
            'Companies support Owner, Admin, and Member roles enforced across every route.',
        options: [
            {
                id: 'admin-access',
                label: 'What can Admins do?',
                reply: 'Owners and Admins can configure chatbots, edit nested FAQs, publish/unpublish, and view embed snippets.',
            },
            {
                id: 'member-access',
                label: 'Read-only Members',
                reply: 'Active Members can inspect workspaces, review FAQ trees, and test conversations in Live Preview.',
            },
        ],
    },
    {
        id: 'fallback-rules',
        company: 'Lumen Retail',
        publicId: '9b40-11da',
        updated: '18 min',
        badgeBg: 'bg-zinc-200 text-zinc-700',
        initials: 'LR',
        welcome:
            'Hi! Welcome to Lumen Retail. Select any topic to explore our self-service FAQ tree.',
        rootQuestion: 'Fallback Behavior',
        hybridReply:
            'If a menu node has no active child options, DDBots Studio displays your configured fallback reply cleanly.',
        options: [
            {
                id: 'hidden-branch',
                label: 'Hiding draft branches',
                reply: 'Deactivating any parent FAQ immediately hides its entire child branch from both Preview and the public API.',
            },
            {
                id: 'depth-guard',
                label: 'Nesting depth limit',
                reply: 'Trees support up to 10 nested levels with server-side cycle and cross-company protection.',
            },
        ],
    },
];

const SPARKLINE_BARS = [
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
];

function DeflectionRateCard({ className = '' }) {
    return (
        <div
            className={`rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.12)] ${className}`}
        >
            <p className="font-display text-2xl font-bold tracking-tight text-zinc-900">
                94%
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-zinc-500">
                Self-Serve Resolution
            </p>

            <div
                className="mt-3 flex h-5 items-end gap-[3px]"
                aria-hidden="true"
            >
                {SPARKLINE_BARS.map((filled, idx) => (
                    <span
                        key={idx}
                        className={`w-[3px] rounded-full ${
                            filled ? 'h-full bg-[#A855F7]' : 'h-4 bg-zinc-200'
                        }`}
                    />
                ))}
            </div>

            <div className="mt-2.5 flex items-center gap-1 text-[11px] font-semibold text-[#2E6B49]">
                <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2.25"
                    stroke="currentColor"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75"
                    />
                </svg>
                <span>+18% faster answers</span>
            </div>
        </div>
    );
}

function WidgetLauncherCard({
    widgetPublished,
    onToggleStatus,
    className = '',
}) {
    return (
        <div
            className={`overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_22px_48px_-14px_rgba(15,23,42,0.16)] ${className}`}
        >
            <div className="flex items-center justify-between border-b border-zinc-100 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-violet-100 text-violet-700">
                        <svg
                            className="h-3.5 w-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                            />
                        </svg>
                    </span>
                    <span className="text-[11px] font-semibold text-zinc-800">
                        Widget Status
                    </span>
                </div>

                <span className="text-[10px] font-medium text-zinc-400">
                    {widgetPublished ? 'Live URL' : 'Draft mode'}
                </span>
            </div>

            <div className="px-4 pb-4 pt-3.5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-sm font-bold text-white ring-4 ring-zinc-100">
                    AS
                </div>

                <div className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
                    <svg
                        className="h-3 w-3 text-[#326D4C]"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        aria-hidden="true"
                    >
                        <path
                            fillRule="evenodd"
                            d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                            clipRule="evenodd"
                        />
                    </svg>
                    <span>DDBots Embed</span>
                </div>

                <p className="mt-1.5 font-display text-sm font-bold text-zinc-900">
                    Acme Support Bot
                </p>
                <p className="text-[11px] text-zinc-500">
                    10-Level Menu · #4F46E5
                </p>

                <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => onToggleStatus(false)}
                        aria-pressed={!widgetPublished}
                        className={`inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-zinc-950 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                            !widgetPublished
                                ? 'bg-studio-coral ring-2 ring-zinc-900/20'
                                : 'bg-orange-200/80 hover:bg-studio-coral'
                        }`}
                    >
                        <span>Draft</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onToggleStatus(true)}
                        aria-pressed={widgetPublished}
                        className={`inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#326D4C] ${
                            widgetPublished
                                ? 'bg-[#326D4C] ring-2 ring-emerald-900/20'
                                : 'bg-[#326D4C]/75 hover:bg-[#326D4C]'
                        }`}
                    >
                        <span>Publish</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

function StatusStackCard({ className = '' }) {
    return (
        <div className={`space-y-2.5 ${className}`}>
            <div className="rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.14)]">
                <div className="flex items-start gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white">
                        <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2.2"
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 9v3.75m0 3.75h.008v.008H12v-.008zM21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-bold text-zinc-900">
                                Empty Menu Guard
                            </p>
                            <span className="text-[10px] font-medium text-zinc-500">
                                Auto-safe
                            </span>
                        </div>
                        <p className="text-[11px] text-zinc-500">
                            0 active child options
                        </p>
                    </div>
                </div>
                <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-700">
                    <span>Fallback reply triggered automatically</span>
                </div>
            </div>

            <div className="rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.12)]">
                <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white">
                        AS
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-bold text-zinc-900">
                                Acme Support
                            </p>
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#326D4C]">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Published
                            </span>
                        </div>
                        <p className="truncate font-mono text-[11px] text-zinc-500">
                            /widget/8f3a-4c1e
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function NodeDistributionCard({ className = '' }) {
    return (
        <div
            className={`rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.12)] ${className}`}
        >
            <p className="text-xs font-bold text-zinc-900">
                FAQ Node Breakdown
            </p>

            <div
                className="mt-3 flex h-24 items-end justify-between gap-4 px-1"
                aria-hidden="true"
            >
                <div className="flex flex-col items-center gap-1.5">
                    <div className="flex items-end gap-1">
                        <div className="bg-hatch-lilac h-16 w-6 rounded-t-md" />
                        <div className="h-12 w-6 rounded-t-md bg-[#B474F7]" />
                    </div>
                    <span className="text-[10px] font-medium text-zinc-500">
                        Menus
                    </span>
                </div>

                <div className="flex flex-col items-center gap-1.5">
                    <div className="flex items-end gap-1">
                        <div className="bg-hatch-coral h-20 w-6 rounded-t-md" />
                        <div className="h-10 w-6 rounded-t-md bg-studio-coral" />
                    </div>
                    <span className="text-[10px] font-medium text-zinc-500">
                        Answers
                    </span>
                </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-3 border-t border-zinc-100 pt-2.5 text-[10px] font-medium text-zinc-600">
                <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#B474F7]" />
                    <span>Menu / Hybrid</span>
                </span>
                <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-studio-coral" />
                    <span>Direct Answer</span>
                </span>
            </div>
        </div>
    );
}

export default function LandingHeroShowcase() {
    const [selectedFlowId, setSelectedFlowId] = useState(DEMO_FLOWS[0].id);
    const [selectedOptionId, setSelectedOptionId] = useState(
        DEMO_FLOWS[0].options[0].id,
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [activePanelTab, setActivePanelTab] = useState('flows');
    const [widgetPublished, setWidgetPublished] = useState(true);

    const activeFlow =
        DEMO_FLOWS.find((flow) => flow.id === selectedFlowId) ?? DEMO_FLOWS[0];
    const selectedOption =
        activeFlow.options.find((opt) => opt.id === selectedOptionId) ?? null;

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const visibleFlows = normalizedQuery
        ? DEMO_FLOWS.filter(
              (flow) =>
                  flow.company.toLowerCase().includes(normalizedQuery) ||
                  flow.rootQuestion.toLowerCase().includes(normalizedQuery),
          )
        : DEMO_FLOWS;

    const handleSelectFlow = (flow) => {
        setSelectedFlowId(flow.id);
        setSelectedOptionId(null);
    };

    return (
        <div
            id="demo"
            className="relative mx-auto mt-12 max-w-6xl scroll-mt-24 px-2 sm:mt-14 sm:px-6 lg:px-8"
        >
            {/* Subtle warm-lilac ambient backdrop behind showcase */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 -top-6 bottom-6 rounded-[40px] bg-gradient-to-b from-violet-100/45 via-stone-100/60 to-transparent blur-2xl"
            />

            <div className="relative mx-auto max-w-4xl pb-4 lg:max-w-3xl lg:pb-12 xl:max-w-4xl">
                {/* Floating Desktop Cards */}
                <div className="hidden lg:block">
                    <DeflectionRateCard className="absolute -left-14 top-8 z-20 w-44 xl:-left-24" />

                    <WidgetLauncherCard
                        widgetPublished={widgetPublished}
                        onToggleStatus={setWidgetPublished}
                        className="absolute -bottom-6 -left-14 z-20 w-56 xl:-bottom-8 xl:-left-24 xl:w-60"
                    />

                    <StatusStackCard className="absolute -right-14 top-10 z-20 w-60 xl:-right-24 xl:w-64" />

                    <NodeDistributionCard className="absolute -bottom-4 -right-12 z-20 w-48 xl:-bottom-6 xl:-right-20 xl:w-52" />
                </div>

                {/* Main Product Mockup Window */}
                <div className="relative z-10 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_24px_64px_-16px_rgba(15,23,42,0.12)]">
                    <div className="grid min-h-[430px] grid-cols-1 md:grid-cols-12">
                        {/* Left Icon Rail */}
                        <div className="hidden border-r border-zinc-100 bg-white py-4 md:col-span-1 md:flex md:flex-col md:items-center md:justify-between">
                            <div className="flex flex-col items-center gap-3">
                                <span className="font-display text-sm font-extrabold tracking-tight text-zinc-900">
                                    DD.
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.75"
                                        stroke="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                                        />
                                    </svg>
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#326D4C] text-white shadow-sm">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.75"
                                        stroke="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
                                        />
                                    </svg>
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.75"
                                        stroke="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5"
                                        />
                                    </svg>
                                </span>
                            </div>
                        </div>

                        {/* Middle Workspace & Flow Selector */}
                        <div className="border-b border-zinc-100 bg-white md:col-span-4 md:border-b-0 md:border-r">
                            <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3.5">
                                <span className="font-display text-sm font-bold text-zinc-900">
                                    Studio Flows
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-600">
                                    <svg
                                        className="h-3 w-3 text-zinc-400"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="2"
                                        stroke="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z"
                                        />
                                    </svg>
                                    Active
                                </span>
                            </div>

                            <div className="p-3">
                                {/* Tabs */}
                                <div
                                    role="tablist"
                                    aria-label="Preview view switch"
                                    className="grid grid-cols-2 rounded-lg bg-zinc-100 p-1 text-xs"
                                >
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={activePanelTab === 'flows'}
                                        onClick={() => setActivePanelTab('flows')}
                                        className={`rounded-md py-1.5 font-semibold transition-colors ${
                                            activePanelTab === 'flows'
                                                ? 'bg-white text-zinc-900 shadow-sm'
                                                : 'text-zinc-500 hover:text-zinc-800'
                                        }`}
                                    >
                                        FAQ Tree
                                    </button>
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={
                                            activePanelTab === 'widget'
                                        }
                                        onClick={() =>
                                            setActivePanelTab('widget')
                                        }
                                        className={`rounded-md py-1.5 font-semibold transition-colors ${
                                            activePanelTab === 'widget'
                                                ? 'bg-white text-zinc-900 shadow-sm'
                                                : 'text-zinc-500 hover:text-zinc-800'
                                        }`}
                                    >
                                        Widget API
                                    </button>
                                </div>

                                {/* Search */}
                                <div className="relative mt-2.5">
                                    <label
                                        htmlFor="landing-flow-search"
                                        className="sr-only"
                                    >
                                        Search demo flows
                                    </label>
                                    <input
                                        id="landing-flow-search"
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Search workspaces..."
                                        className="w-full rounded-lg border-zinc-200 bg-zinc-50/70 py-1.5 pl-3 pr-2 text-xs text-zinc-800 placeholder-zinc-400 focus:border-violet-400 focus:bg-white focus:ring-violet-400"
                                    />
                                </div>

                                {/* Flow Items */}
                                <div className="mt-2.5 space-y-1">
                                    {visibleFlows.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-zinc-200 px-3 py-5 text-center">
                                            <p className="text-xs font-medium text-zinc-600">
                                                No matching flows
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSearchQuery('')
                                                }
                                                className="mt-1.5 text-[11px] font-semibold text-violet-700 hover:underline"
                                            >
                                                Clear filter
                                            </button>
                                        </div>
                                    ) : (
                                        visibleFlows.map((flow) => {
                                            const isSelected =
                                                flow.id === activeFlow.id;

                                            return (
                                                <button
                                                    key={flow.id}
                                                    type="button"
                                                    onClick={() =>
                                                        handleSelectFlow(flow)
                                                    }
                                                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                        isSelected
                                                            ? 'bg-zinc-100/90'
                                                            : 'hover:bg-zinc-50'
                                                    }`}
                                                >
                                                    <div className="flex min-w-0 items-center gap-2.5">
                                                        <span
                                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${flow.badgeBg}`}
                                                        >
                                                            {flow.initials}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="truncate text-xs font-semibold text-zinc-900">
                                                                {flow.company}
                                                            </p>
                                                            <p className="truncate text-[11px] text-zinc-500">
                                                                {
                                                                    flow.rootQuestion
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span className="shrink-0 text-[10px] font-medium text-zinc-400">
                                                        {flow.updated}
                                                    </span>
                                                </button>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Live Conversation Stage */}
                        <div className="flex flex-col justify-between bg-[#FCFCFD] md:col-span-7">
                            {/* Stage Header */}
                            <div className="flex items-center justify-between border-b border-zinc-100 bg-white px-5 py-3">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <span
                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${activeFlow.badgeBg}`}
                                    >
                                        {activeFlow.initials}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-bold text-zinc-900">
                                            {activeFlow.company} Bot
                                        </p>
                                        <p className="truncate font-mono text-[10px] text-zinc-500">
                                            public_id: {activeFlow.publicId}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5 text-zinc-400">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedOptionId(null)
                                        }
                                        title="Reset interactive flow"
                                        aria-label="Reset interactive flow"
                                        className="rounded-lg p-1.5 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                                    >
                                        <svg
                                            className="h-4 w-4"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="1.75"
                                            stroke="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                                            />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            {/* Chat Messages / API Tab */}
                            {activePanelTab === 'flows' ? (
                                <div className="flex-1 space-y-3.5 p-5">
                                    {/* Bot Greeting */}
                                    <div className="flex items-start gap-2.5">
                                        <span
                                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${activeFlow.badgeBg}`}
                                        >
                                            {activeFlow.initials}
                                        </span>
                                        <div>
                                            <div className="max-w-sm rounded-2xl rounded-tl-sm border border-zinc-200/80 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-zinc-700 shadow-sm">
                                                {activeFlow.welcome}
                                            </div>
                                            <span className="mt-1 block text-[10px] text-zinc-400">
                                                10:45 AM · Root Menu
                                            </span>
                                        </div>
                                    </div>

                                    {/* Visitor Selection */}
                                    <div className="flex justify-end">
                                        <div className="text-right">
                                            <div className="inline-block rounded-2xl rounded-tr-sm border border-zinc-200/80 bg-zinc-100/80 px-3.5 py-2 text-xs font-medium text-zinc-800">
                                                {activeFlow.rootQuestion}
                                            </div>
                                            <span className="mt-1 block text-[10px] text-zinc-400">
                                                10:45 AM · Selected option
                                            </span>
                                        </div>
                                    </div>

                                    {/* Bot Hybrid Response + Interactive Child Chips */}
                                    <div className="flex items-start gap-2.5">
                                        <span
                                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${activeFlow.badgeBg}`}
                                        >
                                            {activeFlow.initials}
                                        </span>
                                        <div className="space-y-2">
                                            <div className="max-w-sm rounded-2xl rounded-tl-sm border border-zinc-200/80 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-zinc-700 shadow-sm">
                                                {activeFlow.hybridReply}
                                            </div>

                                            <div className="flex flex-wrap gap-1.5">
                                                {activeFlow.options.map(
                                                    (opt) => {
                                                        const activeChip =
                                                            selectedOption?.id ===
                                                            opt.id;

                                                        return (
                                                            <button
                                                                key={opt.id}
                                                                type="button"
                                                                onClick={() =>
                                                                    setSelectedOptionId(
                                                                        opt.id,
                                                                    )
                                                                }
                                                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                                    activeChip
                                                                        ? 'border-violet-600 bg-violet-600 text-white'
                                                                        : 'border-violet-200 bg-violet-50/70 text-violet-800 hover:bg-violet-100'
                                                                }`}
                                                            >
                                                                {opt.label}
                                                            </button>
                                                        );
                                                    },
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {selectedOption && (
                                        <div className="flex items-start gap-2.5">
                                            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#326D4C] text-white">
                                                <svg
                                                    className="h-3.5 w-3.5"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth="2.5"
                                                    stroke="currentColor"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M4.5 12.75l6 6 9-13.5"
                                                    />
                                                </svg>
                                            </span>
                                            <div className="max-w-sm rounded-2xl rounded-tl-sm border border-emerald-200/90 bg-emerald-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-800">
                                                {selectedOption.reply}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex-1 space-y-3 p-5">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-semibold text-zinc-800">
                                            Stateless Public Widget Response
                                        </span>
                                        <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#326D4C]">
                                            Cache-Control: no-store
                                        </span>
                                    </div>
                                    <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900 p-4 font-mono text-[11px] leading-relaxed text-violet-100">
                                        <code>{`POST /api/chatbot/${activeFlow.publicId}/select\n{\n  "faq_id": "node-uuid"\n}\n\n→ 200 OK\n{\n  "type": "hybrid",\n  "answer": "${activeFlow.hybridReply.slice(0, 44)}...",\n  "options": [\n    { "question": "${activeFlow.options[0].label}" },\n    { "question": "${activeFlow.options[1].label}" }\n  ]\n}`}</code>
                                    </pre>
                                </div>
                            )}

                            {/* Bottom Runtime Status Pill */}
                            <div className="border-t border-zinc-100 bg-white px-5 py-3">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#326D4C] text-white">
                                            <svg
                                                className="h-3.5 w-3.5"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="2.25"
                                                stroke="currentColor"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"
                                                />
                                            </svg>
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold text-zinc-900">
                                                {widgetPublished
                                                    ? 'Widget Published & Ready'
                                                    : 'Draft Preview Active'}
                                            </p>
                                            <p className="text-[11px] text-zinc-500">
                                                Click any option chip above to
                                                test live branching
                                            </p>
                                        </div>
                                    </div>

                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] font-medium text-zinc-700">
                                        <span
                                            className={`h-2 w-2 rounded-full ${
                                                widgetPublished
                                                    ? 'bg-emerald-500'
                                                    : 'bg-amber-500'
                                            }`}
                                        />
                                        120 req/min rate limit
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Responsive Card Strip for Mobile & Tablet (< lg) */}
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:hidden">
                    <DeflectionRateCard />
                    <WidgetLauncherCard
                        widgetPublished={widgetPublished}
                        onToggleStatus={setWidgetPublished}
                    />
                    <StatusStackCard />
                    <NodeDistributionCard />
                </div>
            </div>
        </div>
    );
}
