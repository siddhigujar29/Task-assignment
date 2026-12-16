<?php

namespace Config;

use CodeIgniter\Config\BaseConfig;

/**
 * Authentication and JWT configuration loaded from .env.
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

        $this->jwtSecret  = (string) env('jwt.secret', '');
        $this->accessTtl  = (int) env('jwt.accessTtl', 900);
        $this->refreshTtl = (int) env('jwt.refreshTtl', 604800);
        $this->resetTtl   = (int) env('auth.resetTtl', 900);
    }
}

