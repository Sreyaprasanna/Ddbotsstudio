export const STATUS_BADGE_CLASSES = {
    active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    inactive: 'bg-gray-100 text-gray-700 ring-gray-600/20',
    suspended: 'bg-amber-50 text-amber-800 ring-amber-600/20',
};

export const ROLE_BADGE_CLASSES = {
    owner: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
    admin: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    member: 'bg-gray-100 text-gray-700 ring-gray-500/20',
};

export function getCompanyInitials(name) {
    if (!name) {
        return 'CO';
    }

    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }

    return (words[0][0] + words[1][0]).toUpperCase();
}

export function getSafeHttpUrl(value) {
    if (!value) {
        return null;
    }

    try {
        const parsed = new URL(value);

        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.toString();
        }
    } catch {
        return null;
    }

    return null;
}

export function formatDisplayWebsite(url) {
    try {
        const parsed = new URL(url);

        return parsed.host + (parsed.pathname !== '/' ? parsed.pathname : '');
    } catch {
        return url;
    }
}

export function formatCreatedDate(value) {
    if (!value) {
        return null;
    }

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(parsed);
}

export function formatLabel(value, fallback) {
    if (!value) {
        return fallback;
    }

    return value.charAt(0).toUpperCase() + value.slice(1);
}
