import Checkbox from '@/Components/Checkbox';
import DangerButton from '@/Components/DangerButton';
import FlashBanner from '@/Components/FlashBanner';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    FAQ_TYPE_META,
    MAX_FAQ_DEPTH,
    buildFaqTree,
    filterFaqTree,
} from '@/lib/faq';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

function FaqFormModal({
    show,
    companyId,
    editingFaq,
    parentNode,
    defaultSortOrder,
    onClose,
}) {
    const isEditing = Boolean(editingFaq);
    const hasChildren = Boolean(editingFaq?.children?.length);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        transform,
    } = useForm({
        parent_id: null,
        question: '',
        type: 'answer',
        answer: '',
        sort_order: 0,
        is_active: true,
    });

    useEffect(() => {
        if (!show) {
            return;
        }

        clearErrors();

        if (editingFaq) {
            setData({
                parent_id: editingFaq.parent_id ?? null,
                question: editingFaq.question ?? '',
                type: editingFaq.type ?? 'answer',
                answer: editingFaq.answer ?? '',
                sort_order: editingFaq.sort_order ?? 0,
                is_active: Boolean(editingFaq.is_active),
            });
        } else {
            setData({
                parent_id: parentNode?.id ?? null,
                question: '',
                type: 'answer',
                answer: '',
                sort_order: defaultSortOrder ?? 0,
                is_active: true,
            });
        }
    }, [show, editingFaq, parentNode, defaultSortOrder]);

    const handleSubmit = (e) => {
        e.preventDefault();

        transform((formData) => ({
            ...formData,
            answer: formData.type === 'menu' ? null : formData.answer,
            sort_order: Number.parseInt(formData.sort_order, 10) || 0,
        }));

        if (isEditing) {
            patch(
                route('companies.faqs.update', {
                    company: companyId,
                    faq: editingFaq.id,
                }),
                {
                    preserveScroll: true,
                    onSuccess: () => onClose(),
                },
            );
        } else {
            post(route('companies.faqs.store', companyId), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        }
    };

    const requiresAnswer = data.type === 'answer' || data.type === 'hybrid';

    return (
        <Modal show={show} maxWidth="2xl" onClose={onClose}>
            <form onSubmit={handleSubmit} className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            {isEditing
                                ? 'Edit FAQ Item'
                                : parentNode
                                  ? 'Add Child FAQ'
                                  : 'Add Root FAQ'}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            {isEditing
                                ? 'Update the question, reply behavior, or ordering.'
                                : parentNode
                                  ? `Adding nested option under "${parentNode.question}" (Level ${parentNode.depth + 1} of ${MAX_FAQ_DEPTH}).`
                                  : 'Add a top-level question or menu item for visitors.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        aria-label="Close modal"
                    >
                        <svg
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                <div className="mt-6 space-y-5">
                    {errors.parent_id && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                            {errors.parent_id}
                        </div>
                    )}

                    <div>
                        <InputLabel
                            htmlFor="faq-question"
                            value="Question / Menu Label *"
                        />
                        <TextInput
                            id="faq-question"
                            name="question"
                            value={data.question}
                            className="mt-1 block w-full"
                            placeholder="e.g. Pricing & Plans"
                            maxLength={255}
                            isFocused={true}
                            onChange={(e) =>
                                setData('question', e.target.value)
                            }
                            required
                        />
                        <InputError
                            message={errors.question}
                            className="mt-2"
                        />
                    </div>

                    <div>
                        <InputLabel value="Node Type *" />
                        <div className="mt-2 grid gap-3 sm:grid-cols-3">
                            {Object.entries(FAQ_TYPE_META).map(
                                ([typeKey, meta]) => {
                                    const disabled =
                                        typeKey === 'answer' && hasChildren;
                                    const selected = data.type === typeKey;

                                    return (
                                        <button
                                            key={typeKey}
                                            type="button"
                                            disabled={disabled}
                                            onClick={() =>
                                                setData('type', typeKey)
                                            }
                                            className={`rounded-lg border p-3 text-left transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                                selected
                                                    ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600'
                                                    : 'border-gray-200 bg-white hover:border-gray-300'
                                            } ${
                                                disabled
                                                    ? 'cursor-not-allowed opacity-50'
                                                    : ''
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-sm font-semibold text-gray-900">
                                                    {meta.label}
                                                </span>
                                                <span
                                                    className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${meta.badgeClass}`}
                                                >
                                                    {typeKey}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs text-gray-500">
                                                {meta.description}
                                            </p>
                                        </button>
                                    );
                                },
                            )}
                        </div>
                        {hasChildren && (
                            <p className="mt-1.5 text-xs text-amber-700">
                                Answer-only is disabled while this FAQ has child
                                items.
                            </p>
                        )}
                        <InputError message={errors.type} className="mt-2" />
                    </div>

                    {requiresAnswer && (
                        <div>
                            <div className="flex items-center justify-between">
                                <InputLabel
                                    htmlFor="faq-answer"
                                    value="Answer Text *"
                                />
                                <span className="text-xs text-gray-400">
                                    {data.answer.length} / 5000
                                </span>
                            </div>
                            <textarea
                                id="faq-answer"
                                name="answer"
                                rows={4}
                                maxLength={5000}
                                required={requiresAnswer}
                                value={data.answer}
                                placeholder="Write the response shown to visitors when they select this option..."
                                onChange={(e) =>
                                    setData('answer', e.target.value)
                                }
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <InputError
                                message={errors.answer}
                                className="mt-2"
                            />
                        </div>
                    )}

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <InputLabel
                                htmlFor="faq-sort-order"
                                value="Sort Order *"
                            />
                            <TextInput
                                id="faq-sort-order"
                                name="sort_order"
                                type="number"
                                min={0}
                                max={100000}
                                value={data.sort_order}
                                className="mt-1 block w-full"
                                onChange={(e) =>
                                    setData('sort_order', e.target.value)
                                }
                                required
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Lower numbers appear first (0 – 100,000).
                            </p>
                            <InputError
                                message={errors.sort_order}
                                className="mt-2"
                            />
                        </div>

                        <div className="flex items-start pt-6">
                            <label className="flex cursor-pointer items-start gap-3">
                                <Checkbox
                                    checked={data.is_active}
                                    onChange={(e) =>
                                        setData('is_active', e.target.checked)
                                    }
                                    className="mt-0.5"
                                />
                                <span>
                                    <span className="block text-sm font-medium text-gray-800">
                                        Active in chatbot
                                    </span>
                                    <span className="block text-xs text-gray-500">
                                        Inactive items stay saved as hidden
                                        drafts.
                                    </span>
                                </span>
                            </label>
                            <InputError
                                message={errors.is_active}
                                className="mt-2"
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
                    <SecondaryButton onClick={onClose} disabled={processing}>
                        Cancel
                    </SecondaryButton>

                    <PrimaryButton disabled={processing}>
                        {processing
                            ? isEditing
                                ? 'Saving...'
                                : 'Creating...'
                            : isEditing
                              ? 'Save Changes'
                              : 'Create FAQ'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

function FaqDeleteModal({ faq, companyId, onClose }) {
    const {
        delete: destroy,
        processing,
        errors,
        clearErrors,
    } = useForm({});

    useEffect(() => {
        if (faq) {
            clearErrors();
        }
    }, [faq]);

    const hasChildren = Boolean(faq?.children?.length);

    const handleDelete = (e) => {
        e.preventDefault();

        if (!faq || hasChildren) {
            return;
        }

        destroy(
            route('companies.faqs.destroy', {
                company: companyId,
                faq: faq.id,
            }),
            {
                preserveScroll: true,
                onSuccess: () => onClose(),
            },
        );
    };

    return (
        <Modal show={Boolean(faq)} maxWidth="md" onClose={onClose}>
            <form onSubmit={handleDelete} className="p-6">
                <h3 className="text-lg font-semibold text-gray-900">
                    Delete FAQ
                </h3>

                <p className="mt-2 text-sm text-gray-600">
                    Are you sure you want to delete{' '}
                    <span className="font-semibold text-gray-900">
                        &ldquo;{faq?.question}&rdquo;
                    </span>
                    ? This action cannot be undone.
                </p>

                {hasChildren && (
                    <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                        This node has {faq.children.length} child{' '}
                        {faq.children.length === 1 ? 'FAQ' : 'FAQs'}. Delete
                        child FAQs before deleting this parent.
                    </div>
                )}

                {errors.faq && (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {errors.faq}
                    </div>
                )}

                <div className="mt-6 flex items-center justify-end gap-3">
                    <SecondaryButton onClick={onClose} disabled={processing}>
                        Cancel
                    </SecondaryButton>

                    <DangerButton disabled={processing || hasChildren}>
                        {processing ? 'Deleting...' : 'Delete FAQ'}
                    </DangerButton>
                </div>
            </form>
        </Modal>
    );
}

function FaqTreeNode({
    node,
    canManage,
    forceExpanded,
    collapsedIds,
    togglingId,
    onToggleCollapse,
    onToggleActive,
    onAddChild,
    onEdit,
    onDelete,
}) {
    const hasChildren = node.children.length > 0;
    const isCollapsed = !forceExpanded && Boolean(collapsedIds[node.id]);
    const typeMeta = FAQ_TYPE_META[node.type] ?? FAQ_TYPE_META.answer;
    const canAddChild = node.type !== 'answer' && node.depth < MAX_FAQ_DEPTH;
    const atMaxDepth = node.type !== 'answer' && node.depth >= MAX_FAQ_DEPTH;

    return (
        <div className="space-y-3">
            <div
                className={`rounded-xl border bg-white p-4 shadow-sm transition ${
                    node.is_active
                        ? 'border-gray-200/80 hover:border-gray-300'
                        : 'border-dashed border-gray-300 bg-gray-50/70'
                }`}
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                        {hasChildren ? (
                            <button
                                type="button"
                                onClick={() => onToggleCollapse(node.id)}
                                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                                aria-label={
                                    isCollapsed
                                        ? `Expand ${node.question}`
                                        : `Collapse ${node.question}`
                                }
                            >
                                <svg
                                    className={`h-3.5 w-3.5 transition-transform ${
                                        isCollapsed ? '' : 'rotate-90'
                                    }`}
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="2.5"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M8.25 4.5l7.5 7.5-7.5 7.5"
                                    />
                                </svg>
                            </button>
                        ) : (
                            <span
                                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gray-300"
                                aria-hidden="true"
                            />
                        )}

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3
                                    className={`text-sm font-semibold sm:text-base ${
                                        node.is_active
                                            ? 'text-gray-900'
                                            : 'text-gray-500'
                                    }`}
                                >
                                    {node.question}
                                </h3>

                                <span
                                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${typeMeta.badgeClass}`}
                                >
                                    {typeMeta.label}
                                </span>

                                <span
                                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${
                                        node.is_active
                                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                            : 'bg-gray-100 text-gray-600 ring-gray-500/20'
                                    }`}
                                >
                                    {node.is_active ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
                                <span>Level {node.depth}</span>
                                <span>Order #{node.sort_order}</span>
                                {hasChildren && (
                                    <span>
                                        {node.children.length}{' '}
                                        {node.children.length === 1
                                            ? 'child'
                                            : 'children'}
                                    </span>
                                )}
                            </div>

                            {node.answer && (
                                <p className="mt-2.5 line-clamp-2 whitespace-pre-line text-sm text-gray-600">
                                    {node.answer}
                                </p>
                            )}
                        </div>
                    </div>

                    {canManage && (
                        <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:justify-end">
                            {canAddChild && (
                                <button
                                    type="button"
                                    onClick={() => onAddChild(node)}
                                    className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    + Child
                                </button>
                            )}

                            {atMaxDepth && (
                                <span className="rounded-md bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-500">
                                    Max depth
                                </span>
                            )}

                            <button
                                type="button"
                                disabled={togglingId === node.id}
                                onClick={() => onToggleActive(node)}
                                className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-900 disabled:opacity-50"
                            >
                                {node.is_active ? 'Hide' : 'Activate'}
                            </button>

                            <button
                                type="button"
                                onClick={() => onEdit(node)}
                                className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900"
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                onClick={() => onDelete(node)}
                                className="rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 hover:text-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {hasChildren && !isCollapsed && (
                <div className="ml-3 space-y-3 border-l-2 border-indigo-100 pl-3 sm:ml-6 sm:pl-5">
                    {node.children.map((child) => (
                        <FaqTreeNode
                            key={child.id}
                            node={child}
                            canManage={canManage}
                            forceExpanded={forceExpanded}
                            collapsedIds={collapsedIds}
                            togglingId={togglingId}
                            onToggleCollapse={onToggleCollapse}
                            onToggleActive={onToggleActive}
                            onAddChild={onAddChild}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

function FaqFlowPreview({ chatbotName, tree }) {
    const [trailIds, setTrailIds] = useState([]);

    const activeRoots = tree.filter((node) => node.is_active);

    const resolveTrail = () => {
        const trail = [];
        let candidates = activeRoots;

        for (const id of trailIds) {
            const match = candidates.find((node) => node.id === id);

            if (!match) {
                break;
            }

            trail.push(match);
            candidates = match.children.filter((child) => child.is_active);
        }

        return { trail, currentOptions: candidates };
    };

    const { trail, currentOptions } = resolveTrail();
    const currentNode = trail[trail.length - 1] ?? null;

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
                <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                        Menu Flow Simulator
                    </h3>
                    <p className="text-xs text-gray-500">
                        Test active nested FAQ navigation
                    </p>
                </div>

                {trail.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setTrailIds([])}
                        className="text-xs font-medium text-indigo-600 transition hover:text-indigo-800"
                    >
                        Reset
                    </button>
                )}
            </div>

            <div className="bg-gray-50/70 p-4">
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between bg-gray-900 px-4 py-3 text-white">
                        <span className="truncate text-sm font-semibold">
                            {chatbotName}
                        </span>
                        <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider">
                            Active Tree
                        </span>
                    </div>

                    <div className="space-y-3 p-4 text-sm">
                        {trail.length > 0 && (
                            <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2 text-xs text-gray-500">
                                <span className="truncate">
                                    {trail
                                        .map((item) => item.question)
                                        .join(' / ')}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setTrailIds(
                                            trail
                                                .slice(0, -1)
                                                .map((item) => item.id),
                                        )
                                    }
                                    className="shrink-0 font-medium text-indigo-600 hover:underline"
                                >
                                    ← Back
                                </button>
                            </div>
                        )}

                        {currentNode ? (
                            <div className="space-y-3">
                                <div className="flex justify-end">
                                    <div className="rounded-xl rounded-br-sm bg-indigo-600 px-3 py-2 text-xs font-medium text-white">
                                        {currentNode.question}
                                    </div>
                                </div>

                                {currentNode.answer ? (
                                    <div className="rounded-xl rounded-bl-sm border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-xs leading-relaxed text-gray-700">
                                        <p className="whitespace-pre-line">
                                            {currentNode.answer}
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-xs text-gray-500">
                                        Choose an option below:
                                    </p>
                                )}
                            </div>
                        ) : (
                            <p className="text-xs text-gray-500">
                                Select a root topic to preview how visitors
                                navigate your menus:
                            </p>
                        )}

                        {currentOptions.length > 0 ? (
                            <div className="flex flex-wrap gap-2 pt-1">
                                {currentOptions.map((option) => (
                                    <button
                                        key={option.id}
                                        type="button"
                                        onClick={() =>
                                            setTrailIds([
                                                ...trail.map((item) => item.id),
                                                option.id,
                                            ])
                                        }
                                        className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-left text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                                    >
                                        {option.question}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <p className="pt-1 text-xs italic text-gray-400">
                                {activeRoots.length === 0
                                    ? 'No active FAQs to preview yet.'
                                    : currentNode?.type === 'menu'
                                      ? 'No active child options under this menu yet.'
                                      : 'End of branch.'}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Index({
    company,
    chatbot,
    faqs = [],
    canManage = false,
}) {
    const { flash, errors: pageErrors } = usePage().props;

    const [searchQuery, setSearchQuery] = useState('');
    const [collapsedIds, setCollapsedIds] = useState({});
    const [formState, setFormState] = useState({
        open: false,
        editingFaq: null,
        parentNode: null,
        defaultSortOrder: 0,
    });
    const [deletingFaq, setDeletingFaq] = useState(null);
    const [togglingId, setTogglingId] = useState(null);

    const tree = buildFaqTree(faqs);
    const isSearching = searchQuery.trim().length > 0;
    const displayedTree = isSearching
        ? filterFaqTree(tree, searchQuery)
        : tree;

    const activeCount = faqs.filter((faq) => faq.is_active).length;
    const rootCount = tree.length;

    const openCreateRoot = () => {
        setFormState({
            open: true,
            editingFaq: null,
            parentNode: null,
            defaultSortOrder: tree.length,
        });
    };

    const openAddChild = (parentNode) => {
        setFormState({
            open: true,
            editingFaq: null,
            parentNode,
            defaultSortOrder: parentNode.children.length,
        });
    };

    const openEdit = (faq) => {
        setFormState({
            open: true,
            editingFaq: faq,
            parentNode: null,
            defaultSortOrder: faq.sort_order ?? 0,
        });
    };

    const closeFormModal = () => {
        setFormState((prev) => ({ ...prev, open: false }));
    };

    const handleToggleCollapse = (id) => {
        setCollapsedIds((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const handleExpandAll = () => {
        setCollapsedIds({});
    };

    const handleCollapseAll = () => {
        const parentIds = new Set(
            faqs.map((faq) => faq.parent_id).filter(Boolean),
        );
        const nextCollapsed = {};

        for (const id of parentIds) {
            nextCollapsed[id] = true;
        }

        setCollapsedIds(nextCollapsed);
    };

    const handleToggleActive = (node) => {
        setTogglingId(node.id);

        router.patch(
            route('companies.faqs.update', {
                company: company.id,
                faq: node.id,
            }),
            {
                question: node.question,
                answer: node.type === 'menu' ? null : (node.answer ?? ''),
                type: node.type,
                sort_order: node.sort_order ?? 0,
                is_active: !node.is_active,
            },
            {
                preserveScroll: true,
                onFinish: () => setTogglingId(null),
            },
        );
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
                            <span className="text-gray-800">FAQs</span>
                        </nav>

                        <h2 className="mt-1 text-xl font-semibold leading-tight text-gray-800">
                            FAQ &amp; Menu Builder
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href={route('companies.chatbots.index', company.id)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-700 shadow-sm transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Chatbot Overview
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

                        {canManage && (
                            <PrimaryButton
                                type="button"
                                onClick={openCreateRoot}
                            >
                                + Add Root FAQ
                            </PrimaryButton>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`FAQs — ${chatbot.name}`} />

            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <FlashBanner message={flash?.success ?? null} />
                    <FlashBanner
                        message={pageErrors?.faq ?? null}
                        variant="error"
                    />

                    {faqs.length === 0 ? (
                        <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
                            <div className="px-6 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-inset ring-sky-600/15">
                                    <svg
                                        className="h-7 w-7"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.5"
                                        stroke="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z"
                                        />
                                    </svg>
                                </div>

                                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                                    No FAQs created yet
                                </h3>
                                <p className="mx-auto mt-1.5 max-w-md text-sm text-gray-500">
                                    {canManage
                                        ? `Build ${chatbot.name}'s knowledge base using direct answers, nested sub-menus, or hybrid nodes.`
                                        : `${chatbot.name} does not have any FAQ items yet.`}
                                </p>

                                {canManage && (
                                    <div className="mt-6">
                                        <PrimaryButton
                                            type="button"
                                            onClick={openCreateRoot}
                                        >
                                            Add First FAQ
                                        </PrimaryButton>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-8 lg:grid-cols-12">
                            {/* Left: FAQ Tree Builder */}
                            <div className="space-y-4 lg:col-span-8">
                                <div className="flex flex-col gap-4 rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                                        <span className="rounded-md bg-gray-100 px-2.5 py-1 font-medium text-gray-800">
                                            {faqs.length}{' '}
                                            {faqs.length === 1
                                                ? 'node'
                                                : 'nodes'}
                                        </span>
                                        <span className="rounded-md bg-gray-100 px-2.5 py-1 font-medium text-gray-700">
                                            {rootCount} root
                                        </span>
                                        <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                                            {activeCount} active
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="w-full sm:w-56">
                                            <label
                                                htmlFor="faq-search"
                                                className="sr-only"
                                            >
                                                Search FAQs
                                            </label>
                                            <TextInput
                                                id="faq-search"
                                                type="search"
                                                value={searchQuery}
                                                onChange={(e) =>
                                                    setSearchQuery(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Search questions or answers..."
                                                className="block w-full py-1.5 text-sm"
                                            />
                                        </div>

                                        {!isSearching && (
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={handleExpandAll}
                                                    className="rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
                                                >
                                                    Expand
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handleCollapseAll}
                                                    className="rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
                                                >
                                                    Collapse
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {displayedTree.length === 0 ? (
                                    <div className="rounded-xl border border-gray-200/80 bg-white px-6 py-12 text-center shadow-sm">
                                        <p className="text-sm font-medium text-gray-900">
                                            No FAQs matched &ldquo;{searchQuery}
                                            &rdquo;
                                        </p>
                                        <div className="mt-4">
                                            <SecondaryButton
                                                onClick={() =>
                                                    setSearchQuery('')
                                                }
                                            >
                                                Clear Search
                                            </SecondaryButton>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {displayedTree.map((node) => (
                                            <FaqTreeNode
                                                key={node.id}
                                                node={node}
                                                canManage={canManage}
                                                forceExpanded={isSearching}
                                                collapsedIds={collapsedIds}
                                                togglingId={togglingId}
                                                onToggleCollapse={
                                                    handleToggleCollapse
                                                }
                                                onToggleActive={
                                                    handleToggleActive
                                                }
                                                onAddChild={openAddChild}
                                                onEdit={openEdit}
                                                onDelete={setDeletingFaq}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Right: Menu Flow Simulator */}
                            <div className="lg:col-span-4">
                                <div className="lg:sticky lg:top-24">
                                    <FaqFlowPreview
                                        chatbotName={chatbot.name}
                                        tree={tree}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {canManage && (
                <>
                    <FaqFormModal
                        show={formState.open}
                        companyId={company.id}
                        editingFaq={formState.editingFaq}
                        parentNode={formState.parentNode}
                        defaultSortOrder={formState.defaultSortOrder}
                        onClose={closeFormModal}
                    />

                    <FaqDeleteModal
                        faq={deletingFaq}
                        companyId={company.id}
                        onClose={() => setDeletingFaq(null)}
                    />
                </>
            )}
        </AuthenticatedLayout>
    );
}
