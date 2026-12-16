<?php

namespace App\Libraries;

use Config\Auth as AuthConfig;
use RuntimeException;

/**
 * Simple HMAC-SHA256 JWT encoder and verifier with expiry support.
 */
class JwtService
{
    private AuthConfig $config;

    public function __construct(?AuthConfig $config = null)
    {
        $this->config = $config ?? config(AuthConfig::class);
    }

    /**
     * Create a signed JWT access token with issued-at and expiry claims.
     *
     * @param array<string, mixed> $claims
     */
    public function createToken(array $claims): string
    {
        $secret = $this->getSecret();
        $now    = time();

        $header  = $this->base64UrlEncode((string) json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload = $this->base64UrlEncode((string) json_encode(array_merge($claims, [
            'iat' => $now,
            'exp' => $now + $this->config->accessTtl,
        ])));

        $signature = $this->sign("{$header}.{$payload}", $secret);

        return "{$header}.{$payload}.{$signature}";
    }

    /**
     * Verify token signature and expiry; returns decoded claims or null.
     *
     * @return array<string, mixed>|null
     */
    public function verifyToken(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$headerB64, $payloadB64, $signatureB64] = $parts;
        $secret = $this->getSecret();

        $expectedSig = $this->sign("{$headerB64}.{$payloadB64}", $secret);
        if (! hash_equals($expectedSig, $signatureB64)) {
            return null;
        }

        $payloadJson = $this->base64UrlDecode($payloadB64);
        $payload     = json_decode($payloadJson, true);

        if (! is_array($payload)) {
            return null;
        }

        if (! isset($payload['exp']) || time() >= (int) $payload['exp']) {
            return null;
        }

        return $payload;
    }

    private function getSecret(): string
    {
        if ($this->config->jwtSecret === '') {
            throw new RuntimeException('JWT secret is not configured in .env (jwt.secret).');
        }

        return $this->config->jwtSecret;
    }

    private function sign(string $data, string $secret): string
    {
        return $this->base64UrlEncode(hash_hmac('sha256', $data, $secret, true));
    }

    private function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private function base64UrlDecode(string $data): string
    {
        $padding = strlen($data) % 4;
        if ($padding > 0) {
            $data .= str_repeat('=', 4 - $padding);
        }

        return (string) base64_decode(strtr($data, '-_', '+/'), true);
    }
}
