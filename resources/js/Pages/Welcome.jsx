import LandingHeroShowcase from '@/Components/LandingHeroShowcase';
import LandingNavbar from '@/Components/LandingNavbar';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

const METRICS = [
    {
        value: '10 Levels',
        label: 'Max FAQ Tree Depth',
        accent: 'text-violet-700',
    },
    {
        value: '3 Node Types',
        label: 'Menu, Answer & Hybrid',
        accent: 'text-[#326D4C]',
    },
    {
        value: '2 Embed Modes',
        label: 'Floating Script or Iframe',
        accent: 'text-zinc-900',
    },
    {
        value: '120 req/min',
        label: 'Rate-Limited Public API',
        accent: 'text-orange-700',
    },
];

const WORKFLOW_STEPS = [
    {
        step: '01',
        title: 'Create your company workspace',
        description:
            'Organize chatbots under multi-tenant workspaces with Owner, Admin, and Member access controls enforced on every route.',
        badgeClass: 'bg-violet-100 text-violet-800 ring-violet-300/60',
    },
    {
        step: '02',
        title: 'Build nested FAQ decision trees',
        description:
            'Combine Menu folders, direct Answers, and Hybrid nodes up to 10 levels deep—with sort ordering and draft visibility toggles.',
        badgeClass: 'bg-emerald-100 text-[#28593E] ring-emerald-300/60',
    },
    {
        step: '03',
        title: 'Preview live & embed anywhere',
        description:
            'Test Desktop, Mobile, and Floating modes against the real runtime inspector, publish safely, and drop in one HTML snippet.',
        badgeClass: 'bg-orange-100 text-orange-900 ring-orange-300/60',
    },
];

const FEATURES = [
    {
        title: 'Role-Based Multi-Tenancy',
        description:
            'Switch between active companies cleanly. Owners and Admins manage bots and FAQs while Members retain read-only preview access.',
        iconBg: 'bg-violet-50 text-violet-700 ring-violet-200/80',
        iconPath:
            'M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21',
    },
    {
        title: 'Brand Color & Messaging',
        description:
            'Configure each assistant’s display name, hex brand color, welcome greeting, and fallback reply with instant live widget previews.',
        iconBg: 'bg-emerald-50 text-[#326D4C] ring-emerald-200/80',
        iconPath:
            'M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z',
    },
    {
        title: 'Active Branch Validation',
        description:
            'Hiding an inactive parent node automatically blocks its child branch from both authenticated previews and public widget responses.',
        iconBg: 'bg-orange-50 text-orange-700 ring-orange-200/80',
        iconPath:
            'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
    },
    {
        title: 'Interactive Stage & Inspector',
        description:
            'Test every conversation branch in Website Stage, Mobile Frame, or Floating mode while inspecting live JSON payloads.',
        iconBg: 'bg-indigo-50 text-indigo-700 ring-indigo-200/80',
        iconPath:
            'M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z',
    },
    {
        title: 'Publish & Draft Safety',
        description:
            'New bots start in draft mode and cannot publish without at least one active root FAQ—keeping incomplete flows off your live site.',
        iconBg: 'bg-amber-50 text-amber-800 ring-amber-200/80',
        iconPath:
            'M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z',
    },
    {
        title: 'Stateless Public Runtime',
        description:
            'The standalone widget bundle serves zero-cookie public sessions with Cache-Control: no-store and per-bot rate limiting.',
        iconBg: 'bg-zinc-100 text-zinc-800 ring-zinc-300/80',
        iconPath:
            'M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5',
    },
];

const EMBED_HIGHLIGHTS = [
    'Dedicated public UUID endpoint isolated from internal IDs',
    'Unpublish anytime to immediately disable external embeds',
    'No-store cache headers keep FAQ updates live instantly',
];

function ChevronRightIcon({ className = 'h-4 w-4' }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2.25"
            stroke="currentColor"
            aria-hidden="true"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.25 4.5l7.5 7.5-7.5 7.5"
            />
        </svg>
    );
}

