import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

function BrandMark({ className = 'h-7 w-7' }) {
    return (
        <svg
            className={className}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <circle cx="16" cy="16" r="14" className="fill-zinc-900" />
            <g stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round">
                <line x1="16" y1="6.5" x2="16" y2="11" />
                <line x1="16" y1="21" x2="16" y2="25.5" />
                <line x1="6.5" y1="16" x2="11" y2="16" />
                <line x1="21" y1="16" x2="25.5" y2="16" />
                <line x1="9.3" y1="9.3" x2="12.5" y2="12.5" />
                <line x1="19.5" y1="19.5" x2="22.7" y2="22.7" />
                <line x1="22.7" y1="9.3" x2="19.5" y2="12.5" />
                <line x1="12.5" y1="19.5" x2="9.3" y2="22.7" />
            </g>
            <circle cx="16" cy="16" r="3" className="fill-studio-lilac" />
        </svg>
    );
}

const NAV_LINKS = [
    { label: 'Features', href: '#features' },
    { label: 'Workflow', href: '#workflow' },
    { label: 'Live Demo', href: '#demo' },
    { label: 'Embed', href: '#embed' },
];

export default function LandingNavbar({
    auth,
    canLogin = true,
    canRegister = true,
}) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const user = auth?.user ?? null;

    useEffect(() => {
        if (!mobileOpen) {
            return undefined;
        }

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileOpen]);

    return (
        <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
                {/* Brand + Primary Navigation */}
                <div className="flex items-center gap-8 lg:gap-10">
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                    >
                        <BrandMark className="h-7 w-7 shrink-0" />
                        <span className="font-display text-lg font-bold tracking-tight text-zinc-900">
                            DDBots Studio
                        </span>
                    </Link>

                    <nav
                        aria-label="Primary navigation"
                        className="hidden items-center gap-6 md:flex"
                    >
                        {NAV_LINKS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="inline-flex items-center gap-1 rounded-md px-1 py-1 text-sm font-medium text-zinc-600 transition-colors duration-150 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                            >
                                <span>{item.label}</span>
                            </a>
                        ))}
                    </nav>
                </div>

                {/* Desktop Actions */}
                <div className="hidden items-center gap-4 md:flex">
                    {user ? (
                        <>
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                            >
                                <svg
                                    className="h-4 w-4 text-zinc-500"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.75"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
                                    />
                                </svg>
                                <span>Dashboard</span>
                            </Link>

                            <span
                                className="h-4 w-px bg-zinc-200"
                                aria-hidden="true"
                            />

                            <Link
                                href={route('companies.index')}
                                className="inline-flex items-center justify-center rounded-lg bg-[#326D4C] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#28593E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#326D4C] focus-visible:ring-offset-2"
                            >
                                Open Workspaces
                            </Link>
                        </>
                    ) : (
                        <>
                            <a
                                href="#demo"
                                className="hidden items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 lg:inline-flex"
                            >
                                <svg
                                    className="h-4 w-4 text-zinc-500"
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
                                <span className="underline decoration-zinc-300 underline-offset-4">
                                    Interactive Widget
                                </span>
                            </a>

                            <span
                                className="hidden h-4 w-px bg-zinc-200 lg:inline-block"
                                aria-hidden="true"
                            />

                            {canLogin && (
                                <Link
                                    href={route('login')}
                                    className="rounded-md px-2.5 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                                >
                                    Sign In
                                </Link>
                            )}

                            {canRegister && (
                                <Link
                                    href={route('register')}
                                    className="inline-flex items-center justify-center rounded-lg bg-[#326D4C] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#28593E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#326D4C] focus-visible:ring-offset-2"
                                >
                                    Start Building
                                </Link>
                            )}
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-expanded={mobileOpen}
                    aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 md:hidden"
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
                            d={
                                mobileOpen
                                    ? 'M6 18L18 6M6 6l12 12'
                                    : 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5'
                            }
                        />
                    </svg>
                </button>
            </div>

            {/* Mobile Dropdown Panel */}
            {mobileOpen && (
                <div className="border-t border-zinc-200/80 bg-white px-4 py-4 shadow-lg md:hidden">
                    <nav aria-label="Mobile navigation" className="space-y-1">
                        {NAV_LINKS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <div className="mt-4 flex flex-col gap-2 border-t border-zinc-100 pt-4">
                        {user ? (
                            <>
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href={route('companies.index')}
                                    className="inline-flex items-center justify-center rounded-lg bg-[#326D4C] px-4 py-2.5 text-sm font-semibold text-white"
                                >
                                    Open Workspaces
                                </Link>
                            </>
                        ) : (
                            <>
                                {canLogin && (
                                    <Link
                                        href={route('login')}
                                        className="inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800"
                                    >
                                        Sign In
                                    </Link>
                                )}
                                {canRegister && (
                                    <Link
                                        href={route('register')}
                                        className="inline-flex items-center justify-center rounded-lg bg-[#326D4C] px-4 py-2.5 text-sm font-semibold text-white"
                                    >
                                        Start Building
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
