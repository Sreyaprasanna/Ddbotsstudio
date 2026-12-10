import { getSafeHexColor } from '@/lib/chatbot';
import { getCompanyInitials } from '@/lib/company';
import { useCallback, useEffect, useRef, useState } from 'react';

function getCookieValue(name) {
    if (typeof document === 'undefined') {
        return null;
    }

    const prefix = `${name}=`;
    const parts = document.cookie.split(';');

    for (const part of parts) {
        const trimmed = part.trim();

        if (trimmed.startsWith(prefix)) {
            return decodeURIComponent(trimmed.slice(prefix.length));
        }
    }

    return null;
}

function getCsrfHeaders() {
    const xsrfToken = getCookieValue('XSRF-TOKEN');
    const metaToken =
        typeof document !== 'undefined'
            ? document
                  .querySelector('meta[name="csrf-token"]')
                  ?.getAttribute('content')
            : null;

    const headers = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    };

    if (xsrfToken) {
        headers['X-XSRF-TOKEN'] = xsrfToken;
    } else if (metaToken) {
        headers['X-CSRF-TOKEN'] = metaToken;
    }

    return headers;
}

async function publicWidgetRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: 'omit',
        cache: 'no-store',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...(options.headers ?? {}),
        },
    });

    if (!response.ok) {
        throw new Error(`Request failed (${response.status}).`);
    }

    return response.json();
}

