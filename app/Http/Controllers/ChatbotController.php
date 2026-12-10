<?php

namespace App\Http\Controllers;

use App\Models\Company;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ChatbotController extends Controller
{
    /**
     * Display the company's chatbot.
     */
    public function index(Request $request, Company $company)
    {
        Gate::authorize('view', $company);

        return Inertia::render('Chatbots/Index', [
            'company' => $company->only(['id', 'name']),

            'chatbot' => $company->chatbot,

            'canManage' => $request->user()
                ->can('manageChatbot', $company),
        ]);
    }

    /**
     * Display chatbot creation form.
     */
    public function create(Company $company)
    {
        Gate::authorize('manageChatbot', $company);

        if ($company->chatbot()->exists()) {
            return redirect()->route(
                'companies.chatbots.index',
                $company
            );
        }

        return Inertia::render('Chatbots/Create', [
            'company' => $company->only(['id', 'name']),
        ]);
    }

    /**
     * Create a chatbot for the company.
     */
    public function store(Request $request, Company $company)
    {
        Gate::authorize('manageChatbot', $company);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],

            'welcome_message' => [
                'required',
                'string',
                'max:1000',
            ],

            'fallback_message' => [
                'required',
                'string',
                'max:1000',
            ],

            'primary_color' => [
                'required',
                'regex:/^#[0-9a-fA-F]{6}$/',
            ],
        ]);

        $chatbot = $company->chatbot()->firstOrCreate(
            [],
            [
                ...$validated,
                'public_id' => (string) Str::uuid(),
                'status' => 'draft',
            ]
        );

        return redirect()
            ->route('companies.chatbots.index', $company)
            ->with(
                'success',
                $chatbot->wasRecentlyCreated
                    ? 'Chatbot created successfully.'
                    : 'Your company already has a chatbot.'
            );
    }

    public function edit(Company $company)
    {
        Gate::authorize('manageChatbot', $company);

        $chatbot = $company->chatbot()
            ->firstOrFail();

        return Inertia::render('Chatbots/Edit', [
            'company' => $company->only(['id', 'name']),
            'chatbot' => $chatbot,
        ]);
    }

    public function update(Request $request, Company $company)
    {
        Gate::authorize('manageChatbot', $company);

        $chatbot = $company->chatbot()
            ->firstOrFail();

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
            ],

            'welcome_message' => [
                'required',
                'string',
                'max:1000',
            ],

            'fallback_message' => [
                'required',
                'string',
                'max:1000',
            ],

            'primary_color' => [
                'required',
                'regex:/^#[0-9a-fA-F]{6}$/',
            ],
        ]);

        $chatbot->update($validated);

        return redirect()
            ->route('companies.chatbots.index', $company)
            ->with('success', 'Chatbot updated successfully.');
    }

    /**
     * Publish the company's chatbot.
     */
    public function publish(Company $company)
    {
        Gate::authorize('manageChatbot', $company);

        DB::transaction(function () use ($company) {

            $chatbot = $company->chatbot()
                ->lockForUpdate()
                ->firstOrFail();

            $hasActiveFaqs = $chatbot->rootFaqs()
                ->where('is_active', true)
                ->exists();

            if (! $hasActiveFaqs) {
                throw ValidationException::withMessages([
                    'publish' => 'Add at least one active root FAQ before publishing.',
                ]);
            }

            $chatbot->update([
                'status' => 'published',
            ]);
        });

        return redirect()
            ->route('companies.chatbots.index', $company)
            ->with('success', 'Chatbot published successfully.');
    }

    /**
     * Unpublish the company's chatbot.
     */
    public function unpublish(Company $company)
    {
        Gate::authorize('manageChatbot', $company);

        $chatbot = $company->chatbot()
            ->firstOrFail();

        $chatbot->update([
            'status' => 'inactive',
        ]);

        return redirect()
            ->route('companies.chatbots.index', $company)
            ->with('success', 'Chatbot unpublished successfully.');
    }

    /**
     * Display website integration and embed instructions.
     */
    public function integration(Company $company)
    {
        Gate::authorize('manageChatbot', $company);

        $chatbot = $company->chatbot;

        if (! $chatbot) {
            return redirect()->route(
                'companies.chatbots.index',
                $company
            );
        }

        return Inertia::render('Chatbots/Integration', [
            'company' => $company->only(['id', 'name']),
            'chatbot' => $chatbot,
            'embedUrl' => route('public.chatbot.embed', $chatbot->public_id),
        ]);
    }
}
