import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        website: '',
        description: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('companies.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Create Company
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Set up a new company profile and workspace.
                        </p>
                    </div>

                    <Link
                        href={route('companies.index')}
                        className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        Back to Companies
                    </Link>
                </div>
            }
        >
            <Head title="Create Company" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg sm:p-8">
                        <header>
                            <h3 className="text-lg font-medium text-gray-900">
                                Company Information
                            </h3>
                            <p className="mt-1 text-sm text-gray-600">
                                Enter your company details below. You will
                                automatically be assigned as the owner.
                            </p>
                        </header>

                        <form onSubmit={submit} className="mt-6 space-y-6">
                            <div>
                                <InputLabel
                                    htmlFor="name"
                                    value="Company Name *"
                                />

                                <TextInput
                                    id="name"
                                    name="name"
                                    value={data.name}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. Acme Studio"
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

                            <div className="grid gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="email"
                                        value="Contact Email"
                                    />

                                    <TextInput
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={data.email}
                                        className="mt-1 block w-full"
                                        placeholder="contact@example.com"
                                        maxLength={255}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                    />

                                    <InputError
                                        message={errors.email}
                                        className="mt-2"
                                    />
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="website"
                                        value="Website"
                                    />

                                    <TextInput
                                        id="website"
                                        type="url"
                                        name="website"
                                        value={data.website}
                                        className="mt-1 block w-full"
                                        placeholder="https://example.com"
                                        maxLength={255}
                                        onChange={(e) =>
                                            setData('website', e.target.value)
                                        }
                                    />

                                    <p className="mt-1 text-xs text-gray-500">
                                        Include http:// or https://
                                    </p>

                                    <InputError
                                        message={errors.website}
                                        className="mt-2"
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between">
                                    <InputLabel
                                        htmlFor="description"
                                        value="Description"
                                    />
                                    <span className="text-xs text-gray-400">
                                        {data.description.length} / 2000
                                    </span>
                                </div>

                                <textarea
                                    id="description"
                                    name="description"
                                    rows={4}
                                    maxLength={2000}
                                    value={data.description}
                                    placeholder="Briefly describe what your company does..."
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />

                                <InputError
                                    message={errors.description}
                                    className="mt-2"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-6">
                                <Link
                                    href={route('companies.index')}
                                    className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                >
                                    Cancel
                                </Link>

                                <PrimaryButton disabled={processing}>
                                    {processing
                                        ? 'Creating...'
                                        : 'Create Company'}
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
