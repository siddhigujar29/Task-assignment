<?php

namespace App\Controllers\Api;

use App\Controllers\BaseController;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * Shared request, response, and validation helpers for API controllers.
 */
abstract class BaseApiController extends BaseController
{
    /**
     * Read request body from JSON or form POST.
     *
     * @return array<string, mixed>
     */
    protected function getPayload(): array
    {
        $json = $this->request->getJSON(true);
        if (is_array($json)) {
            return $json;
        }

        $post = $this->request->getPost();

        return is_array($post) ? $post : [];
    }

    /**
     * @param array<string, mixed> $data
     */
    protected function respondSuccess(array $data = [], string $message = 'OK', int $status = 200): ResponseInterface
    {
        return $this->response->setStatusCode($status)->setJSON([
            'status'  => 'success',
            'message' => $message,
            'data'    => $data,
        ]);
    }

    protected function respondError(string $message, int $status = 400): ResponseInterface
    {
        return $this->response->setStatusCode($status)->setJSON([
            'status'  => 'error',
            'message' => $message,
        ]);
    }

    protected function validateUserProfile(string $name, string $email): ?string
    {
        if ($name === '' || strlen($name) < 2 || strlen($name) > 100) {
            return 'Full name must be between 2 and 100 characters.';
        }

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return 'Please enter a valid email address.';
        }

        return null;
    }

    /**
     * @param mixed $confirmPassword
     */
    protected function validatePasswordInput(string $password, $confirmPassword = null): ?string
    {
        if (strlen($password) < 6) {
            return 'Password must be at least 6 characters.';
        }

        if ($confirmPassword !== null && $password !== (string) $confirmPassword) {
            return 'Password and Confirm Password must match.';
        }

        return null;
    }

    /**
     * Return only safe public user fields.
     *
     * @param array<string, mixed> $user
     *
     * @return array<string, mixed>
     */
    protected function formatUser(array $user): array
    {
        return [
            'id'    => (int) $user['id'],
            'name'  => $user['name'],
            'email' => $user['email'],
            'role'  => $user['role'],
        ];
    }
}
