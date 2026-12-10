import Dropdown from '@/Components/Dropdown';
import WorkspaceSidebar from '@/Components/WorkspaceSidebar';
import { getCompanyInitials } from '@/lib/company';
import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const SIDEBAR_STORAGE_KEY = 'ddbots.sidebar.collapsed';

function SidebarToggleIcon({ className = 'h-5 w-5' }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.75"
            stroke="currentColor"
            aria-hidden="true"
        >
            <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
            <path strokeLinecap="round" d="M9.5 4.5v15" />
        </svg>
    );
}

export default function AuthenticatedLayout({ header, children }) {
    const {
        auth,
        company: pageCompany = null,
        chatbot: pageChatbot = null,
        hasChatbot: pageHasChatbot = null,
        role: pageRole = null,
        permissions = null,
        canManage: pageCanManage = null,
        workspaces = [],
    } = usePage().props;

    const user = auth.user;

    const matchedWorkspace = pageCompany
        ? (workspaces.find((ws) => ws.id === pageCompany.id) ?? null)
        : null;
    const activeCompany = pageCompany;
    const activeRole = pageRole ?? matchedWorkspace?.role ?? null;
    const hasChatbot = Boolean(
        pageHasChatbot ?? pageChatbot ?? matchedWorkspace?.has_chatbot,
    );
    const canManage = Boolean(
        pageCanManage ??
            permissions?.canManageChatbot ??
            (activeRole === 'owner' || activeRole === 'admin'),
    );

    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [desktopCollapsed, setDesktopCollapsed] = useState(() => {
        try {
            return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
        } catch {
            return false;
        }
    });

    useEffect(() => {
        if (!mobileSidebarOpen) {
            return undefined;
        }

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileSidebarOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileSidebarOpen]);

    const toggleDesktopSidebar = () => {
        setDesktopCollapsed((previous) => {
            const next = !previous;
            try {
                window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
            } catch {
                // Ignore storage errors in restricted browsing contexts.
            }
            return next;
        });
    };

    return (
        <div className="flex min-h-screen bg-gray-50">
            <aside
                className={`hidden border-r border-gray-200/80 bg-white transition-[width] duration-200 ease-in-out lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 lg:flex-col ${
                    desktopCollapsed ? 'lg:w-[72px]' : 'lg:w-64'
                }`}
            >
                <WorkspaceSidebar
                    activeCompany={activeCompany}
                    activeRole={activeRole}
                    hasChatbot={hasChatbot}
                    canManage={canManage}
                    workspaces={workspaces}
                    collapsed={desktopCollapsed}
                />
            </aside>

            {mobileSidebarOpen && (
                <div
                    className="fixed inset-0 z-50 flex lg:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Workspace navigation"
                >
                    <div
                        className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
                        onClick={() => setMobileSidebarOpen(false)}
                        aria-hidden="true"
                    />
                    <div className="relative flex w-72 max-w-[85vw] flex-1 flex-col bg-white shadow-xl">
                        <WorkspaceSidebar
                            activeCompany={activeCompany}
                            activeRole={activeRole}
                            hasChatbot={hasChatbot}
                            canManage={canManage}
                            workspaces={workspaces}
                            onNavigate={() => setMobileSidebarOpen(false)}
                            onCloseMobile={() => setMobileSidebarOpen(false)}
                        />
                    </div>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <nav className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-gray-200/80 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileSidebarOpen(true)}
                            className="inline-flex items-center justify-center rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 lg:hidden"
                            aria-label="Open navigation sidebar"
                        >
                            <SidebarToggleIcon />
                        </button>

                        <button
                            type="button"
                            onClick={toggleDesktopSidebar}
                            className="hidden items-center justify-center rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 lg:inline-flex"
                            aria-label={
                                desktopCollapsed
                                    ? 'Expand sidebar'
                                    : 'Collapse sidebar'
                            }
                            aria-expanded={!desktopCollapsed}
                        >
                            <SidebarToggleIcon />
                        </button>

                        {activeCompany ? (
                            <div className="flex min-w-0 items-center gap-2 text-sm">
                                <Link
                                    href={route('companies.index')}
                                    className="hidden text-gray-500 transition hover:text-gray-800 sm:inline"
                                >
                                    Workspaces
                                </Link>
                                <span
                                    className="hidden text-gray-300 sm:inline"
                                    aria-hidden="true"
                                >
                                    /
                                </span>
                                <Link
                                    href={route(
                                        'companies.show',
                                        activeCompany.id,
                                    )}
                                    className="truncate font-medium text-gray-800 transition hover:text-indigo-600"
                                >
                                    {activeCompany.name}
                                </Link>
                                {activeRole && (
                                    <span className="hidden rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium capitalize text-gray-600 md:inline-flex">
                                        {activeRole}
                                    </span>
                                )}
                            </div>
                        ) : (
                            <span className="truncate text-sm font-semibold text-gray-800 lg:hidden">
                                DDBots Studio
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-3">
                        {!route().current('companies.create') && (
                            <Link
                                href={route('companies.create')}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:px-3"
                            >
                                <svg
                                    className="h-3.5 w-3.5 text-gray-500"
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
                                <span className="hidden sm:inline">
                                    New Company
                                </span>
                                <span className="sm:hidden">New</span>
                            </Link>
                        )}

                        <div className="relative">
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <span className="inline-flex rounded-md">
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-2 rounded-lg border border-transparent bg-white px-2 py-1 text-sm font-medium leading-4 text-gray-600 transition duration-150 ease-in-out hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                        >
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                                                {getCompanyInitials(user.name)}
                                            </span>
                                            <span className="hidden max-w-[140px] truncate sm:inline">
                                                {user.name}
                                            </span>

                                            <svg
                                                className="hidden h-4 w-4 text-gray-400 sm:block"
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 20 20"
                                                fill="currentColor"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                        </button>
                                    </span>
                                </Dropdown.Trigger>

                                <Dropdown.Content width="56">
                                    <div className="border-b border-gray-100 px-4 py-2.5">
                                        <p className="truncate text-sm font-medium text-gray-900">
                                            {user.name}
                                        </p>
                                        <p className="truncate text-xs text-gray-500">
                                            {user.email}
                                        </p>
                                    </div>

                                    <Dropdown.Link href={route('dashboard')}>
                                        Dashboard
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route('companies.index')}
                                    >
                                        Companies
                                    </Dropdown.Link>
                                    <Dropdown.Link href={route('profile.edit')}>
                                        Profile
                                    </Dropdown.Link>

                                    <div className="my-1 border-t border-gray-100" />

                                    <Dropdown.Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                    >
                                        Log Out
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </div>
                    </div>
                </nav>

                {header && (
                    <header className="border-b border-gray-200/70 bg-white">
                        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </header>
                )}

                <main className="flex-1">{children}</main>
            </div>
        </div>
    );
}
