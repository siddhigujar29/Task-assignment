<?php

namespace App\Controllers\Api;

use App\Libraries\AuthContext;
use App\Libraries\JwtService;
use App\Models\PasswordResetModel;
use App\Models\RefreshTokenModel;
use App\Models\RoleModel;
use App\Models\UserModel;
use Config\Auth as AuthConfig;

/**
 * Handles registration, login, token refresh, logout, and password reset.
 */
class AuthController extends BaseApiController
{
    private AuthConfig $authConfig;
    private UserModel $users;
    private RefreshTokenModel $refreshTokens;

    public function __construct()
    {
        $this->authConfig = config(AuthConfig::class);
        $this->users = new UserModel();
        $this->refreshTokens = new RefreshTokenModel();
    }

    public function register()
    {
        $input = $this->getPayload();
        $name = trim((string) ($input['name'] ?? ''));
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $pass = (string) ($input['password'] ?? '');
        $conf = $input['confirm_password'] ?? $input['confirmPassword'] ?? null;

        $error = $this->validateUserProfile($name, $email) ?? $this->validatePasswordInput($pass, $conf);
        if ($error !== null) {
            return $this->respondError($error, 422);
        }

        if ($this->users->findByEmail($email) !== null) {
            return $this->respondError('An account with this email already exists.', 409);
        }

        $roleId = (new RoleModel())->findIdByName($this->authConfig->defaultRole);
        if ($roleId === null) {
            return $this->respondError('Default role is not configured.', 500);
        }

        // Always enforce the default role on signup, ignoring any client-sent role.
        $userId = $this->users->insert([
            'name' => $name,
            'email' => $email,
            'password' => password_hash($pass, PASSWORD_DEFAULT),
            'role_id' => $roleId,
            'token_version' => 1,
        ], true);

        return $this->respondSuccess([
            'user' => $this->formatUser($this->users->findWithRole((int) $userId)),
        ], 'Account created successfully.', 201);
    }

    public function login()
    {
        $input = $this->getPayload();
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $pass = (string) ($input['password'] ?? '');

        if ($email === '' || $pass === '') {
            return $this->respondError('Email and password are required.', 422);
        }

        $user = $this->users->findByEmail($email);
        if ($user === null || !password_verify($pass, (string) $user['password'])) {
            return $this->respondError('Invalid email or password.', 401);
        }

        return $this->tokenResponse($user, 'Signed in successfully.');
    }

    public function refresh()
    {
        $input = $this->getPayload();
        $refreshToken = trim((string) ($input['refreshToken'] ?? $input['refresh_token'] ?? ''));

        if ($refreshToken === '') {
            return $this->respondError('Refresh token is required.', 401);
        }

        $stored = $this->refreshTokens->findValidToken($refreshToken);
        if ($stored === null) {
            return $this->respondError('Invalid or expired refresh token.', 401);
        }

        $user = $this->users->findWithRole((int) $stored['user_id']);
        if ($user === null) {
            return $this->respondError('User account no longer exists.', 401);
        }

        // Rotate refresh token so each token can be used only once.
        $this->refreshTokens->revokeToken($refreshToken);

        return $this->tokenResponse($user, 'Token refreshed.');
    }

    public function logout()
    {
        $userId = AuthContext::id();
        $input = $this->getPayload();
        $token = trim((string) ($input['refreshToken'] ?? $input['refresh_token'] ?? ''));

        if ($token !== '') {
            $this->refreshTokens->revokeToken($token);
        } else {
            $this->refreshTokens->revokeAllForUser($userId);
        }

        $this->users->incrementTokenVersion($userId);

        return $this->respondSuccess([], 'Logged out successfully.');
    }

    public function me()
    {
        return $this->respondSuccess([
            'user' => $this->formatUser(AuthContext::user()),
        ], 'Authenticated user profile.');
    }

    public function forgotPassword()
    {
        $input = $this->getPayload();
        $email = strtolower(trim((string) ($input['email'] ?? '')));

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->respondError('Please enter a valid email address.', 422);
        }

        $data = [];
        $user = $this->users->findByEmail($email);

        if ($user !== null) {
            $rawToken = bin2hex(random_bytes(24));
            (new PasswordResetModel())->createResetToken((int) $user['id'], $rawToken, $this->authConfig->resetTtl);

            if (ENVIRONMENT !== 'production') {
                $data['resetToken'] = $rawToken;
                $data['expiresIn'] = $this->authConfig->resetTtl;
            }
        }

        return $this->respondSuccess(
            $data,
            'If an account with that email exists, password reset instructions have been generated.'
        );
    }

    public function resetPassword()
    {
        $input = $this->getPayload();
        $token = trim((string) ($input['token'] ?? ''));
        $pass = (string) ($input['password'] ?? '');
        $conf = $input['confirm_password'] ?? $input['confirmPassword'] ?? null;

        if ($token === '') {
            return $this->respondError('Reset token is required.', 422);
        }

        $error = $this->validatePasswordInput($pass, $conf);
        if ($error !== null) {
            return $this->respondError($error, 422);
        }

        $resets = new PasswordResetModel();
        $record = $resets->findValidReset($token);
        if ($record === null) {
            return $this->respondError('Invalid or expired password reset token.', 400);
        }

        $userId = (int) $record['user_id'];
        $this->users->update($userId, ['password' => password_hash($pass, PASSWORD_DEFAULT)]);
        $this->users->incrementTokenVersion($userId);
        $this->refreshTokens->revokeAllForUser($userId);
        $resets->markUsed((int) $record['id']);

        return $this->respondSuccess([], 'Password has been reset successfully. Please sign in.');
    }

    private function tokenResponse(array $user, string $message)
    {
        $accessToken = (new JwtService($this->authConfig))->createToken([
            'sub' => (int) $user['id'],
            'role' => $user['role'],
            'ver' => (int) $user['token_version'],
        ]);

        $refreshToken = bin2hex(random_bytes(32));
        $this->refreshTokens->storeToken((int) $user['id'], $refreshToken, $this->authConfig->refreshTtl);

        return $this->respondSuccess([
            'accessToken' => $accessToken,
            'refreshToken' => $refreshToken,
            'expiresIn' => $this->authConfig->accessTtl,
            'user' => $this->formatUser($user),
        ], $message);
    }
}
