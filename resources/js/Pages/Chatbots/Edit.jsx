import ChatbotForm from '@/Components/ChatbotForm';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { CHATBOT_STATUS_CLASSES, getSafeHexColor } from '@/lib/chatbot';
import { formatLabel } from '@/lib/company';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ company, chatbot }) {
    const { data, setData, put, processing, errors } = useForm({
        name: chatbot.name ?? '',
        welcome_message: chatbot.welcome_message ?? '',
        fallback_message: chatbot.fallback_message ?? '',
        primary_color: getSafeHexColor(chatbot.primary_color),
    });

    const statusClass =
        CHATBOT_STATUS_CLASSES[chatbot.status] ??
        CHATBOT_STATUS_CLASSES.inactive;

    const submit = (e) => {
        e.preventDefault();

        put(route('companies.chatbots.update', company.id));
    };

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
                            <Link
                                href={route('companies.show', company.id)}
                                className="truncate transition hover:text-gray-800"
                            >
                                {company.name}
                            </Link>
                            <span aria-hidden="true">/</span>
                            <Link
                                href={route(
                                    'companies.chatbots.index',
                                    company.id,
                                )}
                                className="truncate transition hover:text-gray-800"
                            >
                                {chatbot.name}
                            </Link>
                            <span aria-hidden="true">/</span>
                            <span className="text-gray-800">Edit</span>
                        </nav>

                        <h2 className="mt-1 text-xl font-semibold leading-tight text-gray-800">
                            Edit Chatbot
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href={route('companies.chatbots.index', company.id)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Back to Chatbot
                        </Link>

                        <Link
                            href={route(
                                'companies.chatbot.preview.index',
                                company.id,
                            )}
                            className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-indigo-700 shadow-sm transition duration-150 ease-in-out hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Live Preview
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Edit ${chatbot.name} — ${company.name}`} />

            <div className="py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <ChatbotForm
                        title="Chatbot Settings"
                        description={
                            <>
                                Update the identity, brand color, and default
                                replies for{' '}
                                <span className="font-medium text-gray-800">
                                    {company.name}
                                </span>
                                .
                            </>
                        }
                        headerExtra={
                            <span
                                className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusClass}`}
                            >
                                {formatLabel(chatbot.status, 'Draft')}
                            </span>
                        }
                        data={data}
                        setData={setData}
                        errors={errors}
                        processing={processing}
                        onSubmit={submit}
                        cancelHref={route(
                            'companies.chatbots.index',
                            company.id,
                        )}
                        submitLabel="Save Changes"
                        submittingLabel="Saving..."
                        previewFallbackName={
                            chatbot.name || `${company.name} Assistant`
                        }
                        previewAvatar={chatbot.avatar}
                        previewSubtitle="Updates live as you edit"
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
