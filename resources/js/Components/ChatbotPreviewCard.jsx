import { getSafeHexColor } from '@/lib/chatbot';
import { getCompanyInitials } from '@/lib/company';
import { useState } from 'react';

export default function ChatbotPreviewCard({
    name,
    welcomeMessage,
    fallbackMessage,
    primaryColor,
    avatar = null,
    interactive = false,
    subtitle = 'Live widget preview',
}) {
    const accentColor = getSafeHexColor(primaryColor);
    const displayName = name?.trim() || 'Company Assistant';
    const displayWelcome =
        welcomeMessage?.trim() ||
        'Hi there! Welcome — how can we help you today?';
    const displayFallback =
        fallbackMessage?.trim() ||
        "Thanks for your message! We'll route you to the right answer shortly.";

    const [testInput, setTestInput] = useState('');
    const [messages, setMessages] = useState([]);

    const handleSend = (e) => {
        e.preventDefault();

        const trimmed = testInput.trim();

        if (!trimmed || !interactive) {
            return;
        }

        setMessages((prev) => [
            ...prev,
            { id: `${Date.now()}-u`, sender: 'user', text: trimmed },
            { id: `${Date.now()}-b`, sender: 'bot', text: displayFallback },
        ]);
        setTestInput('');
    };

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
                <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                        Widget Preview
                    </h3>
                    <p className="text-xs text-gray-500">{subtitle}</p>
                </div>

                {interactive && messages.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setMessages([])}
                        className="text-xs font-medium text-gray-500 transition hover:text-gray-800"
                    >
                        Reset chat
                    </button>
                )}
            </div>

            <div className="bg-gray-50/70 p-4 sm:p-5">
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md">
                    {/* Widget Header */}
                    <div
                        className="flex items-center gap-3 px-4 py-3.5 text-white"
                        style={{ backgroundColor: accentColor }}
                    >
                        {avatar ? (
                            <img
                                src={avatar}
                                alt={`${displayName} avatar`}
                                className="h-9 w-9 shrink-0 rounded-full border border-white/30 object-cover"
                            />
                        ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white ring-1 ring-white/30">
                                {getCompanyInitials(displayName)}
                            </div>
                        )}

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold leading-tight">
                                {displayName}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/85">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                                <span>Online</span>
                            </div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="max-h-72 space-y-3 overflow-y-auto bg-gray-50/50 p-4 text-sm">
                        <div className="flex items-end gap-2">
                            <div
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                                style={{ backgroundColor: accentColor }}
                            >
                                {getCompanyInitials(displayName)}
                            </div>
                            <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-gray-200/80 bg-white px-3.5 py-2.5 text-gray-700 shadow-sm">
                                <p className="whitespace-pre-line break-words">
                                    {displayWelcome}
                                </p>
                            </div>
                        </div>

                        {!interactive && (
                            <>
                                <div className="flex justify-end">
                                    <div
                                        className="max-w-[80%] rounded-2xl rounded-br-sm px-3.5 py-2 text-white shadow-sm"
                                        style={{ backgroundColor: accentColor }}
                                    >
                                        Can I check your pricing?
                                    </div>
                                </div>

                                <div className="flex items-end gap-2">
                                    <div
                                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                                        style={{ backgroundColor: accentColor }}
                                    >
                                        {getCompanyInitials(displayName)}
                                    </div>
                                    <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-gray-200/80 bg-white px-3.5 py-2.5 text-gray-700 shadow-sm">
                                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                            Fallback reply
                                        </p>
                                        <p className="whitespace-pre-line break-words">
                                            {displayFallback}
                                        </p>
                                    </div>
                                </div>
                            </>
                        )}

                        {interactive &&
                            messages.map((message) =>
                                message.sender === 'user' ? (
                                    <div
                                        key={message.id}
                                        className="flex justify-end"
                                    >
                                        <div
                                            className="max-w-[80%] rounded-2xl rounded-br-sm px-3.5 py-2 text-white shadow-sm"
                                            style={{
                                                backgroundColor: accentColor,
                                            }}
                                        >
                                            <p className="whitespace-pre-line break-words">
                                                {message.text}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        key={message.id}
                                        className="flex items-end gap-2"
                                    >
                                        <div
                                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                                            style={{
                                                backgroundColor: accentColor,
                                            }}
                                        >
                                            {getCompanyInitials(displayName)}
                                        </div>
                                        <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-gray-200/80 bg-white px-3.5 py-2.5 text-gray-700 shadow-sm">
                                            <p className="whitespace-pre-line break-words">
                                                {message.text}
                                            </p>
                                        </div>
                                    </div>
                                ),
                            )}
                    </div>

                    {/* Composer */}
                    {interactive ? (
                        <form
                            onSubmit={handleSend}
                            className="flex items-center gap-2 border-t border-gray-100 bg-white px-3 py-2.5"
                        >
                            <label
                                htmlFor="chatbot-preview-input"
                                className="sr-only"
                            >
                                Test chatbot message
                            </label>
                            <input
                                id="chatbot-preview-input"
                                type="text"
                                value={testInput}
                                onChange={(e) => setTestInput(e.target.value)}
                                placeholder="Type a message to test fallback..."
                                className="block w-full rounded-lg border-gray-200 text-xs text-gray-800 placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <button
                                type="submit"
                                disabled={!testInput.trim()}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white transition disabled:opacity-40"
                                style={{ backgroundColor: accentColor }}
                                aria-label="Send test message"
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
                                        d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                                    />
                                </svg>
                            </button>
                        </form>
                    ) : (
                        <div className="flex items-center justify-between border-t border-gray-100 bg-white px-4 py-2.5 text-xs text-gray-400">
                            <span>Ask a question...</span>
                            <span
                                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-white"
                                style={{ backgroundColor: accentColor }}
                                aria-hidden="true"
                            >
                                →
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
