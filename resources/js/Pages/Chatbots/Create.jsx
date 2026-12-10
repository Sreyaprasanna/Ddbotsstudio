import ChatbotPreviewCard from '@/Components/ChatbotPreviewCard';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    DEFAULT_CHATBOT_COLOR,
    PRESET_CHATBOT_COLORS,
    getSafeHexColor,
} from '@/lib/chatbot';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create({ company }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        welcome_message: '',
        fallback_message: '',
        primary_color: DEFAULT_CHATBOT_COLOR,
    });

    const pickerColor = getSafeHexColor(data.primary_color);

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
                    <div className="grid gap-8 lg:grid-cols-5">
                        {/* Form */}
                        <div className="lg:col-span-3">
                            <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm sm:p-8">
                                <header>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        Chatbot Configuration
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-600">
                                        Create the chatbot assistant for{' '}
                                        <span className="font-medium text-gray-800">
                                            {company.name}
                                        </span>
                                        . New chatbots start in draft mode.
                                    </p>
                                </header>

                                <form
                                    onSubmit={submit}
                                    className="mt-6 space-y-6"
                                >
                                    <div>
                                        <InputLabel
                                            htmlFor="name"
                                            value="Chatbot Name *"
                                        />

                                        <TextInput
                                            id="name"
                                            name="name"
                                            value={data.name}
                                            className="mt-1 block w-full"
                                            placeholder={`e.g. ${company.name} Assistant`}
                                            maxLength={100}
                                            isFocused={true}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            required
                                        />

                                        <InputError
                                            message={errors.name}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="primary_color"
                                            value="Primary Brand Color *"
                                        />

                                        <div className="mt-2 flex flex-wrap items-center gap-3">
                                            <input
                                                type="color"
                                                aria-label="Pick brand color"
                                                value={pickerColor}
                                                onChange={(e) =>
                                                    setData(
                                                        'primary_color',
                                                        e.target.value.toUpperCase(),
                                                    )
                                                }
                                                className="h-10 w-12 cursor-pointer rounded-md border border-gray-300 bg-white p-1"
                                            />

                                            <TextInput
                                                id="primary_color"
                                                name="primary_color"
                                                value={data.primary_color}
                                                className="w-32 font-mono text-sm uppercase"
                                                placeholder="#4F46E5"
                                                maxLength={7}
                                                pattern="^#[0-9a-fA-F]{6}$"
                                                onChange={(e) =>
                                                    setData(
                                                        'primary_color',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />

                                            <div className="flex flex-wrap items-center gap-2">
                                                {PRESET_CHATBOT_COLORS.map(
                                                    (preset) => {
                                                        const selected =
                                                            pickerColor ===
                                                            preset.hex;

                                                        return (
                                                            <button
                                                                key={preset.hex}
                                                                type="button"
                                                                title={`${preset.label} (${preset.hex})`}
                                                                aria-label={`Select ${preset.label} color`}
                                                                onClick={() =>
                                                                    setData(
                                                                        'primary_color',
                                                                        preset.hex,
                                                                    )
                                                                }
                                                                className={`h-7 w-7 rounded-full border border-black/10 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                                                                    selected
                                                                        ? 'scale-110 ring-2 ring-gray-900 ring-offset-2'
                                                                        : 'hover:scale-105'
                                                                }`}
                                                                style={{
                                                                    backgroundColor:
                                                                        preset.hex,
                                                                }}
                                                            />
                                                        );
                                                    },
                                                )}
                                            </div>
                                        </div>

                                        <p className="mt-1.5 text-xs text-gray-500">
                                            Use a 6-digit hex color code (for
                                            example, #4F46E5).
                                        </p>

                                        <InputError
                                            message={errors.primary_color}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between">
                                            <InputLabel
                                                htmlFor="welcome_message"
                                                value="Welcome Message *"
                                            />
                                            <span className="text-xs text-gray-400">
                                                {data.welcome_message.length} /
                                                1000
                                            </span>
                                        </div>

                                        <textarea
                                            id="welcome_message"
                                            name="welcome_message"
                                            rows={3}
                                            maxLength={1000}
                                            required
                                            value={data.welcome_message}
                                            placeholder={`Hi there! Welcome to ${company.name}. How can I help you today?`}
                                            onChange={(e) =>
                                                setData(
                                                    'welcome_message',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />

                                        <InputError
                                            message={errors.welcome_message}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between">
                                            <InputLabel
                                                htmlFor="fallback_message"
                                                value="Fallback Message *"
                                            />
                                            <span className="text-xs text-gray-400">
                                                {data.fallback_message.length} /
                                                1000
                                            </span>
                                        </div>

                                        <textarea
                                            id="fallback_message"
                                            name="fallback_message"
                                            rows={3}
                                            maxLength={1000}
                                            required
                                            value={data.fallback_message}
                                            placeholder="Sorry, I didn't quite catch that. Please choose one of our menu topics or leave your contact details."
                                            onChange={(e) =>
                                                setData(
                                                    'fallback_message',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />

                                        <p className="mt-1 text-xs text-gray-500">
                                            Displayed when the chatbot does not
                                            recognize a visitor&apos;s question.
                                        </p>

                                        <InputError
                                            message={errors.fallback_message}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-6">
                                        <Link
                                            href={route(
                                                'companies.chatbots.index',
                                                company.id,
                                            )}
                                            className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                        >
                                            Cancel
                                        </Link>

                                        <PrimaryButton disabled={processing}>
                                            {processing
                                                ? 'Creating...'
                                                : 'Create Chatbot'}
                                        </PrimaryButton>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Live Preview */}
                        <div className="lg:col-span-2">
                            <div className="lg:sticky lg:top-24">
                                <ChatbotPreviewCard
                                    name={
                                        data.name ||
                                        `${company.name} Assistant`
                                    }
                                    welcomeMessage={data.welcome_message}
                                    fallbackMessage={data.fallback_message}
                                    primaryColor={data.primary_color}
                                    subtitle="Updates live as you configure"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
