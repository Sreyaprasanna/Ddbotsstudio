import { Link, useForm } from '@inertiajs/react';

export default function ChatbotPublishActions({
    company,
    chatbot,
    canManage,
}) {
    const { patch, processing, errors, clearErrors } = useForm({});

    if (!chatbot || !canManage) {
        return null;
    }

    const isPublished = chatbot.status === 'published';

    const handlePublish = () => {
        clearErrors();

        patch(route('companies.chatbots.publish', company.id), {
            preserveScroll: true,
        });
    };

    const handleUnpublish = () => {
        clearErrors();

        patch(route('companies.chatbots.unpublish', company.id), {
            preserveScroll: true,
        });
    };

    return (
        <div className="flex flex-col items-start gap-2 sm:items-end">
            {isPublished ? (
                <button
                    type="button"
                    disabled={processing}
                    onClick={handleUnpublish}
                    className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 shadow-sm transition duration-150 ease-in-out hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50"
                >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    {processing ? 'Unpublishing...' : 'Unpublish'}
                </button>
            ) : (
                <button
                    type="button"
                    disabled={processing}
                    onClick={handlePublish}
                    className="inline-flex items-center gap-1.5 rounded-md border border-transparent bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition duration-150 ease-in-out hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50"
                >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-200" />
                    {processing ? 'Publishing...' : 'Publish Chatbot'}
                </button>
            )}

            {errors.publish && (
                <div
                    role="alert"
                    className="flex flex-wrap items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                    <span>{errors.publish}</span>
                    <Link
                        href={route('companies.faqs.index', company.id)}
                        className="font-semibold underline hover:text-red-900"
                    >
                        Manage FAQs →
                    </Link>
                </div>
            )}
        </div>
    );
}
