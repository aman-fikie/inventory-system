<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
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
        ]);

        $user = DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
            ]);

            // Public registrations always receive the sales role.
            $user->assignRole('sales');

            return $user;
        });

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'message' => 'Registration successful',
            'data' => $this->tokenPayload($user, $token),
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (
            ! $user ||
            ! Hash::check($validated['password'], $user->password) ||
            ! $user->is_active
        ) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'data' => $this->tokenPayload($user, $token),
        ]);
    }

    /**
     * Resolve the user from a Sanctum Bearer token without middleware.
     */
    public function authenticatedUser(Request $request): ?User
    {
        $plainTextToken = $request->bearerToken();

        if (! $plainTextToken) {
            return null;
        }

        $accessToken = PersonalAccessToken::findToken($plainTextToken);

        if (! $accessToken) {
            return null;
        }

        if (! $accessToken->tokenable instanceof User) {
            return null;
        }

        if (! $accessToken->tokenable->is_active) {
            return null;
        }

        if (
            $accessToken->expires_at !== null &&
            $accessToken->expires_at->isPast()
        ) {
            return null;
        }

        return $accessToken->tokenable;
    }

    public function me(Request $request)
    {
        $user = $this->authenticatedUser($request);

        if (! $user) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        return response()->json([
            'data' => $this->userPayload($user),
        ]);
    }

    private function tokenPayload(User $user, string $token): array
    {
        return array_merge($this->userPayload($user), [
            'token' => $token,
            'token_type' => 'Bearer',
        ]);
    }

    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'is_active' => (bool) $user->is_active,
            'roles' => $user->getRoleNames()->values(),
            'permissions' => $user->getAllPermissions()->pluck('name')->values(),
        ];
    }

    public function logout(Request $request)
    {
        $user = $this->authenticatedUser($request);

        if (! $user) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        $accessToken = PersonalAccessToken::findToken(
            $request->bearerToken()
        );

        $accessToken->delete();

        return response()->json([
            'message' => 'Logout successful',
        ]);
    }
}
