import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    ROLE_BADGE_CLASSES,
    STATUS_BADGE_CLASSES,
    formatCreatedDate,
    formatDisplayWebsite,
    formatLabel,
    getCompanyInitials,
    getSafeHttpUrl,
} from '@/lib/company';
import { Head, Link } from '@inertiajs/react';

const WORKSPACE_MODULES = [
    {
        key: 'chatbot',
        title: 'My Chatbot',
        description:
            'Create, configure, and preview your company AI chatbot assistant.',
        requiresManage: false,
        badgeClass: 'bg-indigo-50 text-indigo-600 ring-indigo-600/15',
        iconPath:
            'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z',
    },
    {
        key: 'faqs',
        title: 'FAQ Management',
        description:
            'Organize knowledge base questions, answers, and nested reply menus.',
        requiresManage: false,
        badgeClass: 'bg-sky-50 text-sky-600 ring-sky-600/15',
        iconPath:
            'M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z',
    },
    {
        key: 'customization',
        title: 'Customization',
        description:
            'Tailor widget colors, welcome prompts, and brand personality.',
        requiresManage: true,
        badgeClass: 'bg-violet-50 text-violet-600 ring-violet-600/15',
        iconPath:
            'M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z',
    },
    {
        key: 'preview',
        title: 'Chatbot Preview',
        description:
            'Test live conversations and menu flows before going live.',
        requiresManage: false,
        badgeClass: 'bg-emerald-50 text-emerald-600 ring-emerald-600/15',
        iconPath:
            'M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z',
    },
    {
        key: 'integration',
        title: 'Website Integration',
        description:
            'Copy your embed snippet and configure allowed website domains.',
        requiresManage: true,
        badgeClass: 'bg-amber-50 text-amber-600 ring-amber-600/15',
        iconPath:
            'M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5',
    },
    {
        title: 'Analytics',
        description:
            'Track conversation volume, top questions, and unanswered prompts.',
        requiresManage: false,
        badgeClass: 'bg-rose-50 text-rose-600 ring-rose-600/15',
        iconPath:
            'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
    },
];

const ROLE_SUMMARIES = {
    owner: 'Full ownership access across settings, chatbot, and team',
    admin: 'Admin access to company settings and chatbot workspace',
    member: 'Member access to view workspace and preview modules',
};

