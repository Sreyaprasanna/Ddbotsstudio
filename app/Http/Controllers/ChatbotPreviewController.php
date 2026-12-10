<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Services\ChatbotFlowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ChatbotPreviewController extends Controller
{
    public function __construct(
        private ChatbotFlowService $flowService
    ) {}

    /**
     * Display the interactive chatbot preview page.
     */
    public function index(Company $company): Response|RedirectResponse
    {
        Gate::authorize('view', $company);

        $chatbot = $company->chatbot;

        if (! $chatbot) {
            return redirect()->route(
                'companies.chatbots.index',
                $company
            );
        }

        return Inertia::render('Chatbots/Preview', [
            'company' => $company->only(['id', 'name']),
            'chatbot' => $chatbot->only([
                'id',
                'public_id',
                'name',
                'welcome_message',
                'fallback_message',
                'primary_color',
                'avatar',
                'status',
            ]),
        ]);
    }

    /**
     * Return the chatbot's main menu.
     */
    public function menu(Company $company): JsonResponse
    {
        Gate::authorize('view', $company);

        $chatbot = $company->chatbot()
            ->firstOrFail();

        return response()->json(
            $this->flowService->getMainMenu($chatbot)
        );
    }

    /**
     * Process a selected FAQ.
     */
    public function select(
        Request $request,
        Company $company
    ): JsonResponse {
        Gate::authorize('view', $company);

        $validated = $request->validate([
            'faq_id' => ['required', 'uuid'],
        ]);

        $chatbot = $company->chatbot()
            ->firstOrFail();

        return response()->json(
            $this->flowService->selectFaq(
                $chatbot,
                $validated['faq_id']
            )
        );
    }
}
