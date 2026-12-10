<?php

namespace Tests\Feature;

use App\Models\Chatbot;
use App\Models\Company;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ChatbotTest extends TestCase
{
    use RefreshDatabase;

    public static function guestEndpoints(): array
    {
        return [
            'chatbots index' => ['GET', '/companies/test-company-id/chatbots'],
            'chatbots create' => ['GET', '/companies/test-company-id/chatbots/create'],
            'chatbots store' => ['POST', '/companies/test-company-id/chatbots'],
        ];
    }

    public static function invalidChatbotPayloads(): array
    {
        $valid = [
            'name' => 'Support Bot',
            'welcome_message' => 'Hello!',
            'fallback_message' => 'Please try again.',
            'primary_color' => '#4F46E5',
        ];

        return [
            'missing name' => [[...$valid, 'name' => ''], 'name'],
            'name exceeds 100 chars' => [[...$valid, 'name' => str_repeat('a', 101)], 'name'],
            'missing welcome message' => [[...$valid, 'welcome_message' => ''], 'welcome_message'],
            'welcome message exceeds 1000 chars' => [[...$valid, 'welcome_message' => str_repeat('a', 1001)], 'welcome_message'],
            'missing fallback message' => [[...$valid, 'fallback_message' => ''], 'fallback_message'],
            'fallback message exceeds 1000 chars' => [[...$valid, 'fallback_message' => str_repeat('a', 1001)], 'fallback_message'],
            'invalid hex color word' => [[...$valid, 'primary_color' => 'indigo'], 'primary_color'],
            'short hex color' => [[...$valid, 'primary_color' => '#4F4'], 'primary_color'],
        ];
    }

    #[DataProvider('guestEndpoints')]
    public function test_guests_are_redirected_to_login(string $method, string $uri): void
    {
        $response = $this->call($method, $uri);

        $response->assertRedirect(route('login'));
    }

    public function test_non_members_and_inactive_members_cannot_access_company_chatbots(): void
    {
        $owner = User::factory()->create();
        $outsider = User::factory()->create();
        $inactiveMember = User::factory()->create();

        $company = $this->createCompanyForUser($owner, 'Acme Corp', 'owner', 'active');
        $company->users()->attach($inactiveMember->id, [
            'role' => 'admin',
            'status' => 'inactive',
        ]);

        foreach ([$outsider, $inactiveMember] as $user) {
            $this->actingAs($user)
                ->get(route('companies.chatbots.index', $company))
                ->assertForbidden();

            $this->actingAs($user)
                ->get(route('companies.chatbots.create', $company))
                ->assertForbidden();

            $this->actingAs($user)
                ->post(route('companies.chatbots.store', $company), [
                    'name' => 'Bot',
                    'welcome_message' => 'Hi',
                    'fallback_message' => 'Sorry',
                    'primary_color' => '#4F46E5',
                ])
                ->assertForbidden();
        }
    }

    public function test_member_can_view_chatbot_index_with_read_only_access_but_cannot_create(): void
    {
        $member = User::factory()->create();
        $company = $this->createCompanyForUser($member, 'Member Corp', 'member', 'active');

        $indexResponse = $this->actingAs($member)->get(route('companies.chatbots.index', $company));

        $indexResponse->assertOk();
        $indexResponse->assertInertia(fn (Assert $page) => $page
            ->component('Chatbots/Index')
            ->where('company.id', $company->id)
            ->where('company.name', 'Member Corp')
            ->where('chatbot', null)
            ->where('canManage', false)
        );

        $this->actingAs($member)
            ->get(route('companies.chatbots.create', $company))
            ->assertForbidden();

        $this->actingAs($member)
            ->post(route('companies.chatbots.store', $company), [
                'name' => 'Bot',
                'welcome_message' => 'Hi',
                'fallback_message' => 'Sorry',
                'primary_color' => '#4F46E5',
            ])
            ->assertForbidden();
    }

    public function test_manager_can_view_chatbot_create_page_and_create_chatbot(): void
    {
        $admin = User::factory()->create();
        $company = $this->createCompanyForUser($admin, 'Studio Corp', 'admin', 'active');

        $createResponse = $this->actingAs($admin)->get(route('companies.chatbots.create', $company));

        $createResponse->assertOk();
        $createResponse->assertInertia(fn (Assert $page) => $page
            ->component('Chatbots/Create')
            ->where('company.id', $company->id)
            ->where('company.name', 'Studio Corp')
        );

        $storeResponse = $this->actingAs($admin)->post(route('companies.chatbots.store', $company), [
            'name' => 'Studio Helper',
            'welcome_message' => 'Welcome to Studio Corp!',
            'fallback_message' => 'I could not find an answer for that.',
            'primary_color' => '#0284C7',
        ]);

        $storeResponse
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('companies.chatbots.index', $company))
            ->assertSessionHas('success', 'Chatbot created successfully.');

        $chatbot = Chatbot::query()->where('company_id', $company->id)->first();
        $this->assertNotNull($chatbot);
        $this->assertSame('Studio Helper', $chatbot->name);
        $this->assertSame('Welcome to Studio Corp!', $chatbot->welcome_message);
        $this->assertSame('I could not find an answer for that.', $chatbot->fallback_message);
        $this->assertSame('#0284C7', $chatbot->primary_color);
        $this->assertSame('draft', $chatbot->status);
        $this->assertNotEmpty($chatbot->public_id);

        $indexResponse = $this->actingAs($admin)->get(route('companies.chatbots.index', $company));
        $indexResponse->assertInertia(fn (Assert $page) => $page
            ->component('Chatbots/Index')
            ->where('canManage', true)
            ->where('flash.success', 'Chatbot created successfully.')
            ->has('chatbot', fn (Assert $bot) => $bot
                ->where('id', $chatbot->id)
                ->where('name', 'Studio Helper')
                ->where('primary_color', '#0284C7')
                ->where('status', 'draft')
                ->etc()
            )
        );
    }

    public function test_company_with_existing_chatbot_redirects_from_create_and_does_not_duplicate(): void
    {
        $owner = User::factory()->create();
        $company = $this->createCompanyForUser($owner, 'Single Bot Corp', 'owner', 'active');

        $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Original Bot',
            'welcome_message' => 'Hello',
            'fallback_message' => 'Sorry',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);

        $this->actingAs($owner)
            ->get(route('companies.chatbots.create', $company))
            ->assertRedirect(route('companies.chatbots.index', $company));

        $duplicateStore = $this->actingAs($owner)->post(route('companies.chatbots.store', $company), [
            'name' => 'Second Bot',
            'welcome_message' => 'Hi',
            'fallback_message' => 'Fallback',
            'primary_color' => '#059669',
        ]);

        $duplicateStore
            ->assertRedirect(route('companies.chatbots.index', $company))
            ->assertSessionHas('success', 'Your company already has a chatbot.');

        $this->assertDatabaseCount('chatbots', 1);
    }

    #[DataProvider('invalidChatbotPayloads')]
    public function test_chatbot_creation_validates_input(array $payload, string $expectedErrorField): void
    {
        $owner = User::factory()->create();
        $company = $this->createCompanyForUser($owner, 'Validation Corp', 'owner', 'active');

        $response = $this->actingAs($owner)
            ->from(route('companies.chatbots.create', $company))
            ->post(route('companies.chatbots.store', $company), $payload);

        $response
            ->assertRedirect(route('companies.chatbots.create', $company))
            ->assertSessionHasErrors($expectedErrorField);

        $this->assertDatabaseCount('chatbots', 0);
    }

    private function createCompanyForUser(User $user, string $name, string $role, string $pivotStatus): Company
    {
        $company = Company::create([
            'name' => $name,
            'slug' => strtolower(str_replace(' ', '-', $name)).'-'.uniqid(),
            'status' => 'active',
        ]);

        $company->users()->attach($user->id, [
            'role' => $role,
            'status' => $pivotStatus,
        ]);

        return $company;
    }
}
