<?php

namespace Tests\Feature;

use App\Models\Chatbot;
use App\Models\Company;
use App\Models\Faq;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ChatbotPreviewTest extends TestCase
{
    use RefreshDatabase;

    public static function guestEndpoints(): array
    {
        return [
            'preview page' => ['GET', '/companies/test-company-id/chatbot/preview'],
            'preview menu' => ['GET', '/companies/test-company-id/chatbot/preview/menu'],
            'preview select' => ['POST', '/companies/test-company-id/chatbot/preview/select'],
        ];
    }

    #[DataProvider('guestEndpoints')]
    public function test_guests_are_redirected_to_login(string $method, string $uri): void
    {
        $response = $this->call($method, $uri);

        $response->assertRedirect(route('login'));
    }

    public function test_non_members_and_inactive_members_cannot_access_preview(): void
    {
        $owner = User::factory()->create();
        $outsider = User::factory()->create();
        $inactiveMember = User::factory()->create();

        [$company, $chatbot] = $this->createCompanyWithChatbot($owner, 'Private Co');
        $company->users()->attach($inactiveMember->id, [
            'role' => 'member',
            'status' => 'inactive',
        ]);

        $faq = $this->createFaq($chatbot, [
            'question' => 'Pricing',
            'type' => 'answer',
            'answer' => '$10/mo',
        ]);

        foreach ([$outsider, $inactiveMember] as $user) {
            $this->actingAs($user)
                ->get(route('companies.chatbot.preview.index', $company))
                ->assertForbidden();

            $this->actingAs($user)
                ->getJson(route('companies.chatbot.preview.menu', $company))
                ->assertForbidden();

            $this->actingAs($user)
                ->postJson(route('companies.chatbot.preview.select', $company), [
                    'faq_id' => $faq->id,
                ])
                ->assertForbidden();
        }
    }

    public function test_preview_page_redirects_when_company_has_no_chatbot(): void
    {
        $owner = User::factory()->create();
        $company = Company::create([
            'name' => 'No Bot Co',
            'slug' => 'no-bot-'.Str::uuid(),
            'status' => 'active',
        ]);
        $company->users()->attach($owner->id, [
            'role' => 'owner',
            'status' => 'active',
        ]);

        $this->actingAs($owner)
            ->get(route('companies.chatbot.preview.index', $company))
            ->assertRedirect(route('companies.chatbots.index', $company));
    }

    public function test_active_member_can_view_preview_page(): void
    {
        $member = User::factory()->create();
        [$company, $chatbot] = $this->createCompanyWithChatbot($member, 'Preview Co', 'member');

        $response = $this->actingAs($member)
            ->get(route('companies.chatbot.preview.index', $company));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Chatbots/Preview')
            ->where('company.id', $company->id)
            ->where('company.name', 'Preview Co')
            ->where('chatbot.id', $chatbot->id)
            ->where('chatbot.name', 'Preview Co Assistant')
            ->where('chatbot.primary_color', '#4F46E5')
        );
    }

    public function test_menu_endpoint_returns_welcome_and_active_ordered_root_options(): void
    {
        $owner = User::factory()->create();
        [$company, $chatbot] = $this->createCompanyWithChatbot($owner, 'Menu Co');

        $second = $this->createFaq($chatbot, [
            'question' => 'Support',
            'type' => 'answer',
            'answer' => 'Email us.',
            'sort_order' => 2,
        ]);
        $first = $this->createFaq($chatbot, [
            'question' => 'Services',
            'type' => 'menu',
            'answer' => null,
            'sort_order' => 1,
        ]);
        $this->createFaq($chatbot, [
            'question' => 'Hidden Root',
            'type' => 'answer',
            'answer' => 'Secret',
            'is_active' => false,
            'sort_order' => 0,
        ]);
        $this->createFaq($chatbot, [
            'parent_id' => $first->id,
            'question' => 'Nested Child',
            'type' => 'answer',
            'answer' => 'Child reply',
            'sort_order' => 0,
        ]);

        $response = $this->actingAs($owner)
            ->getJson(route('companies.chatbot.preview.menu', $company));

        $response->assertOk()
            ->assertJson([
                'faq_id' => null,
                'type' => 'menu',
                'answer' => 'Welcome to Menu Co!',
                'options' => [
                    ['id' => $first->id, 'question' => 'Services'],
                    ['id' => $second->id, 'question' => 'Support'],
                ],
            ]);
    }

    public function test_select_endpoint_handles_menu_hybrid_answer_and_empty_menu_fallback(): void
    {
        $owner = User::factory()->create();
        [$company, $chatbot] = $this->createCompanyWithChatbot($owner, 'Flow Co');

        $menuParent = $this->createFaq($chatbot, [
            'question' => 'Products',
            'type' => 'menu',
            'answer' => null,
            'sort_order' => 0,
        ]);

        $hybridNode = $this->createFaq($chatbot, [
            'parent_id' => $menuParent->id,
            'question' => 'Chatbots',
            'type' => 'hybrid',
            'answer' => 'We build custom chatbots.',
            'sort_order' => 0,
        ]);

        $leafAnswer = $this->createFaq($chatbot, [
            'parent_id' => $hybridNode->id,
            'question' => 'Pricing',
            'type' => 'answer',
            'answer' => 'Plans start at $29/mo.',
            'sort_order' => 0,
        ]);

        $emptyMenu = $this->createFaq($chatbot, [
            'question' => 'Empty Menu',
            'type' => 'menu',
            'answer' => null,
            'sort_order' => 1,
        ]);

        $this->actingAs($owner)
            ->postJson(route('companies.chatbot.preview.select', $company), [
                'faq_id' => $menuParent->id,
            ])
            ->assertOk()
            ->assertJson([
                'faq_id' => $menuParent->id,
                'type' => 'menu',
                'answer' => null,
                'options' => [
                    ['id' => $hybridNode->id, 'question' => 'Chatbots'],
                ],
            ]);

        $this->actingAs($owner)
            ->postJson(route('companies.chatbot.preview.select', $company), [
                'faq_id' => $hybridNode->id,
            ])
            ->assertOk()
            ->assertJson([
                'faq_id' => $hybridNode->id,
                'type' => 'hybrid',
                'answer' => 'We build custom chatbots.',
                'options' => [
                    ['id' => $leafAnswer->id, 'question' => 'Pricing'],
                ],
            ]);

        $this->actingAs($owner)
            ->postJson(route('companies.chatbot.preview.select', $company), [
                'faq_id' => $leafAnswer->id,
            ])
            ->assertOk()
            ->assertJson([
                'faq_id' => $leafAnswer->id,
                'type' => 'answer',
                'answer' => 'Plans start at $29/mo.',
                'options' => [],
            ]);

        $this->actingAs($owner)
            ->postJson(route('companies.chatbot.preview.select', $company), [
                'faq_id' => $emptyMenu->id,
            ])
            ->assertOk()
            ->assertJson([
                'faq_id' => $emptyMenu->id,
                'type' => 'menu',
                'answer' => 'Sorry, please choose another topic.',
                'options' => [],
            ]);
    }

    public function test_select_endpoint_blocks_inactive_or_foreign_faqs_and_validates_uuid(): void
    {
        $owner = User::factory()->create();
        [$company, $chatbot] = $this->createCompanyWithChatbot($owner, 'Guard Co');
        [, $otherChatbot] = $this->createCompanyWithChatbot($owner, 'Other Co');

        $inactiveParent = $this->createFaq($chatbot, [
            'question' => 'Inactive Parent',
            'type' => 'menu',
            'answer' => null,
            'is_active' => false,
        ]);

        $activeChildOfInactiveParent = $this->createFaq($chatbot, [
            'parent_id' => $inactiveParent->id,
            'question' => 'Orphan Child',
            'type' => 'answer',
            'answer' => 'Should not load',
            'is_active' => true,
        ]);

        $foreignFaq = $this->createFaq($otherChatbot, [
            'question' => 'Foreign FAQ',
            'type' => 'answer',
            'answer' => 'Not yours',
        ]);

        $this->actingAs($owner)
            ->postJson(route('companies.chatbot.preview.select', $company), [
                'faq_id' => 'not-a-uuid',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('faq_id');

        $this->actingAs($owner)
            ->postJson(route('companies.chatbot.preview.select', $company), [
                'faq_id' => $activeChildOfInactiveParent->id,
            ])
            ->assertNotFound();

        $this->actingAs($owner)
            ->postJson(route('companies.chatbot.preview.select', $company), [
                'faq_id' => $foreignFaq->id,
            ])
            ->assertNotFound();
    }

    private function createCompanyWithChatbot(User $user, string $name, string $role = 'owner'): array
    {
        $company = Company::create([
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::uuid(),
            'status' => 'active',
        ]);

        $company->users()->attach($user->id, [
            'role' => $role,
            'status' => 'active',
        ]);

        $chatbot = $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => "{$name} Assistant",
            'welcome_message' => "Welcome to {$name}!",
            'fallback_message' => 'Sorry, please choose another topic.',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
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
