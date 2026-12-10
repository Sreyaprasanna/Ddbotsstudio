import ChatbotForm from '@/Components/ChatbotForm';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { DEFAULT_CHATBOT_COLOR } from '@/lib/chatbot';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create({ company }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        welcome_message: '',
        fallback_message: '',
        primary_color: DEFAULT_CHATBOT_COLOR,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('companies.chatbots.store', company.id));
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
                                className="transition hover:text-gray-800"
                            >
                                Chatbot
                            </Link>
                            <span aria-hidden="true">/</span>
                            <span className="text-gray-800">Create</span>
                        </nav>

                        <h2 className="mt-1 text-xl font-semibold leading-tight text-gray-800">
                            Create Chatbot
                        </h2>
                    </div>

                    <Link
                        href={route('companies.chatbots.index', company.id)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        Back to Chatbot
                    </Link>
                </div>
            }
        >
            <Head title={`Create Chatbot — ${company.name}`} />

            <div className="py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <ChatbotForm
                        title="Chatbot Configuration"
                        description={
                            <>
                                Create the chatbot assistant for{' '}
                                <span className="font-medium text-gray-800">
                                    {company.name}
                                </span>
                                . New chatbots start in draft mode.
                            </>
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
                        submitLabel="Create Chatbot"
                        submittingLabel="Creating..."
                        previewFallbackName={`${company.name} Assistant`}
                        previewSubtitle="Updates live as you configure"
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
