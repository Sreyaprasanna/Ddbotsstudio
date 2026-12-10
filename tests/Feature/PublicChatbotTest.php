<?php

namespace Tests\Feature;

use App\Models\Chatbot;
use App\Models\Company;
use App\Models\Faq;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PublicChatbotTest extends TestCase
{
    use RefreshDatabase;

    public static function unavailableStates(): array
    {
        return [
            'draft chatbot' => ['draft', 'active'],
            'inactive chatbot' => ['inactive', 'active'],
            'published chatbot on inactive company' => ['published', 'inactive'],
            'published chatbot on suspended company' => ['published', 'suspended'],
        ];
    }

    public function test_public_widget_embed_renders_without_authentication(): void
    {
        [, $chatbot] = $this->createCompanyWithChatbot("Acme's Support", 'published', 'active');

        $response = $this->get(route('public.chatbot.embed', $chatbot->public_id));

        $response->assertOk()
            ->assertViewIs('widget')
            ->assertViewHas('menuUrl', route('public.chatbot.menu', ['publicId' => $chatbot->public_id], false))
            ->assertViewHas('selectUrl', route('public.chatbot.select', ['publicId' => $chatbot->public_id], false))
            ->assertSee('id="chatbot-root"', false)
            ->assertSee('Acme&#039;s Support', false);

        $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));
    }

    #[DataProvider('unavailableStates')]
    public function test_unpublished_or_inactive_company_chatbots_return_not_found(
        string $chatbotStatus,
        string $companyStatus,
    ): void {
        [, $chatbot] = $this->createCompanyWithChatbot('Blocked Bot', $chatbotStatus, $companyStatus);

        $this->get(route('public.chatbot.embed', $chatbot->public_id))
            ->assertNotFound();

        $this->getJson(route('public.chatbot.config', $chatbot->public_id))
            ->assertNotFound();

        $this->getJson(route('public.chatbot.menu', $chatbot->public_id))
            ->assertNotFound();

        $this->postJson(route('public.chatbot.select', $chatbot->public_id), [
            'faq_id' => (string) Str::uuid(),
        ])->assertNotFound();
    }

    public function test_public_config_menu_and_select_endpoints_work_without_authentication(): void
    {
        [, $chatbot] = $this->createCompanyWithChatbot('Live Bot', 'published', 'active');

        $menu = $this->createFaq($chatbot, [
            'question' => 'Services',
            'type' => 'menu',
            'answer' => null,
            'sort_order' => 0,
        ]);

        $answer = $this->createFaq($chatbot, [
            'parent_id' => $menu->id,
            'question' => 'Custom Bots',
            'type' => 'answer',
            'answer' => 'We build custom FAQ chatbots.',
            'sort_order' => 0,
        ]);

        $this->createFaq($chatbot, [
            'question' => 'Hidden Option',
            'type' => 'answer',
            'answer' => 'Not visible',
            'is_active' => false,
            'sort_order' => 1,
        ]);

        $configResponse = $this->getJson(route('public.chatbot.config', $chatbot->public_id));
        $configResponse->assertOk()
            ->assertJson([
                'public_id' => $chatbot->public_id,
                'name' => 'Live Bot',
                'primary_color' => '#4F46E5',
            ]);
        $this->assertStringContainsString('no-store', (string) $configResponse->headers->get('Cache-Control'));

        $menuResponse = $this->getJson(route('public.chatbot.menu', $chatbot->public_id));
        $menuResponse->assertOk()
            ->assertJson([
                'faq_id' => null,
                'type' => 'menu',
                'answer' => "Welcome to Live Bot's assistant!",
                'options' => [
                    ['id' => $menu->id, 'question' => 'Services'],
                ],
            ]);

        $this->postJson(route('public.chatbot.select', $chatbot->public_id), [
            'faq_id' => $menu->id,
        ])
            ->assertOk()
            ->assertJson([
                'faq_id' => $menu->id,
                'type' => 'menu',
                'answer' => null,
                'options' => [
                    ['id' => $answer->id, 'question' => 'Custom Bots'],
                ],
            ]);

        $this->postJson(route('public.chatbot.select', $chatbot->public_id), [
            'faq_id' => $answer->id,
        ])
            ->assertOk()
            ->assertJson([
                'faq_id' => $answer->id,
                'type' => 'answer',
                'answer' => 'We build custom FAQ chatbots.',
                'options' => [],
            ]);
    }

    private function createCompanyWithChatbot(
        string $botName,
        string $chatbotStatus,
        string $companyStatus,
    ): array {
        $company = Company::create([
            'name' => 'Public Co',
            'slug' => 'public-co-'.Str::uuid(),
            'status' => $companyStatus,
        ]);

        $chatbot = $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => $botName,
            'welcome_message' => "Welcome to {$botName}'s assistant!",
            'fallback_message' => 'Please pick another option.',
            'primary_color' => '#4F46E5',
            'status' => $chatbotStatus,
        ]);

        return [$company, $chatbot];
    }

    private function createFaq(Chatbot $chatbot, array $overrides): Faq
    {
        return $chatbot->faqs()->create(array_merge([
            'parent_id' => null,
            'question' => 'Sample Question',
            'answer' => 'Sample Answer',
            'type' => 'answer',
            'sort_order' => 0,
            'is_active' => true,
        ], $overrides));
    }
}
