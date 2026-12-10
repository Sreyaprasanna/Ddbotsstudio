import ApplicationLogo from '@/Components/ApplicationLogo';
import { formatLabel, getCompanyInitials } from '@/lib/company';
import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

const ICON_PATHS = {
    overview:
        'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
    chatbot:
        'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z',
    faqs: 'M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z',
    preview:
        'M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z',
    appearance:
        'M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z',
    integration:
        'M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5',
    conversations:
        'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155',
    analytics:
        'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
    team: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
    billing:
        'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z',
    settings:
        'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
    companies:
        'M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21',
    plus: 'M12 4.5v15m7.5-7.5h-15',
    profile:
        'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z',
};

function SidebarIcon({ name, className = 'h-4 w-4' }) {
    const path = ICON_PATHS[name];

    if (!path) {
        return null;
    }

    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.75"
            stroke="currentColor"
            aria-hidden="true"
        >
            <path strokeLinecap="round" strokeLinejoin="round" d={path} />
        </svg>
    );
}

function SidebarNavItem({
    item,
    collapsed,
    onNavigate,
}) {
    const baseClasses = collapsed
        ? 'group flex items-center justify-center rounded-lg p-2.5 text-sm transition'
        : 'group flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm transition';

    if (!item.href) {
        return (
            <div
                title={collapsed ? `${item.label} (${item.badge ?? 'Soon'})` : undefined}
                className={`${baseClasses} cursor-default text-gray-400`}
            >
                <span className="flex min-w-0 items-center gap-3">
                    <SidebarIcon
                        name={item.icon}
                        className="h-4 w-4 shrink-0 text-gray-400"
                    />
                    {!collapsed && (
                        <span className="truncate">{item.label}</span>
                    )}
                </span>

                {!collapsed && item.badge && (
                    <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
                        {item.badge}
                    </span>
                )}
            </div>
        );
    }

    const activeClasses = item.active
        ? 'bg-indigo-50 font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15'
        : 'font-medium text-gray-600 hover:bg-gray-100/80 hover:text-gray-900';

    const iconClasses = item.active
        ? 'text-indigo-600'
        : 'text-gray-400 group-hover:text-gray-600';

    return (
        <Link
            href={item.href}
            title={collapsed ? item.label : undefined}
            onClick={onNavigate}
            className={`${baseClasses} ${activeClasses} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
        >
            <span className="flex min-w-0 items-center gap-3">
                <SidebarIcon
                    name={item.icon}
                    className={`h-4 w-4 shrink-0 ${iconClasses}`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
            </span>

            {!collapsed && item.badge && (
                <span className="shrink-0 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                    {item.badge}
                </span>
            )}
        </Link>
    );
}

function WorkspaceSwitcher({
    activeCompany,
    activeRole,
    workspaces,
    collapsed,
    onNavigate,
}) {
    const [open, setOpen] = useState(false);
    const switcherRef = useRef(null);

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const handleOutsideClick = (event) => {
            if (
                switcherRef.current &&
                !switcherRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const switcherTitle = activeCompany ? activeCompany.name : 'Workspaces';
    const switcherSubtitle = activeCompany
        ? `${formatLabel(activeRole, 'Member')} Workspace`
        : `${workspaces.length} active ${workspaces.length === 1 ? 'company' : 'companies'}`;

    return (
        <div ref={switcherRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                title={collapsed ? switcherTitle : undefined}
                className={`flex w-full items-center rounded-xl border border-gray-200/90 bg-gray-50/70 text-left transition hover:border-gray-300 hover:bg-gray-100/70 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    collapsed
                        ? 'justify-center p-2'
                        : 'justify-between gap-2.5 px-3 py-2.5'
                }`}
            >
                <span className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                        {activeCompany ? (
                            getCompanyInitials(activeCompany.name)
                        ) : (
                            <SidebarIcon name="companies" className="h-4 w-4" />
                        )}
                    </span>

                    {!collapsed && (
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-gray-900">
                                {switcherTitle}
                            </span>
                            <span className="block truncate text-[11px] text-gray-500">
                                {switcherSubtitle}
                            </span>
                        </span>
                    )}
                </span>

                {!collapsed && (
                    <svg
                        className="h-4 w-4 shrink-0 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9"
                        />
                    </svg>
                )}
            </button>

            {open && (
                <div
                    className={`absolute z-40 mt-2 rounded-xl border border-gray-200 bg-white py-1.5 shadow-lg ring-1 ring-black/5 ${
                        collapsed ? 'left-full top-0 ml-2 w-60' : 'left-0 right-0'
                    }`}
                >
                    <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                        Switch Workspace
                    </div>

                    <div className="max-h-56 overflow-y-auto px-1.5">
                        {workspaces.length === 0 ? (
                            <p className="px-2 py-2 text-xs text-gray-500">
                                No active companies yet.
                            </p>
                        ) : (
                            workspaces.map((ws) => {
                                const isCurrent = activeCompany?.id === ws.id;

                                return (
                                    <Link
                                        key={ws.id}
                                        href={route('companies.show', ws.id)}
                                        onClick={() => {
                                            setOpen(false);
                                            onNavigate?.();
                                        }}
                                        className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition ${
                                            isCurrent
                                                ? 'bg-indigo-50 font-semibold text-indigo-700'
                                                : 'text-gray-700 hover:bg-gray-100'
                                        }`}
                                    >
                                        <span className="flex min-w-0 items-center gap-2">
                                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-indigo-100 text-[10px] font-bold text-indigo-700">
                                                {getCompanyInitials(ws.name)}
                                            </span>
                                            <span className="truncate">
                                                {ws.name}
                                            </span>
                                        </span>

                                        {isCurrent && (
                                            <svg
                                                className="h-4 w-4 shrink-0 text-indigo-600"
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
                                        )}
                                    </Link>
                                );
                            })
                        )}
                    </div>

                    <div className="my-1.5 border-t border-gray-100" />

                    <div className="space-y-0.5 px-1.5">
                        <Link
                            href={route('companies.index')}
                            onClick={() => {
                                setOpen(false);
                                onNavigate?.();
                            }}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
                        >
                            <SidebarIcon name="companies" className="h-3.5 w-3.5" />
                            <span>All Companies</span>
                        </Link>
                        <Link
                            href={route('companies.create')}
                            onClick={() => {
                                setOpen(false);
                                onNavigate?.();
                            }}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                        >
                            <SidebarIcon name="plus" className="h-3.5 w-3.5" />
                            <span>Create Company</span>
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function WorkspaceSidebar({
    activeCompany,
    activeRole,
    hasChatbot,
    canManage,
    workspaces = [],
    collapsed = false,
    onNavigate,
    onCloseMobile,
}) {
    const workspaceItems = activeCompany
        ? [
              {
                  label: 'Overview',
                  icon: 'overview',
                  href: route('companies.show', activeCompany.id),
                  active: route().current('companies.show'),
              },
              {
                  label: 'My Chatbot',
                  icon: 'chatbot',
                  href: route('companies.chatbots.index', activeCompany.id),
                  active:
                      route().current('companies.chatbots.index') ||
                      route().current('companies.chatbots.create'),
              },
              {
                  label: 'FAQ Builder',
                  icon: 'faqs',
                  href: route('companies.faqs.index', activeCompany.id),
                  active: route().current('companies.faqs.*'),
              },
              {
                  label: 'Live Preview',
                  icon: 'preview',
                  href: route(
                      'companies.chatbot.preview.index',
                      activeCompany.id,
                  ),
                  active: route().current('companies.chatbot.preview.*'),
              },
              {
                  label: 'Appearance',
                  icon: 'appearance',
                  href: canManage
                      ? hasChatbot
                          ? route('companies.chatbots.edit', activeCompany.id)
                          : route('companies.chatbots.create', activeCompany.id)
                      : null,
                  active: route().current('companies.chatbots.edit'),
                  badge: !canManage ? 'Admin' : !hasChatbot ? 'Setup' : null,
              },
              {
                  label: 'Website Integration',
                  icon: 'integration',
                  href: canManage
                      ? hasChatbot
                          ? route(
                                'companies.chatbots.integration',
                                activeCompany.id,
                            )
                          : route('companies.chatbots.create', activeCompany.id)
                      : null,
                  active: route().current('companies.chatbots.integration'),
                  badge: !canManage ? 'Admin' : !hasChatbot ? 'Setup' : null,
              },
          ]
        : [];

    const managementItems = [
        { label: 'Conversations', icon: 'conversations', href: null, badge: 'Soon' },
        { label: 'Analytics', icon: 'analytics', href: null, badge: 'Soon' },
        { label: 'Team Members', icon: 'team', href: null, badge: 'Soon' },
        { label: 'Billing', icon: 'billing', href: null, badge: 'Soon' },
        { label: 'Settings', icon: 'settings', href: null, badge: 'Soon' },
    ];

    const platformItems = [
        {
            label: 'Dashboard',
            icon: 'overview',
            href: route('dashboard'),
            active: route().current('dashboard'),
        },
        {
            label: 'Companies',
            icon: 'companies',
            href: route('companies.index'),
            active: route().current('companies.index'),
        },
        {
            label: 'New Company',
            icon: 'plus',
            href: route('companies.create'),
            active: route().current('companies.create'),
        },
    ];

    const accountItems = [
        {
            label: 'Profile',
            icon: 'profile',
            href: route('profile.edit'),
            active: route().current('profile.edit'),
        },
    ];

    return (
        <div className="flex h-full flex-col bg-white">
            {/* Brand */}
            <div
                className={`flex h-14 shrink-0 items-center border-b border-gray-100 ${
                    collapsed ? 'justify-center px-3' : 'justify-between px-4'
                }`}
            >
                <Link
                    href={route('dashboard')}
                    onClick={onNavigate}
                    className="flex items-center gap-2.5 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    <ApplicationLogo className="block h-7 w-auto shrink-0 fill-current text-indigo-600" />
                    {!collapsed && (
                        <span className="text-sm font-bold tracking-tight text-gray-900">
                            DDBots Studio
                        </span>
                    )}
                </Link>

                {onCloseMobile && (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Close navigation sidebar"
                        className="rounded-md p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 lg:hidden"
                    >
                        <svg
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                )}
            </div>

            {/* Workspace Switcher */}
            <div className="p-3">
                <WorkspaceSwitcher
                    activeCompany={activeCompany}
                    activeRole={activeRole}
                    workspaces={workspaces}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                />
            </div>

            {/* Navigation Groups */}
            <nav
                aria-label="Sidebar"
                className="flex-1 space-y-6 overflow-y-auto px-3 pb-6 pt-2"
            >
                {activeCompany ? (
                    <>
                        <div>
                            {!collapsed && (
                                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                    Workspace
                                </p>
                            )}
                            <div className="space-y-1">
                                {workspaceItems.map((item) => (
                                    <SidebarNavItem
                                        key={item.label}
                                        item={item}
                                        collapsed={collapsed}
                                        onNavigate={onNavigate}
                                    />
                                ))}
                            </div>
                        </div>

                        <div>
                            {!collapsed && (
                                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                    Management
                                </p>
                            )}
                            <div className="space-y-1">
                                {managementItems.map((item) => (
                                    <SidebarNavItem
                                        key={item.label}
                                        item={item}
                                        collapsed={collapsed}
                                        onNavigate={onNavigate}
                                    />
                                ))}
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <div>
                            {!collapsed && (
                                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                    Platform
                                </p>
                            )}
                            <div className="space-y-1">
                                {platformItems.map((item) => (
                                    <SidebarNavItem
                                        key={item.label}
                                        item={item}
                                        collapsed={collapsed}
                                        onNavigate={onNavigate}
                                    />
                                ))}
                            </div>
                        </div>

                        {workspaces.length > 0 && (
                            <div>
                                {!collapsed && (
                                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                        Workspaces
                                    </p>
                                )}
                                <div className="space-y-1">
                                    {workspaces.slice(0, 6).map((ws) => (
                                        <Link
                                            key={ws.id}
                                            href={route('companies.show', ws.id)}
                                            title={collapsed ? ws.name : undefined}
                                            onClick={onNavigate}
                                            className={`group flex items-center rounded-lg text-sm font-medium text-gray-600 transition hover:bg-gray-100/80 hover:text-gray-900 ${
                                                collapsed
                                                    ? 'justify-center p-2'
                                                    : 'gap-2.5 px-3 py-2'
                                            }`}
                                        >
                                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-indigo-50 text-[10px] font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                                                {getCompanyInitials(ws.name)}
                                            </span>
                                            {!collapsed && (
                                                <span className="truncate">
                                                    {ws.name}
                                                </span>
                                            )}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div>
                            {!collapsed && (
                                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                    Account
                                </p>
                            )}
                            <div className="space-y-1">
                                {accountItems.map((item) => (
                                    <SidebarNavItem
                                        key={item.label}
                                        item={item}
                                        collapsed={collapsed}
                                        onNavigate={onNavigate}
                                    />
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </nav>

            {/* Footer Link */}
            <div className="border-t border-gray-100 p-3">
                {activeCompany ? (
                    <Link
                        href={route('companies.index')}
                        title={collapsed ? 'All Companies' : undefined}
                        onClick={onNavigate}
                        className={`flex items-center rounded-lg text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 ${
                            collapsed
                                ? 'justify-center p-2'
                                : 'gap-2 px-3 py-2'
                        }`}
                    >
                        <svg
                            className="h-4 w-4 shrink-0"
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
                        {!collapsed && <span>All Companies</span>}
                    </Link>
                ) : (
                    <Link
                        href={route('profile.edit')}
                        title={collapsed ? 'Account Settings' : undefined}
                        onClick={onNavigate}
                        className={`flex items-center rounded-lg text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 ${
                            collapsed
                                ? 'justify-center p-2'
                                : 'gap-2 px-3 py-2'
                        }`}
                    >
                        <SidebarIcon name="settings" className="h-4 w-4 shrink-0" />
                        {!collapsed && <span>Account Settings</span>}
                    </Link>
                )}
            </div>
        </div>
    );
}
