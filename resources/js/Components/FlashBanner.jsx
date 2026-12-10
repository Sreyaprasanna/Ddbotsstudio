import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function FlashBanner({ message, variant = 'success' }) {
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        setDismissed(false);
    }, [message]);

    useEffect(() => {
        return router.on('success', () => setDismissed(false));
    }, []);

    if (!message || dismissed) {
        return null;
    }

    const isError = variant === 'error';
    const containerClass = isError
        ? 'border-red-200 bg-red-50 text-red-800'
        : 'border-emerald-200 bg-emerald-50 text-emerald-800';
    const iconClass = isError ? 'text-red-600' : 'text-emerald-600';
    const closeButtonClass = isError
        ? 'text-red-600 hover:bg-red-100 hover:text-red-800 focus:ring-red-600'
        : 'text-emerald-600 hover:bg-emerald-100 hover:text-emerald-800 focus:ring-emerald-600';

    return (
        <div
            role={isError ? 'alert' : 'status'}
            className={`flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm shadow-sm ${containerClass}`}
        >
            <div className="flex items-center gap-3">
                <svg
                    className={`h-5 w-5 shrink-0 ${iconClass}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={
                            isError
                                ? 'M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z'
                                : 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                        }
                    />
                </svg>
                <span className="font-medium">{message}</span>
            </div>

            <button
                type="button"
                onClick={() => setDismissed(true)}
                className={`rounded-md p-1 transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${closeButtonClass}`}
                aria-label="Dismiss message"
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
                        d="M6 18L18 6M6 6l12 12"
                    />
                </svg>
            </button>
        </div>
    );
}