export default function Show({
    company,
    hasChatbot = false,
    role,
    permissions = {},
}) {
    const safeWebsite = getSafeHttpUrl(company.website);
    const createdLabel = formatCreatedDate(company.created_at);
    const statusClass =
        STATUS_BADGE_CLASSES[company.status] ?? STATUS_BADGE_CLASSES.inactive;
    const roleClass = ROLE_BADGE_CLASSES[role] ?? ROLE_BADGE_CLASSES.member;
    const roleSummary =
        ROLE_SUMMARIES[role] ?? 'Active company workspace membership';
    const hasAdminPanels = Boolean(
        permissions.canUpdate ||
        permissions.canManageMembers ||
        permissions.canDelete,
    );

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
                            <span className="truncate text-gray-800">
                                {company.name}
                            </span>
                        </nav>

                        <h2 className="mt-1 text-xl font-semibold leading-tight text-gray-800">
                            {company.name}
                        </h2>
                    </div>

                    <Link
                        href={route('companies.index')}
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
                        Back to Companies
                    </Link>
                </div>
            }
        >
            <Head title={company.name} />

            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
                    {/* Company Overview */}
                    <section className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
                        <div className="h-1.5 bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500" />

                        <div className="p-6 sm:p-8">
                            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                                <div className="flex items-start gap-4 sm:gap-5">
                                    {company.logo ? (
                                        <img
                                            src={company.logo}
                                            alt={`${company.name} logo`}
                                            className="h-16 w-16 shrink-0 rounded-xl border border-gray-200 object-cover shadow-sm"
                                        />
                                    ) : (
                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xl font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                                            {getCompanyInitials(company.name)}
                                        </div>
                                    )}

                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                                                {company.name}
                                            </h1>

                                            <span
                                                className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusClass}`}
                                            >
                                                {formatLabel(
                                                    company.status,
                                                    'Active',
                                                )}
                                            </span>

                                            {role && (
                                                <span
                                                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${roleClass}`}
                                                >
                                                    {formatLabel(
                                                        role,
                                                        'Member',
                                                    )}
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1.5 text-sm text-gray-500">
                                            {roleSummary}
                                        </p>

                                        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-gray-600 sm:text-base">
                                            {company.description ||
                                                'No company description available yet.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 border-t border-gray-100 bg-gray-50/70 px-6 py-4 text-sm sm:grid-cols-3 sm:px-8">
                            <div className="flex items-center gap-2.5 text-gray-600">
                                <svg
                                    className="h-4 w-4 shrink-0 text-gray-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                                    />
                                </svg>
                                {company.email ? (
                                    <a
                                        href={`mailto:${company.email}`}
                                        className="truncate font-medium text-gray-700 hover:text-gray-900 hover:underline"
                                    >
                                        {company.email}
                                    </a>
                                ) : (
                                    <span className="text-gray-400">
                                        No contact email
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-2.5 text-gray-600">
                                <svg
                                    className="h-4 w-4 shrink-0 text-gray-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"
                                    />
                                </svg>
                                {safeWebsite ? (
                                    <a
                                        href={safeWebsite}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-w-0 items-center gap-1 truncate font-medium text-indigo-600 hover:text-indigo-800 hover:underline"
                                    >
                                        <span className="truncate">
                                            {formatDisplayWebsite(safeWebsite)}
                                        </span>
                                        <svg
                                            className="h-3.5 w-3.5 shrink-0"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="2"
                                            stroke="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                                            />
                                        </svg>
                                    </a>
                                ) : (
                                    <span className="text-gray-400">
                                        No website listed
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-2.5 text-gray-600">
                                <svg
                                    className="h-4 w-4 shrink-0 text-gray-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
                                    />
                                </svg>
                                <span>
                                    {createdLabel
                                        ? `Created ${createdLabel}`
                                        : 'Active workspace'}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Chatbot Workspace */}
                    <section>
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Chatbot Workspace
                                </h2>
                                <p className="mt-0.5 text-sm text-gray-500">
                                    Build, preview, and embed your company
                                    chatbot across channels.
                                </p>
                            </div>

                            <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                                {WORKSPACE_MODULES.length} Modules
                            </span>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {WORKSPACE_MODULES.map((module) => {
                                const restricted =
                                    module.requiresManage &&
                                    !permissions.canManageChatbot;
                                const moduleHrefMap = {
                                    chatbot: route(
                                        'companies.chatbots.index',
                                        company.id,
                                    ),
                                    faqs: route(
                                        'companies.faqs.index',
                                        company.id,
                                    ),
                                    customization: hasChatbot
                                        ? route(
                                              'companies.chatbots.edit',
                                              company.id,
                                          )
                                        : route(
                                              'companies.chatbots.create',
                                              company.id,
                                          ),
                                    preview: route(
                                        'companies.chatbot.preview.index',
                                        company.id,
                                    ),
                                    integration: hasChatbot
                                        ? route(
                                              'companies.chatbots.integration',
                                              company.id,
                                          )
                                        : route(
                                              'companies.chatbots.create',
                                              company.id,
                                          ),
                                };
                                const moduleActionLabelMap = {
                                    chatbot: 'Open Chatbot',
                                    faqs: 'Manage FAQs',
                                    customization: hasChatbot
                                        ? 'Customize Chatbot'
                                        : 'Create Chatbot',
                                    preview: 'Open Preview',
                                    integration: hasChatbot
                                        ? 'Get Embed Code'
                                        : 'Create Chatbot',
                                };
                                const href =
                                    !restricted && module.key
                                        ? (moduleHrefMap[module.key] ?? null)
                                        : null;
                                const actionLabel = module.key
                                    ? (moduleActionLabelMap[module.key] ??
                                      'Open')
                                    : null;

                                const badgeLabel = href
                                    ? (module.key === 'customization' ||
                                          module.key === 'integration') &&
                                      !hasChatbot
                                        ? 'Setup'
                                        : 'Open'
                                    : restricted
                                      ? 'Admin / Owner'
                                      : 'Coming Soon';

                                const badgeStyles = href
                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                    : restricted
                                      ? 'bg-amber-50 text-amber-800 ring-amber-600/20'
                                      : 'bg-gray-100 text-gray-600 ring-gray-500/15';

                                const cardBody = (
                                    <>
                                        <div>
                                            <div className="flex items-start justify-between gap-3">
                                                <div
                                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${module.badgeClass}`}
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
                                                            d={module.iconPath}
                                                        />
                                                    </svg>
                                                </div>

                                                <span
                                                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeStyles}`}
                                                >
                                                    {badgeLabel}
                                                </span>
                                            </div>

                                            <h3 className="mt-4 text-base font-semibold text-gray-900 group-hover:text-indigo-600">
                                                {module.title}
                                            </h3>

                                            <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
                                                {module.description}
                                            </p>
                                        </div>

                                        <div className="mt-5 border-t border-gray-100 pt-3.5 text-xs">
                                            {href ? (
                                                <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-indigo-600">
                                                    {actionLabel}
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
                                                            d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                                                        />
                                                    </svg>
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">
                                                    {restricted
                                                        ? 'Requires chatbot management role'
                                                        : 'Module launching soon'}
                                                </span>
                                            )}
                                        </div>
                                    </>
                                );

                                if (href) {
                                    return (
                                        <Link
                                            key={module.title}
                                            href={href}
                                            className="group flex flex-col justify-between rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                        >
                                            {cardBody}
                                        </Link>
                                    );
                                }

                                return (
                                    <article
                                        key={module.title}
                                        className="flex flex-col justify-between rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm transition hover:border-gray-300 hover:shadow"
                                    >
                                        {cardBody}
                                    </article>
                                );
                            })}
                        </div>
                    </section>

                    {/* Administration */}
                    {hasAdminPanels ? (
                        <section className="space-y-6">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Administration
                                </h2>
                                <p className="mt-0.5 text-sm text-gray-500">
                                    Controls enabled for your role in this
                                    workspace.
                                </p>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                {permissions.canUpdate && (
                                    <div className="flex flex-col justify-between rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm">
                                        <div>
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700 ring-1 ring-inset ring-gray-500/15">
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
                                                            d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"
                                                        />
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                        />
                                                    </svg>
                                                </div>

                                                <span className="inline-flex items-center rounded-md bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/15">
                                                    Coming Soon
                                                </span>
                                            </div>

                                            <h3 className="mt-4 text-base font-semibold text-gray-900">
                                                Company Settings
                                            </h3>
                                            <p className="mt-1.5 text-sm text-gray-500">
                                                Edit your company name, contact
                                                email, website URL, and public
                                                description.
                                            </p>
                                        </div>

                                        <div className="mt-5 border-t border-gray-100 pt-3.5 text-xs text-gray-400">
                                            Enabled for Owner &amp; Admin roles
                                        </div>
                                    </div>
                                )}

                                {permissions.canManageMembers && (
                                    <div className="flex flex-col justify-between rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm">
                                        <div>
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-600/15">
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
                                                            d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
                                                        />
                                                    </svg>
                                                </div>

                                                <span className="inline-flex items-center rounded-md bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/15">
                                                    Coming Soon
                                                </span>
                                            </div>

                                            <h3 className="mt-4 text-base font-semibold text-gray-900">
                                                Team Management
                                            </h3>
                                            <p className="mt-1.5 text-sm text-gray-500">
                                                Invite teammates, manage active
                                                memberships, and assign
                                                owner/admin/member roles.
                                            </p>
                                        </div>

                                        <div className="mt-5 border-t border-gray-100 pt-3.5 text-xs text-gray-400">
                                            Owner-only capability
                                        </div>
                                    </div>
                                )}
                            </div>

                            {permissions.canDelete && (
                                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200/80 bg-white p-6 shadow-sm">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 ring-1 ring-inset ring-red-600/15">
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
                                                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                                                />
                                            </svg>
                                        </div>

                                        <div>
                                            <h3 className="text-base font-semibold text-gray-900">
                                                Danger Zone
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Permanently delete{' '}
                                                <span className="font-medium text-gray-700">
                                                    {company.name}
                                                </span>{' '}
                                                and remove all associated
                                                workspace memberships.
                                            </p>
                                        </div>
                                    </div>

                                    <span className="inline-flex items-center rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/15">
                                        Coming Soon
                                    </span>
                                </div>
                            )}
                        </section>
                    ) : (
                        <section className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm">
                            <h2 className="text-base font-semibold text-gray-900">
                                Workspace Access
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                You currently have member access to this
                                company. Contact a company owner or admin to
                                update settings or manage team members.
                            </p>
                        </section>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
