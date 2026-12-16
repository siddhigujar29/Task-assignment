<?php

namespace Config;

use CodeIgniter\Config\BaseConfig;

/**
 * Authentication and JWT configuration loaded from environment variables.
 */
class Auth extends BaseConfig
{
    public string $jwtSecret = '';
    public int $accessTtl = 900;
    public int $refreshTtl = 604800;
    public int $resetTtl = 900;
    public string $defaultRole = 'User';

    /** @var list<string> */
    public array $allowedRoles = ['Admin', 'User'];

    public function __construct()
    {
        parent::__construct();

        $this->jwtSecret  = (string) (env('JWT_SECRET') ?? env('jwt.secret', ''));
        $this->accessTtl  = (int) (env('JWT_ACCESS_TTL') ?? env('jwt.accessTtl', 900));
        $this->refreshTtl = (int) (env('JWT_REFRESH_TTL') ?? env('jwt.refreshTtl', 604800));
        $this->resetTtl   = (int) (env('AUTH_RESET_TTL') ?? env('auth.resetTtl', 900));
    }
}
