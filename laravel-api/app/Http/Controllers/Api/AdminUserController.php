<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class AdminUserController extends Controller
{
    /**
     * Allow only authenticated administrators.
     */
    private function authorizeAdmin(Request $request)
    {
        $user = app(AuthController::class)
            ->authenticatedUser($request);

        if (!$user) {
            return [
                'error' => response()->json([
                    'message' => 'Unauthenticated.',
                ], 401),
            ];
        }

        if (!$user->hasRole('admin')) {
            return [
                'error' => response()->json([
                    'message' => 'You are not authorized to perform this action.',
                ], 403),
            ];
        }

        return ['user' => $user];
    }

    /**
     * Display all users.
     */
    public function index(Request $request)
    {
        $authorization = $this->authorizeAdmin($request);

        if (isset($authorization['error'])) {
            return $authorization['error'];
        }

        $users = User::with('roles')
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Users retrieved successfully',
            'data' => $users->items(),
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
            ],
        ]);
    }

    /**
     * Create a user.
     */
    public function store(Request $request)
    {
        $authorization = $this->authorizeAdmin($request);

        if (isset($authorization['error'])) {
            return $authorization['error'];
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                'unique:users,email',
            ],
            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],
            'role' => [
                'required',
                'string',
                Rule::exists('roles', 'name')
                    ->where('guard_name', 'web'),
            ],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $user = DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'is_active' => $validated['is_active'] ?? true,
            ]);

            $user->assignRole($validated['role']);

            return $user;
        });

        return response()->json([
            'message' => 'User created successfully',
            'data' => $user->load('roles'),
        ], 201);
    }

    /**
     * Display one user.
     */
    public function show(Request $request, User $user)
    {
        $authorization = $this->authorizeAdmin($request);

        if (isset($authorization['error'])) {
            return $authorization['error'];
        }

        return response()->json([
            'message' => 'User retrieved successfully',
            'data' => $user->load('roles'),
        ]);
    }

    /**
     * Update a user and optionally change their role.
     */
    public function update(Request $request, User $user)
    {
        $authorization = $this->authorizeAdmin($request);

        if (isset($authorization['error'])) {
            return $authorization['error'];
        }

        $currentAdmin = $authorization['user'];

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'password' => [
                'sometimes',
                'nullable',
                'string',
                'min:8',
                'confirmed',
            ],
            'role' => [
                'sometimes',
                'required',
                'string',
                Rule::exists('roles', 'name')
                    ->where('guard_name', 'web'),
            ],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if ($user->is($currentAdmin) && array_key_exists('is_active', $validated) && ! $validated['is_active']) {
            return response()->json([
                'message' => 'You cannot deactivate your own account.',
            ], 422);
        }

        // Prevent the administrator from removing their own admin role.
        if (
            $user->is($currentAdmin) &&
            array_key_exists('role', $validated)
        ) {
            return response()->json([
                'message' => 'You cannot change your own administrator role.',
            ], 422);
        }

        // Prevent deactivating the last active administrator.
        if (
            $user->hasRole('admin') &&
            array_key_exists('is_active', $validated) &&
            ! $validated['is_active'] &&
            User::role('admin')->where('is_active', true)->count() <= 1
        ) {
            return response()->json([
                'message' => 'The system must have at least one active administrator.',
            ], 422);
        }

        // Prevent removing the last administrator.
        if (
            $user->hasRole('admin') &&
            isset($validated['role']) &&
            $validated['role'] !== 'admin'
        ) {
            $adminCount = User::role('admin')->count();

            if ($adminCount <= 1) {
                return response()->json([
                    'message' => 'The system must have at least one administrator.',
                ], 422);
            }
        }

        DB::transaction(function () use ($user, $validated) {
            $user->fill([
                'name' => $validated['name'] ?? $user->name,
                'email' => $validated['email'] ?? $user->email,
                'is_active' => $validated['is_active'] ?? $user->is_active,
            ]);

            if (!empty($validated['password'])) {
                $user->password = $validated['password'];
            }

            $user->save();

            if (isset($validated['role'])) {
                $user->syncRoles([$validated['role']]);
            }
        });

        return response()->json([
            'message' => 'User updated successfully',
            'data' => $user->fresh()->load('roles'),
        ]);
    }

    /**
     * Display available roles for the administration form.
     */
    public function roles(Request $request)
    {
        $authorization = $this->authorizeAdmin($request);

        if (isset($authorization['error'])) {
            return $authorization['error'];
        }

        $roles = Role::where('guard_name', 'web')
            ->with('permissions')
            ->get()
            ->map(function ($role) {
                return [
                    'id' => $role->id,
                    'name' => $role->name,
                    'permissions' => $role->permissions
                        ->pluck('name'),
                ];
            });

        return response()->json([
            'message' => 'Roles retrieved successfully',
            'data' => $roles,
        ]);
    }
}
