<?php

namespace App\Services;

use App\Models\Chatbot;
use App\Models\Faq;

class ChatbotFlowService
{
    private const MAX_DEPTH = 10;

    /**
     * Return welcome message and root FAQ options.
     */
    public function getMainMenu(Chatbot $chatbot): array
    {
        $options = $chatbot->rootFaqs()
            ->where('is_active', true)
            ->get(['id', 'question'])
            ->toArray();

        return [
            'faq_id' => null,
            'type' => 'menu',
            'answer' => $chatbot->welcome_message,
            'options' => $options,
        ];
    }

    /**
     * Process a selected FAQ.
     */
    public function selectFaq(
        Chatbot $chatbot,
        string $faqId
    ): array {
        $faq = $chatbot->faqs()
            ->where('is_active', true)
            ->findOrFail($faqId);

        $this->ensureActiveBranch($chatbot, $faq);

        $options = [];

        if (in_array($faq->type, ['menu', 'hybrid'], true)) {
            $options = $chatbot->faqs()
                ->where('parent_id', $faq->id)
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'question'])
                ->toArray();
        }

        $answer = $faq->type === 'menu'
            ? null
            : $faq->answer;

        if ($faq->type === 'menu' && empty($options)) {
            $answer = $chatbot->fallback_message;
        }

        return [
            'faq_id' => $faq->id,
            'type' => $faq->type,
            'answer' => $answer,
            'options' => $options,
        ];
    }

    /**
     * Ensure the FAQ and its ancestors belong to
     * the chatbot and are active.
     */
    private function ensureActiveBranch(
        Chatbot $chatbot,
        Faq $faq
    ): void {
        $current = $faq;
        $visited = [];
        $depth = 0;

        while ($current !== null) {
            $depth++;

            abort_if(
                $depth > self::MAX_DEPTH
                || isset($visited[$current->id])
                || !$current->is_active,
                404
            );

            $visited[$current->id] = true;

            if ($current->parent_id === null) {
                break;
            }

            $current = $chatbot->faqs()
                ->where('is_active', true)
                ->findOrFail($current->parent_id);
        }
    }
}