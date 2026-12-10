import ChatbotPreviewCard from '@/Components/ChatbotPreviewCard';
import ChatbotPublishActions from '@/Components/ChatbotPublishActions';
import FlashBanner from '@/Components/FlashBanner';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { CHATBOT_STATUS_CLASSES, getSafeHexColor } from '@/lib/chatbot';
import {
    formatCreatedDate,
    formatLabel,
    getCompanyInitials,
} from '@/lib/company';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ company, chatbot = null, canManage = false }) {
    const { flash } = usePage().props;
    const [copiedPublicId, setCopiedPublicId] = useState(false);

    const accentColor = getSafeHexColor(chatbot?.primary_color);
    const statusClass =
        CHATBOT_STATUS_CLASSES[chatbot?.status] ??
        CHATBOT_STATUS_CLASSES.inactive;
    const createdLabel = formatCreatedDate(chatbot?.created_at);

    const handleCopyPublicId = async () => {
        if (!chatbot?.public_id || !navigator.clipboard?.writeText) {
            return;
        }

        try {
            await navigator.clipboard.writeText(chatbot.public_id);
            setCopiedPublicId(true);
            setTimeout(() => setCopiedPublicId(false), 2000);
        } catch {
            setCopiedPublicId(false);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <nav
                            aria-label="Breadcrumb"
                            className="flex items-center gap-2 text-xs font-medium text-gray-500"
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
                            <span className="text-gray-800">Chatbot</span>
                        </nav>

                        <h2 className="mt-1 text-xl font-semibold leading-tight text-gray-800">
                            {company.name} — Chatbot
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href={route('companies.show', company.id)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            <svg
                                className="h-4 w-4 text-gray-500"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="2"
                                stroke="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                                />
                            </svg>
                            Back to Workspace
                        </Link>

                        {chatbot && (
                            <>
                                {canManage && (
                                    <>
                                        <Link
                                            href={route(
                                                'companies.chatbots.edit',
                                                company.id,
                                            )}
                                            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                        >
                                            Edit Chatbot
                                        </Link>

                                        <Link
                                            href={route(
                                                'companies.chatbots.integration',
                                                company.id,
                                            )}
                                            className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-amber-800 shadow-sm transition duration-150 ease-in-out hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
                                        >
                                            Embed Code
                                        </Link>
                                    </>
                                )}

                                <Link
                                    href={route(
                                        'companies.chatbot.preview.index',
                                        company.id,
                                    )}
                                    className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-indigo-700 shadow-sm transition duration-150 ease-in-out hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                >
                                    Live Preview
                                </Link>

                                <Link
                                    href={route(
                                        'companies.faqs.index',
                                        company.id,
                                    )}
                                    className="inline-flex items-center gap-1.5 rounded-md border border-transparent bg-gray-800 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-gray-700 focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-gray-900"
                                >
                                    Manage FAQs
                                </Link>
                            </>
                        )}

                        {!chatbot && canManage && (
                            <Link
                                href={route(
                                    'companies.chatbots.create',
                                    company.id,
                                )}
                                className="inline-flex items-center gap-1.5 rounded-md border border-transparent bg-gray-800 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-gray-700 focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-gray-900"
                            >
                                <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="2"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 4.5v15m7.5-7.5h-15"
                                    />
                                </svg>
                                Create Chatbot
                            </Link>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`${company.name} Chatbot`} />

            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <FlashBanner message={flash?.success ?? null} />

                    {!chatbot ? (
                        <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
                            <div className="px-6 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-600/15">
                                    <svg
                                        className="h-7 w-7"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.5"
                                        stroke="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
                                        />
                                    </svg>
                                </div>

                                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                                    No chatbot created yet
                                </h3>
                                <p className="mx-auto mt-1.5 max-w-md text-sm text-gray-500">
                                    {canManage
                                        ? `Set up ${company.name}'s chatbot with a display name, welcome greeting, fallback reply, and brand color.`
                                        : `${company.name} does not have a chatbot yet. Ask a company owner or admin to create one.`}
                                </p>

                                {canManage && (
                                    <div className="mt-6">
                                        <Link
                                            href={route(
                                                'companies.chatbots.create',
                                                company.id,
                                            )}
                                            className="inline-flex items-center rounded-md border border-transparent bg-gray-800 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-gray-700 focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-gray-900"
                                        >
                                            Create Chatbot
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-8 lg:grid-cols-5">
                            {/* Left Column: Chatbot Overview & Config */}
                            <div className="space-y-6 lg:col-span-3">
                                <section className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
                                    <div
                                        className="h-1.5"
                                        style={{ backgroundColor: accentColor }}
                                    />

                                    <div className="p-6 sm:p-8">
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div className="flex items-center gap-4">
                                                {chatbot.avatar ? (
                                                    <img
                                                        src={chatbot.avatar}
                                                        alt={`${chatbot.name} avatar`}
                                                        className="h-14 w-14 shrink-0 rounded-xl border border-gray-200 object-cover"
                                                    />
                                                ) : (
                                                    <div
                                                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white shadow-sm"
                                                        style={{
                                                            backgroundColor:
                                                                accentColor,
                                                        }}
                                                    >
                                                        {getCompanyInitials(
                                                            chatbot.name,
                                                        )}
                                                    </div>
                                                )}

                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2.5">
                                                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                                                            {chatbot.name}
                                                        </h1>
                                                        <span
                                                            className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusClass}`}
                                                        >
                                                            {formatLabel(
                                                                chatbot.status,
                                                                'Draft',
                                                            )}
                                                        </span>
                                                    </div>

                                                    <p className="mt-1 text-sm text-gray-500">
                                                        {createdLabel
                                                            ? `Created ${createdLabel}`
                                                            : 'Company chatbot assistant'}
                                                    </p>
                                                </div>
                                            </div>

                                            {canManage && (
                                                <div className="flex flex-wrap items-start gap-2.5">
                                                    <Link
                                                        href={route(
                                                            'companies.chatbots.edit',
                                                            company.id,
                                                        )}
                                                        className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                    >
                                                        Edit Settings
                                                    </Link>

                                                    <ChatbotPublishActions
                                                        company={company}
                                                        chatbot={chatbot}
                                                        canManage={canManage}
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        <dl className="mt-6 grid gap-4 border-t border-gray-100 pt-6 sm:grid-cols-2">
                                            <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-4">
                                                <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                                    Public Widget ID
                                                </dt>
                                                <dd className="mt-2 flex items-center justify-between gap-2">
                                                    <code className="truncate text-xs font-medium text-gray-800">
                                                        {chatbot.public_id}
                                                    </code>
                                                    <button
                                                        type="button"
                                                        onClick={
                                                            handleCopyPublicId
                                                        }
                                                        className="shrink-0 rounded border border-gray-200 bg-white px-2 py-1 text-[11px] font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                    >
                                                        {copiedPublicId
                                                            ? 'Copied!'
                                                            : 'Copy'}
                                                    </button>
                                                </dd>
                                            </div>

                                            <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-4">
                                                <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                                    Brand Primary Color
                                                </dt>
                                                <dd className="mt-2 flex items-center gap-2.5">
                                                    <span
                                                        className="h-5 w-5 rounded-md border border-black/10 shadow-sm"
                                                        style={{
                                                            backgroundColor:
                                                                accentColor,
                                                        }}
                                                    />
                                                    <span className="font-mono text-sm font-medium text-gray-800">
                                                        {accentColor}
                                                    </span>
                                                </dd>
                                            </div>
                                        </dl>

                                        <div className="mt-6 space-y-4">
                                            <div className="rounded-lg border border-gray-200/80 p-4">
                                                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                    Welcome Message
                                                </h3>
                                                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                                                    {chatbot.welcome_message ||
                                                        'No welcome message configured.'}
                                                </p>
                                            </div>

                                            <div className="rounded-lg border border-gray-200/80 p-4">
                                                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                    Fallback Message
                                                </h3>
                                                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                                                    {chatbot.fallback_message ||
                                                        'No fallback message configured.'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <section className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h3 className="text-base font-semibold text-gray-900">
                                                Configuration &amp; Publishing
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                {!canManage
                                                    ? 'You have read-only access to this chatbot. Contact a company owner or admin for configuration updates.'
                                                    : chatbot.status ===
                                                        'published'
                                                      ? 'Your chatbot is published and live. You can unpublish it anytime or manage its FAQ flows and settings.'
                                                      : 'Your chatbot is not published yet. Add at least one active root FAQ and publish when you are ready.'}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="inline-flex items-center rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                                                {canManage
                                                    ? 'Manager Access'
                                                    : 'Read Only'}
                                            </span>
                                            <Link
                                                href={route(
                                                    'companies.chatbot.preview.index',
                                                    company.id,
                                                )}
                                                className="text-xs font-semibold text-emerald-700 transition hover:text-emerald-900 hover:underline"
                                            >
                                                Live Preview →
                                            </Link>
                                            <Link
                                                href={route(
                                                    'companies.faqs.index',
                                                    company.id,
                                                )}
                                                className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800 hover:underline"
                                            >
                                                Open FAQs →
                                            </Link>
                                            {canManage && (
                                                <Link
                                                    href={route(
                                                        'companies.chatbots.integration',
                                                        company.id,
                                                    )}
                                                    className="text-xs font-semibold text-amber-700 transition hover:text-amber-900 hover:underline"
                                                >
                                                    Website Integration →
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </section>
                            </div>

                            {/* Right Column: Interactive Live Widget Preview */}
                            <div className="lg:col-span-2">
                                <div className="lg:sticky lg:top-24">
                                    <ChatbotPreviewCard
                                        name={chatbot.name}
                                        welcomeMessage={chatbot.welcome_message}
                                        fallbackMessage={
                                            chatbot.fallback_message
                                        }
                                        primaryColor={chatbot.primary_color}
                                        avatar={chatbot.avatar}
                                        interactive={true}
                                        subtitle="Test welcome & fallback messages"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
