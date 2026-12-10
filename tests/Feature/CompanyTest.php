<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CompanyTest extends TestCase
{
    use RefreshDatabase;

    public static function guestEndpoints(): array
    {
        return [
            'companies index' => ['GET', '/companies'],
            'companies create' => ['GET', '/companies/create'],
            'companies store' => ['POST', '/companies'],
            'companies show' => ['GET', '/companies/test-company-id'],
        ];
    }

    public static function invalidCompanyPayloads(): array
    {
        return [
            'missing name' => [
                ['name' => '', 'email' => 'team@acme.test', 'website' => 'https://acme.test', 'description' => 'Desc'],
                'name',
            ],
            'name exceeds 100 chars' => [
                ['name' => str_repeat('a', 101)],
                'name',
            ],
            'invalid email' => [
                ['name' => 'Acme', 'email' => 'not-an-email'],
                'email',
            ],
            'invalid website scheme' => [
                ['name' => 'Acme', 'website' => 'ftp://acme.test'],
                'website',
            ],
            'description exceeds 2000 chars' => [
                ['name' => 'Acme', 'description' => str_repeat('x', 2001)],
                'description',
            ],
        ];
    }

    #[DataProvider('guestEndpoints')]
    public function test_guests_are_redirected_to_login(string $method, string $uri): void
    {
        $response = $this->call($method, $uri);

        $response->assertRedirect(route('login'));
    }

    public function test_companies_index_displays_only_active_companies_for_authenticated_user(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $activeCompany = $this->createCompanyForUser($user, 'Active Corp', 'owner', 'active');
        $this->createCompanyForUser($user, 'Inactive Membership Corp', 'member', 'inactive');
        $this->createCompanyForUser($otherUser, 'Other User Corp', 'owner', 'active');

        $response = $this->actingAs($user)->get(route('companies.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Companies/Index')
            ->has('companies', 1, fn (Assert $company) => $company
                ->where('id', $activeCompany->id)
                ->where('name', 'Active Corp')
                ->where('pivot.role', 'owner')
                ->etc()
            )
            ->has('flash', fn (Assert $flash) => $flash
                ->where('success', null)
                ->where('error', null)
            )
        );
    }

    public function test_companies_create_page_is_displayed(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('companies.create'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Companies/Create')
        );
    }

    public function test_authenticated_user_can_create_a_company(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('companies.store'), [
            'name' => 'Acme Studio',
            'email' => 'hello@acme.test',
            'website' => 'https://acme.test',
            'description' => 'Building robotics tooling.',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('companies.index'))
            ->assertSessionHas('success', 'Company created successfully.');

        $company = Company::query()->where('name', 'Acme Studio')->first();
        $this->assertNotNull($company);
        $this->assertSame('hello@acme.test', $company->email);
        $this->assertSame('https://acme.test', $company->website);
        $this->assertSame('Building robotics tooling.', $company->description);
        $this->assertSame('active', $company->status);
        $this->assertStringStartsWith('acme-studio-', $company->slug);

        $this->assertDatabaseHas('company_users', [
            'company_id' => $company->id,
            'user_id' => $user->id,
            'role' => 'owner',
            'status' => 'active',
        ]);

        $followUp = $this->actingAs($user)->get(route('companies.index'));
        $followUp->assertInertia(fn (Assert $page) => $page
            ->component('Companies/Index')
            ->where('flash.success', 'Company created successfully.')
            ->has('companies', 1)
        );
    }

    public static function companyRolesAndPermissions(): array
    {
        return [
            'owner' => [
                'owner',
                [
                    'canUpdate' => true,
                    'canManageChatbot' => true,
                    'canManageMembers' => true,
                    'canDelete' => true,
                ],
            ],
            'admin' => [
                'admin',
                [
                    'canUpdate' => true,
                    'canManageChatbot' => true,
                    'canManageMembers' => false,
                    'canDelete' => false,
                ],
            ],
            'member' => [
                'member',
                [
                    'canUpdate' => false,
                    'canManageChatbot' => false,
                    'canManageMembers' => false,
                    'canDelete' => false,
                ],
            ],
        ];
    }

    #[DataProvider('invalidCompanyPayloads')]
    public function test_company_creation_validates_input(array $payload, string $expectedErrorField): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->from(route('companies.create'))
            ->post(route('companies.store'), $payload);

        $response
            ->assertRedirect(route('companies.create'))
            ->assertSessionHasErrors($expectedErrorField);

        $this->assertDatabaseCount('companies', 0);
    }

    #[DataProvider('companyRolesAndPermissions')]
    public function test_active_member_can_view_company_workspace_with_role_permissions(
        string $role,
        array $expectedPermissions,
    ): void {
        $user = User::factory()->create();
        $company = $this->createCompanyForUser($user, 'Workspace Corp', $role, 'active');

        $response = $this->actingAs($user)->get(route('companies.show', $company));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Companies/Show')
            ->where('company.id', $company->id)
            ->where('company.name', 'Workspace Corp')
            ->where('hasChatbot', false)
            ->where('role', $role)
            ->where('permissions', $expectedPermissions)
        );
    }

    public function test_company_workspace_reports_has_chatbot_when_chatbot_exists(): void
    {
        $owner = User::factory()->create();
        $company = $this->createCompanyForUser($owner, 'Bot Ready Corp', 'owner', 'active');

        $company->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Ready Bot',
            'welcome_message' => 'Hello!',
            'fallback_message' => 'Fallback',
            'primary_color' => '#4F46E5',
            'status' => 'draft',
        ]);

        $response = $this->actingAs($owner)->get(route('companies.show', $company));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Companies/Show')
            ->where('hasChatbot', true)
        );
    }

    public function test_unauthorized_users_cannot_view_company_workspace(): void
    {
        $owner = User::factory()->create();
        $outsider = User::factory()->create();
        $inactiveMember = User::factory()->create();

        $activeCompany = $this->createCompanyForUser($owner, 'Private Corp', 'owner', 'active');
        $activeCompany->users()->attach($inactiveMember->id, [
            'role' => 'member',
            'status' => 'inactive',
        ]);

        $inactiveCompany = $this->createCompanyForUser($owner, 'Archived Corp', 'owner', 'active', 'inactive');

        $this->actingAs($outsider)
            ->get(route('companies.show', $activeCompany))
            ->assertForbidden();

        $this->actingAs($inactiveMember)
            ->get(route('companies.show', $activeCompany))
            ->assertForbidden();

        $this->actingAs($owner)
            ->get(route('companies.show', $inactiveCompany))
            ->assertForbidden();
    }

    public function test_authenticated_pages_share_only_active_user_workspaces(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $zetaCompany = $this->createCompanyForUser($user, 'Zeta Robotics', 'owner', 'active');
        $alphaCompany = $this->createCompanyForUser($user, 'Alpha Systems', 'admin', 'active');
        $alphaCompany->chatbot()->create([
            'public_id' => (string) Str::uuid(),
            'name' => 'Alpha Helper',
            'welcome_message' => 'Hello!',
            'fallback_message' => 'Fallback',
            'primary_color' => '#4F46E5',
            'status' => 'published',
        ]);

        $this->createCompanyForUser($user, 'Paused Membership Corp', 'owner', 'inactive');
        $this->createCompanyForUser($user, 'Archived Workspace Corp', 'owner', 'active', 'inactive');
        $this->createCompanyForUser($otherUser, 'External Corp', 'owner', 'active');

        $response = $this->actingAs($user)->get(route('dashboard'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('workspaces', 2)
            ->where('workspaces.0.id', $alphaCompany->id)
            ->where('workspaces.0.name', 'Alpha Systems')
            ->where('workspaces.0.role', 'admin')
            ->where('workspaces.0.has_chatbot', true)
            ->where('workspaces.1.id', $zetaCompany->id)
            ->where('workspaces.1.name', 'Zeta Robotics')
            ->where('workspaces.1.role', 'owner')
            ->where('workspaces.1.has_chatbot', false)
        );
    }

    private function createCompanyForUser(
        User $user,
        string $name,
        string $role,
        string $pivotStatus,
        string $companyStatus = 'active',
    ): Company {
        $company = Company::create([
            'name' => $name,
            'slug' => strtolower(str_replace(' ', '-', $name)).'-'.uniqid(),
            'status' => $companyStatus,
        ]);

        $company->users()->attach($user->id, [
            'role' => $role,
            'status' => $pivotStatus,
        ]);

        return $company;
    }
}
