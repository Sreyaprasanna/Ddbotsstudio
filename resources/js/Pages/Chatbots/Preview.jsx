import ChatbotWidget from '@/Components/ChatbotWidget';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { CHATBOT_STATUS_CLASSES, getSafeHexColor } from '@/lib/chatbot';
import { formatLabel, getCompanyInitials } from '@/lib/company';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

const VIEW_MODES = [
    {
        id: 'desktop',
        label: 'Website Stage',
        description: 'Embedded inside a simulated company page',
    },
    {
        id: 'mobile',
        label: 'Mobile Frame',
        description: 'Compact 380px responsive widget viewport',
    },
    {
        id: 'floating',
        label: 'Floating Launcher',
        description: 'Live bottom-right corner launcher button',
    },
];

export default function Preview({ company, chatbot }) {
    const [viewMode, setViewMode] = useState('desktop');
    const [lastEvent, setLastEvent] = useState(null);

    const accentColor = getSafeHexColor(chatbot.primary_color);
    const statusClass =
        CHATBOT_STATUS_CLASSES[chatbot.status] ??
        CHATBOT_STATUS_CLASSES.inactive;

    const menuUrl = route('companies.chatbot.preview.menu', company.id);
    const selectUrl = route('companies.chatbot.preview.select', company.id);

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
                            <span className="text-gray-800">Preview</span>
                        </nav>

                        <h2 className="mt-1 text-xl font-semibold leading-tight text-gray-800">
                            Chatbot Preview
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href={route('companies.chatbots.index', company.id)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Chatbot Overview
                        </Link>

                        <Link
                            href={route('companies.faqs.index', company.id)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-transparent bg-gray-800 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-gray-700 focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-gray-900"
                        >
                            Manage FAQs
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Preview — ${chatbot.name}`} />

            <div className="py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-8 lg:grid-cols-12">
                        {/* Sidebar Controls & Runtime Info */}
                        <div className="space-y-6 lg:col-span-4">
                            <section className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
                                <div
                                    className="h-1.5"
                                    style={{ backgroundColor: accentColor }}
                                />

                                <div className="p-6">
                                    <div className="flex items-center gap-3.5">
                                        {chatbot.avatar ? (
                                            <img
                                                src={chatbot.avatar}
                                                alt={`${chatbot.name} avatar`}
                                                className="h-12 w-12 shrink-0 rounded-xl border border-gray-200 object-cover"
                                            />
                                        ) : (
                                            <div
                                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm"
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

                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h1 className="truncate text-lg font-bold text-gray-900">
                                                    {chatbot.name}
                                                </h1>
                                                <span
                                                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${statusClass}`}
                                                >
                                                    {formatLabel(
                                                        chatbot.status,
                                                        'Draft',
                                                    )}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 font-mono text-xs text-gray-500">
                                                {accentColor}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="mt-4 text-sm leading-relaxed text-gray-600">
                                        Test the live runtime flow against your
                                        backend menu and FAQ tree. Only active
                                        FAQs with active parent branches appear.
                                    </p>
                                </div>
                            </section>

                            <section className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm">
                                <h2 className="text-sm font-semibold text-gray-900">
                                    Preview Mode
                                </h2>
                                <p className="mt-1 text-xs text-gray-500">
                                    Switch how the widget renders during
                                    testing.
                                </p>

                                <div className="mt-4 space-y-2.5">
                                    {VIEW_MODES.map((modeOption) => {
                                        const selected =
                                            viewMode === modeOption.id;

                                        return (
                                            <button
                                                key={modeOption.id}
                                                type="button"
                                                onClick={() =>
                                                    setViewMode(modeOption.id)
                                                }
                                                className={`w-full rounded-lg border p-3 text-left transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                                    selected
                                                        ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600'
                                                        : 'border-gray-200 bg-white hover:border-gray-300'
                                                }`}
                                            >
                                                <p className="text-sm font-semibold text-gray-900">
                                                    {modeOption.label}
                                                </p>
                                                <p className="mt-0.5 text-xs text-gray-500">
                                                    {modeOption.description}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>

                            <section className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm">
                                <h2 className="text-sm font-semibold text-gray-900">
                                    Runtime Inspector
                                </h2>
                                <p className="mt-1 text-xs text-gray-500">
                                    Latest response from the flow endpoints.
                                </p>

                                {lastEvent ? (
                                    <dl className="mt-4 space-y-2.5 text-xs">
                                        <div className="flex items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2">
                                            <dt className="text-gray-500">
                                                Endpoint
                                            </dt>
                                            <dd className="font-mono font-semibold text-gray-800">
                                                {lastEvent.endpoint}
                                            </dd>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2">
                                            <dt className="text-gray-500">
                                                Node Type
                                            </dt>
                                            <dd className="font-mono font-semibold capitalize text-gray-800">
                                                {lastEvent.type}
                                            </dd>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2">
                                            <dt className="text-gray-500">
                                                Returned Options
                                            </dt>
                                            <dd className="font-semibold text-gray-800">
                                                {lastEvent.options?.length ?? 0}
                                            </dd>
                                        </div>

                                        {lastEvent.selected_question && (
                                            <div className="rounded-md bg-gray-50 px-3 py-2">
                                                <dt className="text-gray-500">
                                                    Last Selected
                                                </dt>
                                                <dd className="mt-0.5 font-medium text-gray-800">
                                                    {
                                                        lastEvent.selected_question
                                                    }
                                                </dd>
                                            </div>
                                        )}
                                    </dl>
                                ) : (
                                    <p className="mt-3 text-xs italic text-gray-400">
                                        Waiting for initial menu response...
                                    </p>
                                )}
                            </section>
                        </div>

                        {/* Interactive Preview Stage */}
                        <div className="lg:col-span-8">
                            {viewMode === 'desktop' && (
                                <div className="overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-sm">
                                    <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-100/80 px-4 py-2.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                                        <div className="ml-2 flex-1 rounded-md bg-white px-3 py-1 text-xs text-gray-400 ring-1 ring-inset ring-gray-200">
                                            https://preview.local/
                                            {company.name
                                                .toLowerCase()
                                                .replace(/\s+/g, '-')}
                                        </div>
                                    </div>

                                    <div className="grid gap-6 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 p-6 md:grid-cols-12 md:p-8">
                                        <div className="flex flex-col justify-between space-y-6 md:col-span-5">
                                            <div>
                                                <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                                                    Website Preview
                                                </span>
                                                <h3 className="mt-4 text-xl font-bold text-gray-900">
                                                    {company.name}
                                                </h3>
                                                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                                                    Click options inside the
                                                    widget to test how visitors
                                                    explore your FAQ tree and
                                                    receive answers or fallback
                                                    responses.
                                                </p>
                                            </div>

                                            <div className="space-y-2.5 rounded-xl border border-dashed border-gray-200 bg-white/80 p-4 text-xs text-gray-500">
                                                <p className="font-semibold text-gray-700">
                                                    Quick Tips
                                                </p>
                                                <ul className="list-disc space-y-1 pl-4">
                                                    <li>
                                                        Only active FAQs appear
                                                        in preview.
                                                    </li>
                                                    <li>
                                                        Empty menu nodes show
                                                        the fallback message.
                                                    </li>
                                                    <li>
                                                        Use Previous Menu or
                                                        Main Menu to switch
                                                        branches.
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>

                                        <div className="md:col-span-7">
                                            <ChatbotWidget
                                                chatbot={chatbot}
                                                menuUrl={menuUrl}
                                                selectUrl={selectUrl}
                                                mode="embedded"
                                                onResponse={setLastEvent}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {viewMode === 'mobile' && (
                                <div className="flex justify-center rounded-2xl border border-gray-200/80 bg-gradient-to-br from-slate-100 via-gray-50 to-indigo-50/40 p-6 sm:p-10">
                                    <div className="w-full max-w-[380px] rounded-[2rem] border-4 border-gray-800 bg-gray-900 p-2 shadow-2xl">
                                        <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-gray-700" />
                                        <div className="overflow-hidden rounded-[1.4rem] bg-white">
                                            <ChatbotWidget
                                                chatbot={chatbot}
                                                menuUrl={menuUrl}
                                                selectUrl={selectUrl}
                                                mode="embedded"
                                                onResponse={setLastEvent}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {viewMode === 'floating' && (
                                <div className="rounded-2xl border border-gray-200/80 bg-white p-8 text-center shadow-sm">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-600/20">
                                        <svg
                                            className="h-6 w-6"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="1.75"
                                            stroke="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                                            />
                                        </svg>
                                    </div>
                                    <h3 className="mt-4 text-base font-semibold text-gray-900">
                                        Floating Launcher Mode Active
                                    </h3>
                                    <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
                                        Look at the bottom-right corner of the
                                        screen to open, minimize, and test the
                                        floating website widget.
                                    </p>

                                    <ChatbotWidget
                                        chatbot={chatbot}
                                        menuUrl={menuUrl}
                                        selectUrl={selectUrl}
                                        mode="floating"
                                        defaultOpen={true}
                                        onResponse={setLastEvent}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
