<?php

namespace Tests\Feature;

use App\Models\Chatbot;
use App\Models\Company;
use App\Models\Faq;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FaqTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;

    private Company $company;

    private Chatbot $chatbot;

    protected function setUp(): void
    {
        parent::setUp();

        $this->owner = User::factory()->create();

        $this->company = Company::create([
            'name' => 'Test Company',
            'slug' => 'test-company-'.Str::uuid(),
            'status' => 'active',
        ]);

        $this->company->users()->attach($this->owner->id, [
            'role' => 'owner',
            'status' => 'active',
        ]);

        $this->chatbot = $this->company->chatbot()->create([
            'name' => 'Test Assistant',
            'public_id' => (string) Str::uuid(),
            'welcome_message' => 'Welcome!',
            'fallback_message' => 'Answer not found.',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'question' => 'What are your opening hours?',
            'answer' => 'We are open from 9 AM to 6 PM.',
            'type' => 'answer',
            'parent_id' => null,
            'sort_order' => 0,
            'is_active' => true,
        ], $overrides);
    }

    private function createFaq(array $overrides = []): Faq
    {
        return $this->chatbot->faqs()->create(
            $this->payload($overrides)
        );
    }

    private function createOtherChatbot(): Chatbot
    {
        $company = Company::create([
            'name' => 'Other Company',
            'slug' => 'other-company-'.Str::uuid(),
            'status' => 'active',
        ]);

        return $company->chatbot()->create([
            'name' => 'Other Assistant',
            'public_id' => (string) Str::uuid(),
            'welcome_message' => 'Welcome!',
            'fallback_message' => 'Answer not found.',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);
    }

    // TEST 1: Owner can create root FAQ.

    public function test_owner_can_create_root_faq(): void
    {
        $this->actingAs($this->owner)
            ->post(
                route('companies.faqs.store', $this->company),
                $this->payload()
            )
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('faqs', [
            'chatbot_id' => $this->chatbot->id,
            'parent_id' => null,
            'question' => 'What are your opening hours?',
            'type' => 'answer',
        ]);
    }

    // TEST 2: Owner can create child FAQ.

    public function test_owner_can_create_child_faq(): void
    {
        $parent = $this->createFaq([
            'question' => 'Products and Services',
            'type' => 'menu',
            'answer' => null,
        ]);

        $this->actingAs($this->owner)
            ->post(
                route('companies.faqs.store', $this->company),
                $this->payload([
                    'parent_id' => $parent->id,
                    'question' => 'Do you develop websites?',
                ])
            )
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('faqs', [
            'chatbot_id' => $this->chatbot->id,
            'parent_id' => $parent->id,
            'question' => 'Do you develop websites?',
        ]);
    }

    // TEST 3: Admin can manage FAQs.

    public function test_admin_can_manage_faqs(): void
    {
        $admin = User::factory()->create();

        $this->company->users()->attach($admin->id, [
            'role' => 'admin',
            'status' => 'active',
        ]);

        $this->actingAs($admin)
            ->post(
                route('companies.faqs.store', $this->company),
                $this->payload()
            )
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $faq = $this->chatbot->faqs()->firstOrFail();

        $this->put(
            route('companies.faqs.update', [
                $this->company, $faq,
            ]),
            $this->payload(['question' => 'Updated FAQ'])
        )->assertRedirect()->assertSessionHasNoErrors();

        $this->assertDatabaseHas('faqs', [
            'id' => $faq->id,
            'question' => 'Updated FAQ',
        ]);

        $this->delete(
            route('companies.faqs.destroy', [
                $this->company, $faq,
            ])
        )->assertRedirect()->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('faqs', [
            'id' => $faq->id,
        ]);
    }

    // TEST 4: Member cannot modify FAQs.

    public function test_member_cannot_manage_faqs(): void
    {
        $member = User::factory()->create();

        $this->company->users()->attach($member->id, [
            'role' => 'member',
            'status' => 'active',
        ]);

        $faq = $this->createFaq();

        $this->actingAs($member);

        $this->post(
            route('companies.faqs.store', $this->company),
            $this->payload()
        )->assertForbidden();

        $this->put(
            route('companies.faqs.update', [
                $this->company, $faq,
            ]),
            $this->payload()
        )->assertForbidden();

        $this->delete(
            route('companies.faqs.destroy', [
                $this->company, $faq,
            ])
        )->assertForbidden();
    }

    // TEST 5: Outsider cannot access FAQs.

    public function test_outsider_cannot_access_faqs(): void
    {
        $outsider = User::factory()->create();

        $this->actingAs($outsider)
            ->get(
                route('companies.faqs.index', $this->company)
            )
            ->assertForbidden();

        $this->post(
            route('companies.faqs.store', $this->company),
            $this->payload()
        )->assertForbidden();
    }

    // TEST 6: Inactive membership is blocked.

    public function test_inactive_member_cannot_access_faqs(): void
    {
        $member = User::factory()->create();

        $this->company->users()->attach($member->id, [
            'role' => 'admin',
            'status' => 'inactive',
        ]);

        $this->actingAs($member)
            ->get(
                route('companies.faqs.index', $this->company)
            )
            ->assertForbidden();

        $this->post(
            route('companies.faqs.store', $this->company),
            $this->payload()
        )->assertForbidden();
    }

    // TEST 7: Cross-company parent ID is rejected.

    public function test_cross_company_parent_is_rejected(): void
    {
        $otherChatbot = $this->createOtherChatbot();

        $otherFaq = $otherChatbot->faqs()->create(
            $this->payload([
                'type' => 'menu',
                'answer' => null,
            ])
        );

        $this->actingAs($this->owner)
            ->post(
                route('companies.faqs.store', $this->company),
                $this->payload([
                    'parent_id' => $otherFaq->id,
                ])
            )
            ->assertSessionHasErrors('parent_id');

        $this->assertSame(0, $this->chatbot->faqs()->count());
    }

    // TEST 8: Cross-company update is blocked.

    public function test_cross_company_faq_update_is_blocked(): void
    {
        $otherFaq = $this->createOtherChatbot()
            ->faqs()->create($this->payload());

        $this->actingAs($this->owner)
            ->put(
                route('companies.faqs.update', [
                    $this->company, $otherFaq,
                ]),
                $this->payload([
                    'question' => 'Unauthorized update',
                ])
            )
            ->assertNotFound();

        $this->assertDatabaseHas('faqs', [
            'id' => $otherFaq->id,
            'question' => $otherFaq->question,
        ]);
    }

    // TEST 9: Cross-company deletion is blocked.

    public function test_cross_company_faq_deletion_is_blocked(): void
    {
        $otherFaq = $this->createOtherChatbot()
            ->faqs()->create($this->payload());

        $this->actingAs($this->owner)
            ->delete(
                route('companies.faqs.destroy', [
                    $this->company, $otherFaq,
                ])
            )
            ->assertNotFound();

        $this->assertDatabaseHas('faqs', [
            'id' => $otherFaq->id,
        ]);
    }

    // TEST 10: Answer and hybrid require answer text.

    public function test_answer_and_hybrid_require_answer(): void
    {
        foreach (['answer', 'hybrid'] as $type) {
            $this->actingAs($this->owner)
                ->post(
                    route('companies.faqs.store', $this->company),
                    $this->payload([
                        'type' => $type,
                        'answer' => null,
                    ])
                )
                ->assertSessionHasErrors('answer');
        }

        $this->assertDatabaseCount('faqs', 0);
    }

    // TEST 11: Menu nodes store a null answer.

    public function test_menu_node_stores_null_answer(): void
    {
        $this->actingAs($this->owner)
            ->post(
                route('companies.faqs.store', $this->company),
                $this->payload([
                    'question' => 'Products',
                    'type' => 'menu',
                    'answer' => 'This should not be stored.',
                ])
            )
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('faqs', [
            'question' => 'Products',
            'type' => 'menu',
            'answer' => null,
        ]);
    }

    // TEST 12: Invalid FAQ type is rejected.

    public function test_invalid_faq_type_is_rejected(): void
    {
        $this->actingAs($this->owner)
            ->post(
                route('companies.faqs.store', $this->company),
                $this->payload([
                    'type' => 'invalid-type',
                ])
            )
            ->assertSessionHasErrors('type');
    }

    // TEST 13: Answer node cannot have children.

    public function test_answer_node_cannot_have_children(): void
    {
        $parent = $this->createFaq([
            'type' => 'answer',
        ]);

        $this->actingAs($this->owner)
            ->post(
                route('companies.faqs.store', $this->company),
                $this->payload([
                    'parent_id' => $parent->id,
                ])
            )
            ->assertSessionHasErrors('parent_id');

        $this->assertDatabaseCount('faqs', 1);
    }

    // TEST 14: Parent cannot be converted to answer type.

    public function test_parent_with_children_cannot_be_answer(): void
    {
        $parent = $this->createFaq([
            'type' => 'menu',
            'answer' => null,
        ]);

        $this->createFaq([
            'parent_id' => $parent->id,
        ]);

        $this->actingAs($this->owner)
            ->put(
                route('companies.faqs.update', [
                    $this->company, $parent,
                ]),
                $this->payload([
                    'type' => 'answer',
                ])
            )
            ->assertSessionHasErrors('type');

        $this->assertSame('menu', $parent->fresh()->type);
    }

    // TEST 15: Parent with children cannot be deleted.

    public function test_parent_with_children_cannot_be_deleted(): void
    {
        $parent = $this->createFaq([
            'type' => 'menu',
            'answer' => null,
        ]);

        $child = $this->createFaq([
            'parent_id' => $parent->id,
        ]);

        $this->actingAs($this->owner)
            ->delete(
                route('companies.faqs.destroy', [
                    $this->company, $parent,
                ])
            )
            ->assertSessionHasErrors('faq');

        $this->assertDatabaseHas('faqs', [
            'id' => $parent->id,
        ]);

        $this->assertDatabaseHas('faqs', [
            'id' => $child->id,
        ]);
    }

    // TEST 16: Leaf FAQ can be deleted.

    public function test_leaf_faq_can_be_deleted(): void
    {
        $faq = $this->createFaq();

        $this->actingAs($this->owner)
            ->delete(
                route('companies.faqs.destroy', [
                    $this->company, $faq,
                ])
            )
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('faqs', [
            'id' => $faq->id,
        ]);
    }

    // TEST 17: Activation and ordering can be updated.

    public function test_faq_activation_and_ordering_can_be_updated(): void
    {
        $faq = $this->createFaq();

        $this->actingAs($this->owner)
            ->put(
                route('companies.faqs.update', [
                    $this->company, $faq,
                ]),
                $this->payload([
                    'is_active' => false,
                    'sort_order' => 5,
                ])
            )
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('faqs', [
            'id' => $faq->id,
            'is_active' => false,
            'sort_order' => 5,
        ]);
    }

    // TEST 18: Maximum nesting depth is enforced.

    public function test_maximum_nesting_depth_is_enforced(): void
    {
        $parent = null;

        for ($level = 1; $level <= 9; $level++) {
            $parent = $this->createFaq([
                'question' => "Level {$level}",
                'type' => 'menu',
                'answer' => null,
                'parent_id' => $parent?->id,
            ]);
        }

        $this->actingAs($this->owner)
            ->post(
                route('companies.faqs.store', $this->company),
                $this->payload([
                    'question' => 'Level 10',
                    'type' => 'menu',
                    'answer' => null,
                    'parent_id' => $parent->id,
                ])
            )
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $parent = $this->chatbot->faqs()
            ->where('question', 'Level 10')
            ->firstOrFail();

        $this->post(
            route('companies.faqs.store', $this->company),
            $this->payload([
                'question' => 'Level 11',
                'parent_id' => $parent->id,
            ])
        )->assertSessionHasErrors('parent_id');

        $this->assertDatabaseCount('faqs', 10);
    }

    public function test_faqs_index_renders_inertia_page_with_expected_props(): void
    {
        $faq = $this->createFaq();

        $response = $this->actingAs($this->owner)
            ->get(route('companies.faqs.index', $this->company));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Faqs/Index')
            ->where('company.id', $this->company->id)
            ->where('company.name', 'Test Company')
            ->where('chatbot.id', $this->chatbot->id)
            ->where('chatbot.name', 'Test Assistant')
            ->where('canManage', true)
            ->has('faqs', 1, fn (Assert $item) => $item
                ->where('id', $faq->id)
                ->where('question', $faq->question)
                ->etc()
            )
        );
    }

    public function test_faqs_index_redirects_to_chatbot_setup_when_chatbot_is_missing(): void
    {
        $companyWithoutBot = Company::create([
            'name' => 'No Bot Company',
            'slug' => 'no-bot-'.Str::uuid(),
            'status' => 'active',
        ]);

        $companyWithoutBot->users()->attach($this->owner->id, [
            'role' => 'owner',
            'status' => 'active',
        ]);

        $this->actingAs($this->owner)
            ->get(route('companies.faqs.index', $companyWithoutBot))
            ->assertRedirect(route('companies.chatbots.index', $companyWithoutBot));
    }
}
