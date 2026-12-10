import FlashBanner from '@/Components/FlashBanner';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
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
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ companies = [] }) {
    const { flash } = usePage().props;
    const [searchQuery, setSearchQuery] = useState('');

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredCompanies = normalizedQuery
        ? companies.filter((company) => {
              const haystack = [
                  company.name,
                  company.email,
                  company.website,
                  company.description,
              ]
                  .filter(Boolean)
                  .join(' ')
                  .toLowerCase();

              return haystack.includes(normalizedQuery);
          })
        : companies;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Companies
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Manage the organizations and workspaces you belong to.
                        </p>
                    </div>

                    <Link
                        href={route('companies.create')}
                        className="inline-flex items-center rounded-md border border-transparent bg-gray-800 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-gray-700 focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-gray-900"
                    >
                        <svg
                            className="-ms-0.5 me-2 h-4 w-4"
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
                        New Company
                    </Link>
                </div>
            }
        >
            <Head title="Companies" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <FlashBanner message={flash?.success ?? null} />

                    {companies.length === 0 ? (
                        <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                            <div className="px-6 py-16 text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                    <svg
                                        className="h-6 w-6"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.5"
                                        stroke="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"
                                        />
                                    </svg>
                                </div>

                                <h3 className="mt-4 text-base font-semibold text-gray-900">
                                    No companies yet
                                </h3>
                                <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
                                    Create your first company profile to set up
                                    your workspace and invite team members.
                                </p>

                                <div className="mt-6">
                                    <Link
                                        href={route('companies.create')}
                                        className="inline-flex items-center rounded-md border border-transparent bg-gray-800 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-gray-700 focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-gray-900"
                                    >
                                        Create Company
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-col gap-4 rounded-lg bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <div className="text-sm text-gray-600">
                                    Showing{' '}
                                    <span className="font-semibold text-gray-900">
                                        {filteredCompanies.length}
                                    </span>{' '}
                                    of{' '}
                                    <span className="font-semibold text-gray-900">
                                        {companies.length}
                                    </span>{' '}
                                    {companies.length === 1
                                        ? 'company'
                                        : 'companies'}
                                </div>

                                <div className="relative w-full sm:max-w-xs">
                                    <label
                                        htmlFor="company-search"
                                        className="sr-only"
                                    >
                                        Search companies
                                    </label>
                                    <TextInput
                                        id="company-search"
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Search by name, email, or description..."
                                        className="block w-full text-sm"
                                    />
                                </div>
                            </div>

                            {filteredCompanies.length === 0 ? (
                                <div className="overflow-hidden bg-white px-6 py-12 text-center shadow-sm sm:rounded-lg">
                                    <h3 className="text-base font-medium text-gray-900">
                                        No matching companies
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        No companies matched "{searchQuery}".
                                    </p>
                                    <div className="mt-4">
                                        <SecondaryButton
                                            onClick={() => setSearchQuery('')}
                                        >
                                            Clear Search
                                        </SecondaryButton>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {filteredCompanies.map((company) => {
                                        const safeWebsite = getSafeHttpUrl(
                                            company.website,
                                        );
                                        const createdLabel = formatCreatedDate(
                                            company.created_at,
                                        );
                                        const statusClass =
                                            STATUS_BADGE_CLASSES[
                                                company.status
                                            ] ?? STATUS_BADGE_CLASSES.inactive;
                                        const role = company.pivot?.role;
                                        const roleClass =
                                            ROLE_BADGE_CLASSES[role] ??
                                            ROLE_BADGE_CLASSES.member;

                                        return (
                                            <article
                                                key={company.id}
                                                className="flex flex-col justify-between rounded-lg border border-gray-200/80 bg-white p-6 shadow-sm transition hover:border-gray-300 hover:shadow"
                                            >
                                                <div>
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            {company.logo ? (
                                                                <img
                                                                    src={
                                                                        company.logo
                                                                    }
                                                                    alt={`${company.name} logo`}
                                                                    className="h-11 w-11 shrink-0 rounded-lg border border-gray-200 object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                                                                    {getCompanyInitials(
                                                                        company.name,
                                                                    )}
                                                                </div>
                                                            )}

                                                            <div className="min-w-0">
                                                                <Link
                                                                    href={route(
                                                                        'companies.show',
                                                                        company.id,
                                                                    )}
                                                                    className="block truncate text-base font-semibold text-gray-900 transition hover:text-indigo-600"
                                                                >
                                                                    {
                                                                        company.name
                                                                    }
                                                                </Link>
                                                                {createdLabel && (
                                                                    <p className="mt-0.5 text-xs text-gray-500">
                                                                        Created{' '}
                                                                        {
                                                                            createdLabel
                                                                        }
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="mt-4 flex flex-wrap items-center gap-2">
                                                        {role && (
                                                            <span
                                                                className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${roleClass}`}
                                                            >
                                                                {formatLabel(
                                                                    role,
                                                                    'Member',
                                                                )}
                                                            </span>
                                                        )}

                                                        <span
                                                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${statusClass}`}
                                                        >
                                                            {formatLabel(
                                                                company.status,
                                                                'Active',
                                                            )}
                                                        </span>
                                                    </div>

                                                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-gray-600">
                                                        {company.description ||
                                                            'No description provided.'}
                                                    </p>
                                                </div>

                                                <div className="mt-6 space-y-3 border-t border-gray-100 pt-4 text-sm">
                                                    {(company.email ||
                                                        safeWebsite) && (
                                                        <div className="space-y-2">
                                                            {company.email && (
                                                                <div className="flex items-center gap-2 text-gray-600">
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
                                                                    <a
                                                                        href={`mailto:${company.email}`}
                                                                        className="truncate hover:text-gray-900 hover:underline"
                                                                    >
                                                                        {
                                                                            company.email
                                                                        }
                                                                    </a>
                                                                </div>
                                                            )}

                                                            {safeWebsite && (
                                                                <div className="flex items-center gap-2 text-gray-600">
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
                                                                    <a
                                                                        href={
                                                                            safeWebsite
                                                                        }
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="truncate text-indigo-600 hover:text-indigo-800 hover:underline"
                                                                    >
                                                                        {formatDisplayWebsite(
                                                                            safeWebsite,
                                                                        )}
                                                                    </a>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    <div className="flex items-center justify-end">
                                                        <Link
                                                            href={route(
                                                                'companies.show',
                                                                company.id,
                                                            )}
                                                            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-indigo-600 transition hover:text-indigo-800"
                                                        >
                                                            Open Workspace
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
                                                        </Link>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
