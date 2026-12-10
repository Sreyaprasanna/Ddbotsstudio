export const DEFAULT_CHATBOT_COLOR = '#4F46E5';

export const PRESET_CHATBOT_COLORS = [
    { label: 'Indigo', hex: '#4F46E5' },
    { label: 'Sky', hex: '#0284C7' },
    { label: 'Emerald', hex: '#059669' },
    { label: 'Violet', hex: '#7C3AED' },
    { label: 'Rose', hex: '#E11D48' },
    { label: 'Slate', hex: '#1E293B' },
];

export const CHATBOT_STATUS_CLASSES = {
    draft: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    published: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    inactive: 'bg-gray-100 text-gray-700 ring-gray-600/20',
};

export function getSafeHexColor(value, fallback = DEFAULT_CHATBOT_COLOR) {
    if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
        return value.trim().toUpperCase();
    }

    return fallback;
}