const FLOATING_SNIPPET = `<script>
(function () {
  var open = false;
  var box = document.createElement('div');
  box.style.cssText = 'position:fixed;bottom:88px;right:24px;z-index:9999;display:none;width:380px;height:540px;border-radius:16px;overflow:hidden;box-shadow:0 16px 40px rgba(15,23,42,0.22);';
  box.innerHTML = '<iframe src="https://studio.example.com/widget/8f3a-4c1e" title="Acme Support Bot" style="border:0;width:100%;height:100%;" loading="lazy"></iframe>';
  var btn = document.createElement('button');
  btn.textContent = 'Chat';
  btn.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;width:56px;height:56px;border-radius:9999px;border:0;background:#4F46E5;color:#fff;cursor:pointer;';
  btn.onclick = function () { open = !open; box.style.display = open ? 'block' : 'none'; };
  document.body.appendChild(box);
  document.body.appendChild(btn);
})();
</script>`;

const IFRAME_SNIPPET = `<iframe
  src="https://studio.example.com/widget/8f3a-4c1e"
  title="Acme Support Bot"
  style="border: 0; width: 380px; height: 560px; max-width: 100%; border-radius: 16px;"
  loading="lazy"
></iframe>`;

export default function Welcome({ auth, canLogin, canRegister }) {
    const [embedTab, setEmbedTab] = useState('floating');
    const [copiedSnippet, setCopiedSnippet] = useState(false);

    const user = auth?.user ?? null;
    const activeSnippet =
        embedTab === 'floating' ? FLOATING_SNIPPET : IFRAME_SNIPPET;

    const handleCopySnippet = async () => {
        if (!navigator.clipboard?.writeText) {
            return;
        }

        try {
            await navigator.clipboard.writeText(activeSnippet);
            setCopiedSnippet(true);
            setTimeout(() => setCopiedSnippet(false), 2000);
        } catch {
            setCopiedSnippet(false);
        }
    };

    return (
        <>
            <Head title="DDBots Studio — Guided FAQ Chatbot Builder" />

            <div className="min-h-screen bg-studio-canvas text-zinc-900 antialiased selection:bg-studio-lilac/40 selection:text-zinc-950">
                <LandingNavbar
                    auth={auth}
                    canLogin={canLogin}
                    canRegister={canRegister}
                />

                <main>
                    {/* Hero Section */}
                    <section className="relative overflow-hidden pb-16 pt-14 sm:pb-24 sm:pt-20">
                        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-zinc-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 shadow-sm">
                                <span className="h-2 w-2 rounded-full bg-[#326D4C]" />
                                <span>
                                    Multi-Tenant FAQ Chatbot Studio &amp; Embed
                                    Widget
                                </span>
                            </div>

                            <h1 className="font-display text-4xl font-extrabold tracking-[-0.025em] text-zinc-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                                Amplify Your Customer
                                <br className="hidden sm:inline" /> Self-Service
                                Experience
                            </h1>

                            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
                                DDBots Studio lets your team build guided FAQ
                                flows, preview every branch live, and embed a
                                branded chat widget in minutes.
                            </p>

                            {/* Hero Dual CTAs */}
                            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                                {user ? (
                                    <Link
                                        href={route('companies.index')}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-studio-lilac px-6 py-3 text-sm font-semibold text-zinc-950 shadow-sm transition-colors duration-150 hover:bg-studio-lilac-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                                    >
                                        <span>Open Workspaces</span>
                                        <ChevronRightIcon />
                                    </Link>
                                ) : (
                                    canRegister && (
                                        <Link
                                            href={route('register')}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-studio-lilac px-6 py-3 text-sm font-semibold text-zinc-950 shadow-sm transition-colors duration-150 hover:bg-studio-lilac-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                                        >
                                            <span>Create Free Bot</span>
                                            <ChevronRightIcon />
                                        </Link>
                                    )
                                )}

                                <a
                                    href="#demo"
                                    className="inline-flex items-center justify-center rounded-xl border border-zinc-900/85 bg-white px-6 py-3 text-sm font-semibold text-zinc-900 shadow-sm transition-colors duration-150 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                                >
                                    Try Live Flow Demo
                                </a>
                            </div>
                        </div>

                        {/* Interactive Product Showcase & Floating Metric Cards */}
                        <LandingHeroShowcase />
                    </section>

                    {/* Capabilities Metric Strip */}
                    <section className="border-y border-zinc-200/70 bg-white">
                        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
                            {METRICS.map((item) => (
                                <div key={item.label} className="text-center">
                                    <p
                                        className={`font-display text-2xl font-extrabold tracking-tight sm:text-3xl ${item.accent}`}
                                    >
                                        {item.value}
                                    </p>
                                    <p className="mt-1 text-xs font-medium text-zinc-600 sm:text-sm">
                                        {item.label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* 3-Step Workflow Section */}
                    <section
                        id="workflow"
                        className="scroll-mt-20 py-20 sm:py-24"
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="mx-auto max-w-2xl text-center">
                                <span className="inline-flex items-center rounded-full bg-violet-100/80 px-3 py-1 text-xs font-semibold text-violet-900">
                                    Simple Workflow
                                </span>
                                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                                    From workspace setup to live website embed
                                </h2>
                                <p className="mt-3 text-base text-zinc-600">
                                    Structure predictable support answers
                                    without complex bot scripting or third-party
                                    bloat.
                                </p>
                            </div>

                            <div className="mt-12 grid gap-6 md:grid-cols-3">
                                {WORKFLOW_STEPS.map((item) => (
                                    <article
                                        key={item.step}
                                        className="flex flex-col justify-between rounded-2xl border border-zinc-200/85 bg-white p-7 shadow-sm transition-shadow duration-200 hover:shadow-md"
                                    >
                                        <div>
                                            <span
                                                className={`inline-flex items-center rounded-lg px-2.5 py-1 font-mono text-xs font-bold ring-1 ring-inset ${item.badgeClass}`}
                                            >
                                                STEP {item.step}
                                            </span>

                                            <h3 className="mt-5 font-display text-lg font-bold text-zinc-900">
                                                {item.title}
                                            </h3>
                                            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                                                {item.description}
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Core Features Grid */}
                    <section
                        id="features"
                        className="scroll-mt-20 border-t border-zinc-200/70 bg-white py-20 sm:py-24"
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="mx-auto max-w-2xl text-center">
                                <span className="inline-flex items-center rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-semibold text-[#28593E]">
                                    Platform Capabilities
                                </span>
                                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                                    Built for clean team control and reliable
                                    runtime flows
                                </h2>
                                <p className="mt-3 text-base text-zinc-600">
                                    Every workspace, FAQ branch, and embed URL
                                    follows strict validation and role
                                    boundaries.
                                </p>
                            </div>

                            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {FEATURES.map((feature) => (
                                    <article
                                        key={feature.title}
                                        className="rounded-2xl border border-zinc-200/85 bg-studio-canvas/55 p-6 transition-colors duration-150 hover:border-zinc-300 hover:bg-white"
                                    >
                                        <div
                                            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset ${feature.iconBg}`}
                                        >
                                            <svg
                                                className="h-5 w-5"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="1.75"
                                                stroke="currentColor"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d={feature.iconPath}
                                                />
                                            </svg>
                                        </div>

                                        <h3 className="mt-4 font-display text-base font-bold text-zinc-900">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                                            {feature.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Website Embed Showcase */}
                    <section id="embed" className="scroll-mt-20 py-20 sm:py-24">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="grid items-center gap-10 rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12">
                                <div className="lg:col-span-5">
                                    <span className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-900">
                                        Website Integration
                                    </span>

                                    <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                                        Embed on any site with one copy-paste
                                        snippet
                                    </h2>

                                    <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
                                        Choose a floating bottom-right corner
                                        launcher or an inline{' '}
                                        <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-800">
                                            &lt;iframe&gt;
                                        </code>{' '}
                                        frame. Your published chatbot renders in
                                        a standalone bundle with zero cookie
                                        conflicts.
                                    </p>

                                    <ul className="mt-6 space-y-3 text-sm text-zinc-700">
                                        {EMBED_HIGHLIGHTS.map((highlight) => (
                                            <li
                                                key={highlight}
                                                className="flex items-center gap-2.5"
                                            >
                                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#326D4C]">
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
                                                            d="M4.5 12.75l6 6 9-13.5"
                                                        />
                                                    </svg>
                                                </span>
                                                <span>{highlight}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="lg:col-span-7">
                                    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-xl">
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/90 px-4 py-3">
                                            <div
                                                role="tablist"
                                                aria-label="Example embed method"
                                                className="inline-flex rounded-lg bg-zinc-800 p-1 text-xs"
                                            >
                                                <button
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={
                                                        embedTab === 'floating'
                                                    }
                                                    onClick={() =>
                                                        setEmbedTab('floating')
                                                    }
                                                    className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                                                        embedTab === 'floating'
                                                            ? 'bg-studio-lilac text-zinc-950'
                                                            : 'text-zinc-300 hover:text-white'
                                                    }`}
                                                >
                                                    Floating Launcher
                                                </button>
                                                <button
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={
                                                        embedTab === 'iframe'
                                                    }
                                                    onClick={() =>
                                                        setEmbedTab('iframe')
                                                    }
                                                    className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                                                        embedTab === 'iframe'
                                                            ? 'bg-studio-lilac text-zinc-950'
                                                            : 'text-zinc-300 hover:text-white'
                                                    }`}
                                                >
                                                    Inline Iframe
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={handleCopySnippet}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 transition-colors hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                                            >
                                                <span>
                                                    {copiedSnippet
                                                        ? 'Copied!'
                                                        : 'Copy Example'}
                                                </span>
                                            </button>
                                        </div>

                                        <pre className="max-h-72 overflow-auto p-5 font-mono text-xs leading-relaxed text-violet-100">
                                            <code>{activeSnippet}</code>
                                        </pre>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Bottom Conversion CTA */}
                    <section className="pb-20 pt-4 sm:pb-24">
                        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                            <div className="relative overflow-hidden rounded-3xl border border-zinc-200/90 bg-white px-6 py-12 text-center shadow-sm sm:px-12 sm:py-14">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-violet-200/40 blur-3xl"
                                />
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-emerald-200/40 blur-3xl"
                                />

                                <div className="relative">
                                    <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
                                        Ready to launch your studio bot?
                                    </h2>
                                    <p className="mx-auto mt-3 max-w-lg text-sm text-zinc-600 sm:text-base">
                                        Create your first company workspace,
                                        design an active FAQ flow, and publish
                                        to your site today.
                                    </p>

                                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                                        {user ? (
                                            <Link
                                                href={route('companies.index')}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-studio-lilac px-6 py-3 text-sm font-semibold text-zinc-950 shadow-sm transition-colors hover:bg-studio-lilac-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                                            >
                                                <span>Go to Companies</span>
                                                <ChevronRightIcon />
                                            </Link>
                                        ) : (
                                            <>
                                                {canRegister && (
                                                    <Link
                                                        href={route('register')}
                                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-studio-lilac px-6 py-3 text-sm font-semibold text-zinc-950 shadow-sm transition-colors hover:bg-studio-lilac-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                                                    >
                                                        <span>
                                                            Start Building
                                                        </span>
                                                        <ChevronRightIcon />
                                                    </Link>
                                                )}
                                                {canLogin && (
                                                    <Link
                                                        href={route('login')}
                                                        className="inline-flex items-center justify-center rounded-xl border border-zinc-900/85 bg-white px-6 py-3 text-sm font-semibold text-zinc-900 shadow-sm transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                                                    >
                                                        Sign In
                                                    </Link>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                {/* Minimal Footer */}
                <footer className="border-t border-zinc-200/80 bg-white">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
                        <p className="font-medium text-zinc-700">
                            DDBots Studio — Guided FAQ Chatbot &amp; Widget
                            Platform
                        </p>
                        <div className="flex flex-wrap items-center gap-5">
                            <a
                                href="#features"
                                className="transition-colors hover:text-zinc-900"
                            >
                                Features
                            </a>
                            <a
                                href="#workflow"
                                className="transition-colors hover:text-zinc-900"
                            >
                                Workflow
                            </a>
                            <a
                                href="#demo"
                                className="transition-colors hover:text-zinc-900"
                            >
                                Live Demo
                            </a>
                            <a
                                href="#embed"
                                className="transition-colors hover:text-zinc-900"
                            >
                                Embed
                            </a>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
