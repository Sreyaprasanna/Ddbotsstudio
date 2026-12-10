<?php

namespace App\Http\Controllers;

use App\Models\Chatbot;
use App\Services\ChatbotFlowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicChatbotController extends Controller
{
    public function __construct(
        private ChatbotFlowService $flowService
    ) {}

    /**
     * Find an available published chatbot.
     */
    private function resolveChatbot(string $publicId): Chatbot
    {
        return Chatbot::query()
            ->where('public_id', $publicId)
            ->where('status', 'published')
            ->whereHas('company', function ($query) {
                $query->where('status', 'active');
            })
            ->firstOrFail();
    }

    /**
     * Return public chatbot configuration.
     */
    public function config(string $publicId): JsonResponse
    {
        $chatbot = $this->resolveChatbot($publicId);

        return $this->json([
            'public_id' => $chatbot->public_id,
            'name' => $chatbot->name,
            'welcome_message' => $chatbot->welcome_message,
            'fallback_message' => $chatbot->fallback_message,
            'primary_color' => $chatbot->primary_color,
        ]);
    }

    /**
     * Return active root FAQ options.
     */
    public function menu(string $publicId): JsonResponse
    {
        $chatbot = $this->resolveChatbot($publicId);

        return $this->json(
            $this->flowService->getMainMenu($chatbot)
        );
    }

    /**
     * Process a selected FAQ.
     */
    public function select(
        Request $request,
        string $publicId
    ): JsonResponse {
        $chatbot = $this->resolveChatbot($publicId);

        $validated = $request->validate([
            'faq_id' => [
                'required',
                'uuid',
            ],
        ]);

        return $this->json(
            $this->flowService->selectFaq(
                $chatbot,
                $validated['faq_id']
            )
        );
    }

    /**
     * Return a non-cacheable public response.
     */
    private function json(array $data): JsonResponse
    {
        return response()->json(
            $data,
            200,
            ['Cache-Control' => 'no-store']
        );
    }


    public function embed(string $publicId)
{
    $chatbot = $this->resolveChatbot($publicId);

    return response()->view('widget', [
        'chatbot' => $chatbot->only([
            'public_id',
            'name',
            'welcome_message',
            'fallback_message',
            'primary_color',
        ]),

        'menuUrl' => route(
            'public.chatbot.menu',
            ['publicId' => $publicId],
            false
        ),

        'selectUrl' => route(
            'public.chatbot.select',
            ['publicId' => $publicId],
            false
        ),
    ])->header('Cache-Control', 'no-store');
}
}