export default function ChatbotWidget({
    chatbot,
    menuUrl,
    selectUrl,
    mode = 'embedded',
    defaultOpen = true,
    publicMode = false,
    onResponse = null,
}) {
    const accentColor = getSafeHexColor(chatbot?.primary_color);
    const botName = chatbot?.name?.trim() || 'Chatbot Assistant';

    const [isOpen, setIsOpen] = useState(defaultOpen);
    const [messages, setMessages] = useState([]);
    const [options, setOptions] = useState([]);
    const [historyStack, setHistoryStack] = useState([]);
    const [isLoadingMenu, setIsLoadingMenu] = useState(true);
    const [isSelecting, setIsSelecting] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);

    const messagesContainerRef = useRef(null);
    const messageCounterRef = useRef(0);
    const onResponseRef = useRef(onResponse);
    onResponseRef.current = onResponse;

    const nextMessageId = () => {
        messageCounterRef.current += 1;

        return `msg-${messageCounterRef.current}`;
    };

    const loadMainMenu = useCallback(async () => {
        setIsLoadingMenu(true);
        setErrorMessage(null);

        try {
            let payload;

            if (publicMode) {
                payload = await publicWidgetRequest(menuUrl);
            } else {
                const response = await fetch(menuUrl, {
                    method: 'GET',
                    credentials: 'same-origin',
                    headers: getCsrfHeaders(),
                });

                if (!response.ok) {
                    throw new Error(
                        `Unable to load menu (${response.status}).`,
                    );
                }

                payload = await response.json();
            }

            const welcomeText =
                payload.answer ||
                chatbot?.welcome_message ||
                'Hi there! How can we help you today?';

            setMessages([
                {
                    id: nextMessageId(),
                    sender: 'bot',
                    text: welcomeText,
                },
            ]);
            setOptions(Array.isArray(payload.options) ? payload.options : []);
            setHistoryStack([]);

            onResponseRef.current?.({
                endpoint: 'GET /menu',
                ...payload,
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'Failed to load chatbot menu.',
            );
        } finally {
            setIsLoadingMenu(false);
        }
    }, [menuUrl, chatbot?.welcome_message, publicMode]);

    useEffect(() => {
        loadMainMenu();
    }, [loadMainMenu]);

    useEffect(() => {
        const container = messagesContainerRef.current;

        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, [messages, options, isSelecting]);

    const handleSelectOption = async (option) => {
        if (isSelecting || isLoadingMenu) {
            return;
        }

        const previousOptions = options;
        setErrorMessage(null);
        setIsSelecting(true);
        setMessages((prev) => [
            ...prev,
            {
                id: nextMessageId(),
                sender: 'user',
                text: option.question,
            },
        ]);

        try {
            let payload;

            if (publicMode) {
                payload = await publicWidgetRequest(selectUrl, {
                    method: 'POST',
                    body: JSON.stringify({
                        faq_id: option.id,
                    }),
                });
            } else {
                const response = await fetch(selectUrl, {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        ...getCsrfHeaders(),
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ faq_id: option.id }),
                });

                if (!response.ok) {
                    throw new Error(
                        `Unable to load response (${response.status}).`,
                    );
                }

                payload = await response.json();
            }

            const nextOptions = Array.isArray(payload.options)
                ? payload.options
                : [];

            setHistoryStack((prev) => [
                ...prev,
                {
                    label: option.question,
                    options: previousOptions,
                },
            ]);

            if (payload.answer) {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: nextMessageId(),
                        sender: 'bot',
                        text: payload.answer,
                    },
                ]);
            } else if (nextOptions.length > 0) {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: nextMessageId(),
                        sender: 'bot',
                        text: `Please choose an option under "${option.question}":`,
                    },
                ]);
            }

            setOptions(nextOptions);

            onResponseRef.current?.({
                endpoint: 'POST /select',
                selected_question: option.question,
                ...payload,
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'Failed to process selection.',
            );
        } finally {
            setIsSelecting(false);
        }
    };

    const handleBackStep = () => {
        if (historyStack.length === 0 || isSelecting) {
            return;
        }

        const previous = historyStack[historyStack.length - 1];
        setHistoryStack((prev) => prev.slice(0, -1));
        setOptions(previous.options);
        setErrorMessage(null);
    };

    const panelContainerClass =
        publicMode && mode === 'embedded'
            ? 'flex h-full w-full flex-col overflow-hidden bg-white'
            : 'flex h-[520px] w-full flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-xl';

    const widgetPanel = (
        <div className={panelContainerClass}>
            {/* Header */}
            <div
                className="flex items-center justify-between gap-3 px-4 py-3.5 text-white"
                style={{ backgroundColor: accentColor }}
            >
                <div className="flex min-w-0 items-center gap-3">
                    {chatbot?.avatar ? (
                        <img
                            src={chatbot.avatar}
                            alt={`${botName} avatar`}
                            className="h-9 w-9 shrink-0 rounded-full border border-white/30 object-cover"
                        />
                    ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white ring-1 ring-white/30">
                            {getCompanyInitials(botName)}
                        </div>
                    )}

                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold leading-tight">
                            {botName}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/90">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                            <span>
                                {publicMode ? 'Online' : 'Interactive Preview'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                    <button
                        type="button"
                        onClick={loadMainMenu}
                        disabled={isLoadingMenu || isSelecting}
                        title="Restart conversation"
                        aria-label="Restart conversation"
                        className="rounded-lg p-1.5 text-white/85 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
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
                                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                            />
                        </svg>
                    </button>

                    {mode === 'floating' && (
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            title="Minimize widget"
                            aria-label="Minimize widget"
                            className="rounded-lg p-1.5 text-white/85 transition hover:bg-white/15 hover:text-white"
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
                                    d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                                />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {/* Conversation Feed */}
            <div
                ref={messagesContainerRef}
                className="flex-1 space-y-3 overflow-y-auto bg-gray-50/60 p-4 text-sm"
            >
                {isLoadingMenu ? (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400" />
                        <span>Loading main menu...</span>
                    </div>
                ) : (
                    messages.map((message) =>
                        message.sender === 'user' ? (
                            <div key={message.id} className="flex justify-end">
                                <div
                                    className="max-w-[82%] rounded-2xl rounded-br-sm px-3.5 py-2 text-white shadow-sm"
                                    style={{ backgroundColor: accentColor }}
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
                                    style={{ backgroundColor: accentColor }}
                                >
                                    {getCompanyInitials(botName)}
                                </div>
                                <div className="max-w-[84%] rounded-2xl rounded-bl-sm border border-gray-200/80 bg-white px-3.5 py-2.5 text-gray-700 shadow-sm">
                                    <p className="whitespace-pre-line break-words">
                                        {message.text}
                                    </p>
                                </div>
                            </div>
                        ),
                    )
                )}

                {isSelecting && (
                    <div className="flex items-end gap-2">
                        <div
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                            style={{ backgroundColor: accentColor }}
                        >
                            {getCompanyInitials(botName)}
                        </div>
                        <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-gray-200/80 bg-white px-3.5 py-2.5 shadow-sm">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:0.15s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:0.3s]" />
                        </div>
                    </div>
                )}

                {errorMessage && (
                    <div
                        role="alert"
                        className="flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                    >
                        <span>{errorMessage}</span>
                        <button
                            type="button"
                            onClick={loadMainMenu}
                            className="shrink-0 font-semibold underline hover:text-red-900"
                        >
                            Reload
                        </button>
                    </div>
                )}
            </div>

            {/* Interactive Options Footer */}
            <div className="border-t border-gray-200/80 bg-white p-3.5">
                {!isLoadingMenu && options.length > 0 && (
                    <div className="space-y-2">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
                            Select an option
                        </p>
                        <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto">
                            {options.map((option) => (
                                <button
                                    key={option.id}
                                    type="button"
                                    disabled={isSelecting}
                                    onClick={() => handleSelectOption(option)}
                                    className="rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    style={{
                                        borderColor: `${accentColor}45`,
                                        color: accentColor,
                                    }}
                                >
                                    {option.question}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {!isLoadingMenu && options.length === 0 && (
                    <p className="text-xs text-gray-500">
                        {historyStack.length === 0
                            ? 'No active root FAQs configured yet.'
                            : 'End of branch — go back or return to the main menu.'}
                    </p>
                )}

                {historyStack.length > 0 && (
                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5 text-xs">
                        <button
                            type="button"
                            disabled={isSelecting}
                            onClick={handleBackStep}
                            className="font-medium text-gray-600 transition hover:text-gray-900 disabled:opacity-50"
                        >
                            ← Previous Menu
                        </button>

                        <button
                            type="button"
                            disabled={isSelecting}
                            onClick={loadMainMenu}
                            className="font-semibold transition hover:underline disabled:opacity-50"
                            style={{ color: accentColor }}
                        >
                            Main Menu
                        </button>
                    </div>
                )}
            </div>
        </div>
    );

    if (mode === 'floating') {
        return (
            <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
                {isOpen && (
                    <div className="w-[340px] max-w-[calc(100vw-2rem)] sm:w-[380px]">
                        {widgetPanel}
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => setIsOpen((prev) => !prev)}
                    aria-label={isOpen ? 'Close chatbot' : 'Open chatbot'}
                    className="flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    style={{ backgroundColor: accentColor }}
                >
                    <svg
                        className="h-6 w-6"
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
                                isOpen
                                    ? 'M6 18L18 6M6 6l12 12'
                                    : 'M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z'
                            }
                        />
                    </svg>
                </button>
            </div>
        );
    }

    return widgetPanel;
}
