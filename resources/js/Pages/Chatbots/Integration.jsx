import ChatbotPublishActions from '@/Components/ChatbotPublishActions';
import ChatbotWidget from '@/Components/ChatbotWidget';
import FlashBanner from '@/Components/FlashBanner';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { getSafeHexColor } from '@/lib/chatbot';
import { formatLabel } from '@/lib/company';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

function escapeHtmlAttribute(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function CopyIcon({ className = 'h-3.5 w-3.5' }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.75"
            stroke="currentColor"
            aria-hidden="true"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75"
            />
        </svg>
    );
}

function CheckIcon({ className = 'h-3.5 w-3.5' }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
            aria-hidden="true"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
            />
        </svg>
    );
}

export default function Integration({ company, chatbot, embedUrl }) {
    const { flash } = usePage().props;
    const [copiedKey, setCopiedKey] = useState(null);
    const [activeTab, setActiveTab] = useState('floating');
    const [previewDevice, setPreviewDevice] = useState('desktop');
    const [previewKey, setPreviewKey] = useState(0);
    const [showDomainsNote, setShowDomainsNote] = useState(false);

    const accentColor = getSafeHexColor(chatbot.primary_color);
    const isPublished = chatbot.status === 'published';

    const safeTitle = escapeHtmlAttribute(chatbot.name);
    const safeUrl = escapeHtmlAttribute(embedUrl);

    const floatingSnippet = `<script>\n(function () {\n    var open = false;\n    var box = document.createElement('div');\n    box.style.cssText = 'position:fixed;bottom:88px;right:24px;z-index:9999;display:none;width:380px;max-width:calc(100vw - 32px);height:540px;max-height:calc(100vh - 120px);border-radius:16px;overflow:hidden;box-shadow:0 16px 40px rgba(15,23,42,0.22);border:1px solid rgba(15,23,42,0.08);background:#fff;';\n    box.innerHTML = '<iframe src="${safeUrl}" title="${safeTitle}" style="border:0;width:100%;height:100%;" loading="lazy"></iframe>';\n    var btn = document.createElement('button');\n    btn.type = 'button';\n    btn.setAttribute('aria-label', 'Toggle ${safeTitle}');\n    btn.textContent = 'Chat';\n    btn.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;width:56px;height:56px;border-radius:9999px;border:0;background:${accentColor};color:#fff;font:600 14px/1 sans-serif;cursor:pointer;box-shadow:0 10px 24px rgba(15,23,42,0.2);';\n    btn.onclick = function () { open = !open; box.style.display = open ? 'block' : 'none'; };\n    document.body.appendChild(box);\n    document.body.appendChild(btn);\n})();\n</script>`;

    const iframeSnippet = `<iframe\n    src="${safeUrl}"\n    title="${safeTitle}"\n    style="border: 0; width: 380px; height: 560px; max-width: 100%; border-radius: 16px; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);"\n    loading="lazy"\n></iframe>`;

    const currentSnippet =
        activeTab === 'floating' ? floatingSnippet : iframeSnippet;

    const handleCopy = async (key, text) => {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const textarea = document.createElement('textarea');
                textarea.value = text;
                textarea.setAttribute('readonly', '');
                textarea.style.position = 'absolute';
                textarea.style.left = '-9999px';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }

            setCopiedKey(key);
            setTimeout(() => setCopiedKey(null), 2000);
        } catch {
            setCopiedKey(null);
        }
    };

    const previewMenuUrl = route('companies.chatbot.preview.menu', company.id);
    const previewSelectUrl = route(
        'companies.chatbot.preview.select',
        company.id,
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <nav
                            aria-label="Breadcrumb"
                            className="flex flex-wrap items-center gap-2 text-xs font-medium text-gray-500"
                        >
                            <Link
                                href={route('companies.index')}
                                className="transition hover:text-gray-800"
                            >
                                Companies
                            </Link>
                            <span aria-hidden="true">/</span>
                            <Link
                                href={route('companies.show', company.id)}
                                className="truncate transition hover:text-gray-800"
                            >
                                {company.name}
                            </Link>
                            <span aria-hidden="true">/</span>
                            <Link
                                href={route(
                                    'companies.chatbots.index',
                                    company.id,
                                )}
                                className="truncate transition hover:text-gray-800"
                            >
                                {chatbot.name}
                            </Link>
                            <span aria-hidden="true">/</span>
                            <span className="text-gray-800">Integration</span>
                        </nav>

                        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-gray-900">
                            Website Integration
                        </h1>
                        <p className="mt-0.5 text-sm text-gray-500">
                            Connect your chatbot to your website in minutes.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href={route('companies.chatbots.index', company.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Chatbot Overview
                        </Link>

                        <Link
                            href={route(
                                'companies.chatbot.preview.index',
                                company.id,
                            )}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Full Preview
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Website Integration — ${chatbot.name}`} />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <FlashBanner message={flash?.success ?? null} />

                    {/* Top Full-Width Status Banner */}
                    <section
                        className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${
                            isPublished
                                ? 'border-emerald-200/80'
                                : 'border-amber-200/80'
                        }`}
                    >
                        <div
                            className={`flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 ${
                                isPublished
                                    ? 'bg-gradient-to-r from-emerald-50/70 via-white to-white'
                                    : 'bg-gradient-to-r from-amber-50/70 via-white to-white'
                            }`}
                        >
                            <div className="flex items-start gap-4">
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${
                                        isPublished
                                            ? 'bg-emerald-100/80 text-emerald-700 ring-emerald-600/20'
                                            : 'bg-amber-100/80 text-amber-700 ring-amber-600/20'
                                    }`}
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
                                            d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"
                                        />
                                    </svg>
                                </div>

                                <div>
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h2 className="text-base font-semibold text-gray-900">
                                            {isPublished
                                                ? 'Your chatbot is live'
                                                : 'Your chatbot is not published yet'}
                                        </h2>
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                                                isPublished
                                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                                    : 'bg-amber-50 text-amber-800 ring-amber-600/20'
                                            }`}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${
                                                    isPublished
                                                        ? 'bg-emerald-500'
                                                        : 'bg-amber-500'
                                                }`}
                                            />
                                            {formatLabel(
                                                chatbot.status,
                                                'Draft',
                                            )}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-sm text-gray-600">
                                        {isPublished
                                            ? 'Ready for website integration'
                                            : 'Publish your chatbot so external embeds and the public widget URL go live.'}
                                    </p>
                                </div>
                            </div>

                            <ChatbotPublishActions
                                company={company}
                                chatbot={chatbot}
                                canManage={true}
                            />
                        </div>
                    </section>

                    {/* Two-Column Main Workspace */}
                    <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
                        {/* Left Column: Public URL + Installation & Quick Setup */}
                        <div className="flex flex-col gap-6 lg:col-span-6">
                            {/* Public Widget URL Card */}
                            <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-600/15">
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
                                                d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
                                            />
                                        </svg>
                                    </span>
                                    <h2 className="text-base font-semibold text-gray-900">
                                        Public Widget URL
                                    </h2>
                                </div>

                                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                                    <p
                                        className="truncate font-mono text-xs font-medium text-slate-700"
                                        title={embedUrl}
                                    >
                                        {embedUrl}
                                    </p>
                                </div>

                                <div className="mt-3.5 flex flex-wrap items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleCopy('url', embedUrl)
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                    >
                                        {copiedKey === 'url' ? (
                                            <>
                                                <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                                                <span className="text-emerald-700">
                                                    Copied!
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <CopyIcon />
                                                <span>Copy URL</span>
                                            </>
                                        )}
                                    </button>

                                    {isPublished ? (
                                        <a
                                            href={embedUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
                                        >
                                            <span>Open widget</span>
                                            <span aria-hidden="true">↗</span>
                                        </a>
                                    ) : (
                                        <span className="text-xs text-gray-400">
                                            Publish chatbot to activate link
                                        </span>
                                    )}
                                </div>
                            </section>

                            {/* Installation & Quick Setup Card */}
                            <section className="flex flex-1 flex-col rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-600/15">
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
                                    <h2 className="text-base font-semibold text-gray-900">
                                        Installation
                                    </h2>
                                </div>

                                {/* Floating | Iframe Toggle */}
                                <div className="mt-4">
                                    <div
                                        role="tablist"
                                        aria-label="Embed method"
                                        className="inline-flex rounded-xl border border-gray-200 bg-gray-100/80 p-1 text-xs"
                                    >
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={
                                                activeTab === 'floating'
                                            }
                                            onClick={() =>
                                                setActiveTab('floating')
                                            }
                                            className={`rounded-lg px-3.5 py-1.5 transition ${
                                                activeTab === 'floating'
                                                    ? 'bg-white font-semibold text-indigo-700 shadow-sm'
                                                    : 'font-medium text-gray-600 hover:text-gray-900'
                                            }`}
                                        >
                                            Floating
                                        </button>
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={
                                                activeTab === 'iframe'
                                            }
                                            onClick={() =>
                                                setActiveTab('iframe')
                                            }
                                            className={`rounded-lg px-3.5 py-1.5 transition ${
                                                activeTab === 'iframe'
                                                    ? 'bg-white font-semibold text-indigo-700 shadow-sm'
                                                    : 'font-medium text-gray-600 hover:text-gray-900'
                                            }`}
                                        >
                                            Iframe
                                        </button>
                                    </div>
                                </div>

                                {/* High-Contrast Dark Code Editor Block */}
                                <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow-inner">
                                    <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-4 py-2.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold tracking-wide text-slate-200">
                                                HTML
                                            </span>
                                            <span className="text-[11px] text-slate-400">
                                                {activeTab === 'floating'
                                                    ? '· Corner launcher script'
                                                    : '· Inline embed frame'}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleCopy(
                                                    activeTab,
                                                    currentSnippet,
                                                )
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-100 transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                        >
                                            {copiedKey === activeTab ? (
                                                <>
                                                    <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                                                    <span className="text-emerald-300">
                                                        Copied!
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <CopyIcon />
                                                    <span>Copy</span>
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    <pre className="max-h-52 overflow-auto p-4 font-mono text-xs leading-relaxed text-indigo-100">
                                        <code>{currentSnippet}</code>
                                    </pre>
                                </div>

                                {/* Quick Setup Steps */}
                                <div className="mt-5 border-t border-gray-100 pt-5">
                                    <h3 className="text-sm font-semibold text-gray-900">
                                        Quick setup
                                    </h3>

                                    <ol className="mt-3 space-y-2.5">
                                        <li className="flex items-center gap-3 text-sm text-gray-600">
                                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                                                1
                                            </span>
                                            <span>Copy installation code</span>
                                        </li>
                                        <li className="flex items-center gap-3 text-sm text-gray-600">
                                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                                                2
                                            </span>
                                            <span>Paste into your website</span>
                                        </li>
                                        <li className="flex items-center gap-3 text-sm text-gray-600">
                                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                                                3
                                            </span>
                                            <span>
                                                Reload and test chatbot
                                            </span>
                                        </li>
                                    </ol>
                                </div>
                            </section>
                        </div>

                        {/* Right Column: Interactive Live Preview */}
                        <div className="flex flex-col lg:col-span-6">
                            <section className="flex flex-1 flex-col rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <h2 className="text-base font-semibold text-gray-900">
                                            Live Preview
                                        </h2>
                                        <span
                                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                                isPublished
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'bg-amber-50 text-amber-700'
                                            }`}
                                        >
                                            {isPublished
                                                ? 'Public embed'
                                                : 'Draft preview'}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setPreviewKey((prev) => prev + 1)
                                        }
                                        title="Reload preview"
                                        aria-label="Reload preview"
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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

                                {/* Desktop | Mobile Viewport Toggle */}
                                <div className="mt-3">
                                    <div
                                        role="tablist"
                                        aria-label="Preview viewport"
                                        className="inline-flex rounded-xl border border-gray-200 bg-gray-100/80 p-1 text-xs"
                                    >
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={
                                                previewDevice === 'desktop'
                                            }
                                            onClick={() =>
                                                setPreviewDevice('desktop')
                                            }
                                            className={`rounded-lg px-3.5 py-1.5 transition ${
                                                previewDevice === 'desktop'
                                                    ? 'bg-white font-semibold text-indigo-700 shadow-sm'
                                                    : 'font-medium text-gray-600 hover:text-gray-900'
                                            }`}
                                        >
                                            Desktop
                                        </button>
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={
                                                previewDevice === 'mobile'
                                            }
                                            onClick={() =>
                                                setPreviewDevice('mobile')
                                            }
                                            className={`rounded-lg px-3.5 py-1.5 transition ${
                                                previewDevice === 'mobile'
                                                    ? 'bg-white font-semibold text-indigo-700 shadow-sm'
                                                    : 'font-medium text-gray-600 hover:text-gray-900'
                                            }`}
                                        >
                                            Mobile
                                        </button>
                                    </div>
                                </div>

                                {/* Interactive Preview Frame */}
                                <div className="mt-4 flex flex-1 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-100/75 p-4">
                                    <div
                                        className={`w-full transition-all duration-200 ${
                                            previewDevice === 'mobile'
                                                ? 'max-w-[340px]'
                                                : 'max-w-full'
                                        }`}
                                    >
                                        {isPublished ? (
                                            <div className="overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-lg">
                                                <iframe
                                                    key={previewKey}
                                                    src={embedUrl}
                                                    title={`${chatbot.name} public embed`}
                                                    className="h-[520px] w-full border-0 bg-white"
                                                />
                                            </div>
                                        ) : (
                                            <ChatbotWidget
                                                key={previewKey}
                                                chatbot={chatbot}
                                                menuUrl={previewMenuUrl}
                                                selectUrl={previewSelectUrl}
                                                mode="embedded"
                                            />
                                        )}
                                    </div>
                                </div>

                                {/* Footer Availability Status */}
                                <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium">
                                    {isPublished ? (
                                        <>
                                            <svg
                                                className="h-4 w-4 text-emerald-600"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="1.75"
                                                stroke="currentColor"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                                                />
                                            </svg>
                                            <span className="text-emerald-700">
                                                Public widget available
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <span className="h-2 w-2 rounded-full bg-amber-500" />
                                            <span className="text-amber-700">
                                                Draft preview active — publish
                                                to enable public widget
                                            </span>
                                        </>
                                    )}
                                </div>
                            </section>
                        </div>
                    </div>

                    {/* Bottom Full-Width Allowed Websites Card */}
                    <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex items-start gap-3.5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-600/15">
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
                                            d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                                        />
                                    </svg>
                                </div>

                                <div>
                                    <h2 className="text-base font-semibold text-gray-900">
                                        Allowed Websites
                                    </h2>
                                    <div className="mt-1 flex flex-wrap items-center gap-2">
                                        <p className="text-sm text-gray-500">
                                            Manage which websites can embed your
                                            chatbot.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowDomainsNote(
                                                    (prev) => !prev,
                                                )
                                            }
                                            aria-expanded={showDomainsNote}
                                            aria-label="Toggle allowed websites roadmap details"
                                            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            <svg
                                                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                                                    showDomainsNote
                                                        ? 'rotate-180'
                                                        : ''
                                                }`}
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="2"
                                                stroke="currentColor"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3"
                                                />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <span className="inline-flex shrink-0 items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                                Coming soon
                            </span>
                        </div>

                        {showDomainsNote && (
                            <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-xs leading-relaxed text-indigo-900">
                                Domain allowlist rules will let you restrict
                                embedding to verified hostnames (for example{' '}
                                <span className="font-mono font-medium">
                                    example.com
                                </span>{' '}
                                or{' '}
                                <span className="font-mono font-medium">
                                    *.example.com
                                </span>
                                ). While this module is launching soon, any
                                website can load your published widget URL.
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
