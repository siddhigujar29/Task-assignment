<?php

namespace App\Filters;

use App\Libraries\AuthContext;
use App\Libraries\JwtService;
use App\Models\UserModel;
use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * Verifies the Bearer JWT on protected routes and returns 401 when missing or invalid.
 */
class JwtAuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        AuthContext::setUser(null);

        $token = $this->extractBearerToken($request);
        if ($token === null) {
            return $this->unauthorized('Authentication token is required.');
        }

        $payload = (new JwtService())->verifyToken($token);
        if ($payload === null || empty($payload['sub'])) {
            return $this->unauthorized('Invalid or expired authentication token.');
        }

        $userModel = new UserModel();
        $user      = $userModel->findWithRole((int) $payload['sub']);

        if (! $user || (int) $user['token_version'] !== (int) ($payload['ver'] ?? 0)) {
            return $this->unauthorized('Session is no longer valid. Please sign in again.');
        }

        unset($user['password']);
        AuthContext::setUser($user);

        return null;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        return null;
    }

    private function extractBearerToken(RequestInterface $request): ?string
    {
        $header = $request->getHeaderLine('Authorization');
        if ($header === '') {
            $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        }

        if (preg_match('/^Bearer\s+(\S+)$/i', trim($header), $matches)) {
            return $matches[1];
        }

        return null;
    }

    private function unauthorized(string $message): ResponseInterface
    {
        return service('response')
            ->setStatusCode(401)
            ->setJSON([
                'status'  => 'error',
                'message' => $message,
            ]);
    }
}
