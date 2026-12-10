<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'workspaces' => fn (): array => $request->user()
                ? $request->user()
                    ->companies()
                    ->wherePivot('status', 'active')
                    ->where('companies.status', 'active')
                    ->select(['companies.id', 'companies.name'])
                    ->withExists('chatbot')
                    ->orderBy('companies.name')
                    ->get()
                    ->map(fn ($company): array => [
                        'id' => $company->id,
                        'name' => $company->name,
                        'role' => $company->pivot->role,
                        'has_chatbot' => (bool) $company->chatbot_exists,
                    ])
                    ->all()
                : [],
            'flash' => [
                'success' => fn (): ?string => $request->session()->get('success'),
                'error' => fn (): ?string => $request->session()->get('error'),
            ],
        ];
    }
}
