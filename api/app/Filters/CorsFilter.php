<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * Adds CORS headers using allowed origins from .env (`cors.allowedOrigins`).
 */
class CorsFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $response = service('response');
        $this->applyHeaders($request, $response);

        if (strtoupper($request->getMethod()) === 'OPTIONS') {
            return $response->setStatusCode(204);
        }

        return null;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        $this->applyHeaders($request, $response);

        return $response;
    }

    private function applyHeaders(RequestInterface $request, ResponseInterface $response): void
    {
        $origin  = $request->getHeaderLine('Origin');
        $rawList = (string) (env('CORS_ALLOWED_ORIGINS') ?? env('cors.allowedOrigins', 'http://localhost:5173'));
        $allowed = array_values(array_filter(array_map(
            static fn ($item) => rtrim(trim($item), '/'),
            explode(',', $rawList)
        )));

        if ($origin !== '' && in_array($origin, $allowed, true)) {
            $response->setHeader('Access-Control-Allow-Origin', $origin);
            $response->setHeader('Vary', 'Origin');
        }

        $response->setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
        $response->setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    }
}
