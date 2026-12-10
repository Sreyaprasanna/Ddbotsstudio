<?php

namespace App\Policies;

use App\Models\Company;
use App\Models\User;

class CompanyPolicy
{
    /**
     * Check whether the user is an active company member.
     */
    private function hasMembership(
        User $user,
        Company $company,
        array $roles = []
    ): bool {
        if ($company->status !== 'active') {
            return false;
        }

        $membership = $user->companies()
            ->where('companies.id', $company->id)
            ->wherePivot('status', 'active');

        if (!empty($roles)) {
            $membership->wherePivotIn('role', $roles);
        }

        return $membership->exists();
    }

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function view(User $user, Company $company): bool
    {
        return $this->hasMembership($user, $company);
    }

    public function update(User $user, Company $company): bool
    {
        return $this->hasMembership(
            $user,
            $company,
            ['owner', 'admin']
        );
    }

    public function manageChatbot(User $user, Company $company): bool
    {
        return $this->hasMembership(
            $user,
            $company,
            ['owner', 'admin']
        );
    }

    public function manageMembers(User $user, Company $company): bool
    {
        return $this->hasMembership(
            $user,
            $company,
            ['owner']
        );
    }

    public function delete(User $user, Company $company): bool
    {
        return $this->hasMembership(
            $user,
            $company,
            ['owner']
        );
    }
}