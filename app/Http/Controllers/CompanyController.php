<?php

namespace App\Http\Controllers;

use App\Models\Company;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;

class CompanyController extends Controller
{
    /**
     * Display all companies associated with the user.
     */
    public function index(Request $request)
    {
        $companies = $request->user()
            ->companies()
            ->wherePivot('status', 'active')
            ->latest('companies.created_at')
            ->get();

        return Inertia::render('Companies/Index', [
            'companies' => $companies,
        ]);
    }

    /**
     * Display the company creation form.
     */
    public function create()
    {
        return Inertia::render('Companies/Create');
    }

    /**
     * Store a newly created company.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255'],
            'website' => ['nullable', 'url:http,https', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);

        DB::transaction(function () use ($request, $validated) {

            $company = Company::create([
                ...$validated,
                'slug' => (
                    Str::slug($validated['name']) ?: 'company'
                ).'-'.Str::uuid(),
                'status' => 'active',
            ]);

            $company->users()->attach(
                $request->user()->id,
                [
                    'role' => 'owner',
                    'status' => 'active',
                ]
            );
        });

        return redirect()
            ->route('companies.index')
            ->with('success', 'Company created successfully.');
    }

    /**
     * Display the company workspace.
     */
    public function show(Request $request, Company $company)
    {
        Gate::authorize('view', $company);

        $membership = $request->user()
            ->companies()
            ->where('companies.id', $company->id)
            ->firstOrFail();

        return Inertia::render('Companies/Show', [
            'company' => $company,

            'hasChatbot' => $company->chatbot()->exists(),

            'role' => $membership->pivot->role,

            'permissions' => [
                'canUpdate' => $request->user()
                    ->can('update', $company),

                'canManageChatbot' => $request->user()
                    ->can('manageChatbot', $company),

                'canManageMembers' => $request->user()
                    ->can('manageMembers', $company),

                'canDelete' => $request->user()
                    ->can('delete', $company),
            ],
        ]);
    }
}
