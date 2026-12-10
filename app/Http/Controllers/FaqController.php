<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\Faq;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class FaqController extends Controller
{
    public function index(Request $request, Company $company)
    {
        Gate::authorize('view', $company);

        $chatbot = $company->chatbot;

        if (!$chatbot) {
            return redirect()->route(
                'companies.chatbots.index',
                $company
            );
        }

        return Inertia::render('Faqs/Index', [
            'company' => $company->only(['id', 'name']),

            'chatbot' => $chatbot->only(['id', 'name']),

            'faqs' => $chatbot->faqs()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(),

            'canManage' => $request->user()
                ->can('manageChatbot', $company),
        ]);
    }

    public function store(Request $request, Company $company)
    {
        Gate::authorize('manageChatbot', $company);

        $validated = $this->validateFaq($request);

        $request->validate([
            'parent_id' => ['nullable', 'uuid'],
        ]);

        DB::transaction(function () use (
            $company,
            $request,
            $validated
        ) {
            $chatbot = $company->chatbot()
                ->lockForUpdate()
                ->firstOrFail();

            $parentId = $request->input('parent_id');

            if ($parentId) {
                $parent = $chatbot->faqs()
                    ->find($parentId);

                if (!$parent || $parent->type === 'answer') {
                    throw ValidationException::withMessages([
                        'parent_id' => 'Invalid parent question.',
                    ]);
                }

                // Limit nesting to 10 levels.
                $depth = 1;
                $ancestor = $parent;

                while ($ancestor->parent_id !== null) {
                    $ancestor = $chatbot->faqs()
                        ->findOrFail($ancestor->parent_id);

                    $depth++;

                    if ($depth >= 10) {
                        break;
                    }
                }

                if ($depth >= 10) {
                    throw ValidationException::withMessages([
                        'parent_id' => 'Maximum FAQ depth reached.',
                    ]);
                }
            }

            $chatbot->faqs()->create([
                ...$validated,
                'parent_id' => $parentId,
            ]);
        });

        return back()->with(
            'success',
            'FAQ created successfully.'
        );
    }

    public function update(
        Request $request,
        Company $company,
        string $faq
    ) {
        Gate::authorize('manageChatbot', $company);

        $validated = $this->validateFaq($request);

        DB::transaction(function () use (
            $company,
            $faq,
            $validated
        ) {
            $chatbot = $company->chatbot()
                ->lockForUpdate()
                ->firstOrFail();

            $node = $chatbot->faqs()->findOrFail($faq);

            if (
                $validated['type'] === 'answer'
                && $node->children()->exists()
            ) {
                throw ValidationException::withMessages([
                    'type' => 'An answer node cannot contain child FAQs.',
                ]);
            }

            $node->update($validated);
        });

        return back()->with(
            'success',
            'FAQ updated successfully.'
        );
    }

    public function destroy(Company $company, string $faq)
    {
        Gate::authorize('manageChatbot', $company);

        DB::transaction(function () use ($company, $faq) {
            $chatbot = $company->chatbot()
                ->lockForUpdate()
                ->firstOrFail();

            $node = $chatbot->faqs()->findOrFail($faq);

            if ($node->children()->exists()) {
                throw ValidationException::withMessages([
                    'faq' => 'Delete child FAQs before deleting this parent.',
                ]);
            }

            $node->delete();
        });

        return back()->with(
            'success',
            'FAQ deleted successfully.'
        );
    }

    private function validateFaq(Request $request): array
    {
        $validated = $request->validate([
            'question' => [
                'required',
                'string',
                'max:255',
            ],

            'answer' => [
                Rule::requiredIf(
                    in_array(
                        $request->input('type'),
                        ['answer', 'hybrid'],
                        true
                    )
                ),
                'nullable',
                'string',
                'max:5000',
            ],

            'type' => [
                'required',
                Rule::in(['menu', 'answer', 'hybrid']),
            ],

            'sort_order' => [
                'required',
                'integer',
                'min:0',
                'max:100000',
            ],

            'is_active' => [
                'required',
                'boolean',
            ],
        ]);

        if ($validated['type'] === 'menu') {
            $validated['answer'] = null;
        }

        return $validated;
    }
}