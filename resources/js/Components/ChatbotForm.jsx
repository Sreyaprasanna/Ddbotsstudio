import ChatbotPreviewCard from '@/Components/ChatbotPreviewCard';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { PRESET_CHATBOT_COLORS, getSafeHexColor } from '@/lib/chatbot';
import { Link } from '@inertiajs/react';

export default function ChatbotForm({
    title,
    description,
    headerExtra = null,
    data,
    setData,
    errors,
    processing,
    onSubmit,
    cancelHref,
    submitLabel,
    submittingLabel,
    previewFallbackName,
    previewAvatar = null,
    previewSubtitle = 'Updates live as you configure',
}) {
    const pickerColor = getSafeHexColor(data.primary_color);

    return (
        <div className="grid gap-8 lg:grid-cols-5">
            {/* Form */}
            <div className="lg:col-span-3">
                <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm sm:p-8">
                    <header className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                {title}
                            </h3>
                            <p className="mt-1 text-sm text-gray-600">
                                {description}
                            </p>
                        </div>

                        {headerExtra}
                    </header>

                    <form onSubmit={onSubmit} className="mt-6 space-y-6">
                        <div>
                            <InputLabel htmlFor="name" value="Chatbot Name *" />

                            <TextInput
                                id="name"
                                name="name"
                                value={data.name}
                                className="mt-1 block w-full"
                                placeholder={`e.g. ${previewFallbackName}`}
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
                                        setData('primary_color', e.target.value)
                                    }
                                    required
                                />

                                <div className="flex flex-wrap items-center gap-2">
                                    {PRESET_CHATBOT_COLORS.map((preset) => {
                                        const selected =
                                            pickerColor === preset.hex;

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
                                                    backgroundColor: preset.hex,
                                                }}
                                            />
                                        );
                                    })}
                                </div>
                            </div>

                            <p className="mt-1.5 text-xs text-gray-500">
                                Use a 6-digit hex color code (for example,
                                #4F46E5).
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
                                    {data.welcome_message.length} / 1000
                                </span>
                            </div>

                            <textarea
                                id="welcome_message"
                                name="welcome_message"
                                rows={3}
                                maxLength={1000}
                                required
                                value={data.welcome_message}
                                placeholder="Hi there! Welcome — how can I help you today?"
                                onChange={(e) =>
                                    setData('welcome_message', e.target.value)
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
                                    {data.fallback_message.length} / 1000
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
                                    setData('fallback_message', e.target.value)
                                }
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />

                            <p className="mt-1 text-xs text-gray-500">
                                Displayed when the chatbot does not recognize a
                                visitor&apos;s question.
                            </p>

                            <InputError
                                message={errors.fallback_message}
                                className="mt-2"
                            />
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-6">
                            <Link
                                href={cancelHref}
                                className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                                Cancel
                            </Link>

                            <PrimaryButton disabled={processing}>
                                {processing ? submittingLabel : submitLabel}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>

            {/* Live Preview */}
            <div className="lg:col-span-2">
                <div className="lg:sticky lg:top-24">
                    <ChatbotPreviewCard
                        name={data.name || previewFallbackName}
                        welcomeMessage={data.welcome_message}
                        fallbackMessage={data.fallback_message}
                        primaryColor={data.primary_color}
                        avatar={previewAvatar}
                        subtitle={previewSubtitle}
                    />
                </div>
            </div>
        </div>
    );
}
