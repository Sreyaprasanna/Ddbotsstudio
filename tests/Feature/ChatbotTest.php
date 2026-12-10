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
            'chatbots edit' => ['GET', '/companies/test-company-id/chatbot/edit'],
            'chatbots update' => ['PUT', '/companies/test-company-id/chatbot'],
            'chatbots publish' => ['PATCH', '/companies/test-company-id/chatbot/publish'],
            'chatbots unpublish' => ['PATCH', '/companies/test-company-id/chatbot/unpublish'],
            'chatbots integration' => ['GET', '/companies/test-company-id/chatbot/integration'],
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

    public function test_member_and_non_member_cannot_edit_or_update_chatbot(): void
    {
        $owner = User::factory()->create();
        $member = User::factory()->create();
        $outsider = User::factory()->create();

        $company = $this->createCompanyForUser($owner, 'Edit Guard Corp', 'owner', 'active');
        $company->users()->attach($member->id, [
            'role' => 'member',
            'status' => 'active',
        ]);

        $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Original Bot',
            'welcome_message' => 'Hello',
            'fallback_message' => 'Fallback',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);

        foreach ([$member, $outsider] as $user) {
            $this->actingAs($user)
                ->get(route('companies.chatbots.edit', $company))
                ->assertForbidden();

            $this->actingAs($user)
                ->put(route('companies.chatbots.update', $company), [
                    'name' => 'Hacked Bot',
                    'welcome_message' => 'Hi',
                    'fallback_message' => 'Bye',
                    'primary_color' => '#059669',
                ])
                ->assertForbidden();
        }
    }

    public function test_manager_gets_not_found_when_editing_or_updating_missing_chatbot(): void
    {
        $owner = User::factory()->create();
        $company = $this->createCompanyForUser($owner, 'Empty Bot Corp', 'owner', 'active');

        $this->actingAs($owner)
            ->get(route('companies.chatbots.edit', $company))
            ->assertNotFound();

        $this->actingAs($owner)
            ->put(route('companies.chatbots.update', $company), [
                'name' => 'New Bot',
                'welcome_message' => 'Hi',
                'fallback_message' => 'Bye',
                'primary_color' => '#4F46E5',
            ])
            ->assertNotFound();
    }

    public function test_manager_can_view_chatbot_edit_page_and_update_chatbot(): void
    {
        $admin = User::factory()->create();
        $company = $this->createCompanyForUser($admin, 'Update Corp', 'admin', 'active');

        $chatbot = $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Original Bot',
            'welcome_message' => 'Welcome!',
            'fallback_message' => 'Not found.',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);

        $editResponse = $this->actingAs($admin)->get(route('companies.chatbots.edit', $company));

        $editResponse->assertOk();
        $editResponse->assertInertia(fn (Assert $page) => $page
            ->component('Chatbots/Edit')
            ->where('company.id', $company->id)
            ->where('company.name', 'Update Corp')
            ->has('chatbot', fn (Assert $bot) => $bot
                ->where('id', $chatbot->id)
                ->where('name', 'Original Bot')
                ->where('primary_color', '#4F46E5')
                ->etc()
            )
        );

        $updateResponse = $this->actingAs($admin)->put(route('companies.chatbots.update', $company), [
            'name' => 'Updated Bot',
            'welcome_message' => 'Welcome back to Update Corp!',
            'fallback_message' => 'Try selecting another option.',
            'primary_color' => '#059669',
        ]);

        $updateResponse
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('companies.chatbots.index', $company))
            ->assertSessionHas('success', 'Chatbot updated successfully.');

        $chatbot->refresh();
        $this->assertSame('Updated Bot', $chatbot->name);
        $this->assertSame('Welcome back to Update Corp!', $chatbot->welcome_message);
        $this->assertSame('Try selecting another option.', $chatbot->fallback_message);
        $this->assertSame('#059669', $chatbot->primary_color);
        $this->assertSame('draft', $chatbot->status);
    }

    #[DataProvider('invalidChatbotPayloads')]
    public function test_chatbot_update_validates_input(array $payload, string $expectedErrorField): void
    {
        $owner = User::factory()->create();
        $company = $this->createCompanyForUser($owner, 'Edit Validation Corp', 'owner', 'active');

        $chatbot = $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Original Bot',
            'welcome_message' => 'Original welcome',
            'fallback_message' => 'Original fallback',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);

        $response = $this->actingAs($owner)
            ->from(route('companies.chatbots.edit', $company))
            ->put(route('companies.chatbots.update', $company), $payload);

        $response
            ->assertRedirect(route('companies.chatbots.edit', $company))
            ->assertSessionHasErrors($expectedErrorField);

        $this->assertSame('Original Bot', $chatbot->fresh()->name);
    }

    public function test_member_and_non_member_cannot_publish_or_unpublish_chatbot(): void
    {
        $owner = User::factory()->create();
        $member = User::factory()->create();
        $outsider = User::factory()->create();

        $company = $this->createCompanyForUser($owner, 'Publish Guard Corp', 'owner', 'active');
        $company->users()->attach($member->id, [
            'role' => 'member',
            'status' => 'active',
        ]);

        $chatbot = $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Guard Bot',
            'welcome_message' => 'Hello',
            'fallback_message' => 'Fallback',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);

        foreach ([$member, $outsider] as $user) {
            $this->actingAs($user)
                ->patch(route('companies.chatbots.publish', $company))
                ->assertForbidden();

            $this->actingAs($user)
                ->patch(route('companies.chatbots.unpublish', $company))
                ->assertForbidden();
        }

        $this->assertSame('draft', $chatbot->fresh()->status);
    }

    public function test_chatbot_cannot_be_published_without_active_root_faq(): void
    {
        $owner = User::factory()->create();
        $company = $this->createCompanyForUser($owner, 'No Faq Bot Corp', 'owner', 'active');

        $chatbot = $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Draft Bot',
            'welcome_message' => 'Hello',
            'fallback_message' => 'Fallback',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);

        $chatbot->faqs()->create([
            'parent_id' => null,
            'question' => 'Inactive Root',
            'answer' => 'Hidden',
            'type' => 'answer',
            'sort_order' => 0,
            'is_active' => false,
        ]);

        $this->actingAs($owner)
            ->from(route('companies.chatbots.index', $company))
            ->patch(route('companies.chatbots.publish', $company))
            ->assertRedirect(route('companies.chatbots.index', $company))
            ->assertSessionHasErrors([
                'publish' => 'Add at least one active root FAQ before publishing.',
            ]);

        $this->assertSame('draft', $chatbot->fresh()->status);
    }

    public function test_manager_can_publish_and_unpublish_chatbot(): void
    {
        $admin = User::factory()->create();
        $company = $this->createCompanyForUser($admin, 'Live Bot Corp', 'admin', 'active');

        $chatbot = $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Publish Bot',
            'welcome_message' => 'Hello',
            'fallback_message' => 'Fallback',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);

        $chatbot->faqs()->create([
            'parent_id' => null,
            'question' => 'Pricing',
            'answer' => 'Free plan available.',
            'type' => 'answer',
            'sort_order' => 0,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->patch(route('companies.chatbots.publish', $company))
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('companies.chatbots.index', $company))
            ->assertSessionHas('success', 'Chatbot published successfully.');

        $this->assertSame('published', $chatbot->fresh()->status);

        $this->actingAs($admin)
            ->patch(route('companies.chatbots.unpublish', $company))
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('companies.chatbots.index', $company))
            ->assertSessionHas('success', 'Chatbot unpublished successfully.');

        $this->assertSame('inactive', $chatbot->fresh()->status);
    }

    public function test_member_and_non_member_cannot_view_chatbot_integration(): void
    {
        $owner = User::factory()->create();
        $member = User::factory()->create();
        $outsider = User::factory()->create();

        $company = $this->createCompanyForUser($owner, 'Integration Guard Corp', 'owner', 'active');
        $company->users()->attach($member->id, [
            'role' => 'member',
            'status' => 'active',
        ]);

        $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Embed Bot',
            'welcome_message' => 'Hello',
            'fallback_message' => 'Fallback',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);

        foreach ([$member, $outsider] as $user) {
            $this->actingAs($user)
                ->get(route('companies.chatbots.integration', $company))
                ->assertForbidden();
        }
    }

    public function test_integration_page_redirects_when_chatbot_is_missing_and_renders_for_manager(): void
    {
        $admin = User::factory()->create();
        $companyWithoutBot = $this->createCompanyForUser($admin, 'No Bot Integration Corp', 'admin', 'active');

        $this->actingAs($admin)
            ->get(route('companies.chatbots.integration', $companyWithoutBot))
            ->assertRedirect(route('companies.chatbots.index', $companyWithoutBot));

        $companyWithBot = $this->createCompanyForUser($admin, 'Embed Ready Corp', 'admin', 'active');
        $chatbot = $companyWithBot->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Ready Embed Bot',
            'welcome_message' => 'Hello',
            'fallback_message' => 'Fallback',
            'primary_color' => '#4F46E5',
            'status' => 'published',
        ]);

        $this->actingAs($admin)
            ->get(route('companies.chatbots.integration', $companyWithBot))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Chatbots/Integration')
                ->where('company.id', $companyWithBot->id)
                ->where('chatbot.id', $chatbot->id)
                ->where('embedUrl', route('public.chatbot.embed', $chatbot->public_id))
            );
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
