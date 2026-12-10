export const MAX_FAQ_DEPTH = 10;

export const FAQ_TYPE_META = {
    menu: {
        label: 'Menu',
        description: 'Shows nested child options without its own reply.',
        badgeClass: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    },
    answer: {
        label: 'Answer',
        description: 'Gives a final reply with no child sub-options.',
        badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    },
    hybrid: {
        label: 'Hybrid',
        description: 'Shows an answer and also offers nested child options.',
        badgeClass: 'bg-violet-50 text-violet-700 ring-violet-600/20',
    },
};

function compareFaqNodes(a, b) {
    const orderDiff = (a.sort_order ?? 0) - (b.sort_order ?? 0);

    if (orderDiff !== 0) {
        return orderDiff;
    }

    return String(a.id).localeCompare(String(b.id));
}

export function buildFaqTree(faqs = []) {
    const byId = new Map();

    for (const faq of faqs) {
        byId.set(faq.id, {
            ...faq,
            children: [],
            depth: 1,
        });
    }

    const roots = [];

    for (const node of byId.values()) {
        if (node.parent_id && byId.has(node.parent_id)) {
            byId.get(node.parent_id).children.push(node);
        } else {
            roots.push(node);
        }
    }

    const assignDepthAndSort = (nodes, depth) => {
        nodes.sort(compareFaqNodes);

        for (const node of nodes) {
            node.depth = depth;
            assignDepthAndSort(node.children, depth + 1);
        }
    };

    assignDepthAndSort(roots, 1);

    return roots;
}

export function filterFaqTree(nodes, rawQuery) {
    const query = rawQuery.trim().toLowerCase();

    if (!query) {
        return nodes;
    }

    const filterList = (list) => {
        const result = [];

        for (const node of list) {
            const filteredChildren = filterList(node.children);
            const selfMatches = [node.question, node.answer]
                .filter(Boolean)
                .some((text) => text.toLowerCase().includes(query));

            if (selfMatches || filteredChildren.length > 0) {
                result.push({
                    ...node,
                    children: filteredChildren,
                });
            }
        }

        return result;
    };

    return filterList(nodes);
}
