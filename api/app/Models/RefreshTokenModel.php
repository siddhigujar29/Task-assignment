<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * Stores hashed refresh tokens for token rotation and logout revocation.
 */
class RefreshTokenModel extends Model
{
    protected $table         = 'refresh_tokens';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['user_id', 'token_hash', 'expires_at', 'revoked'];
    protected $useTimestamps = false;

    public function storeToken(int $userId, string $rawToken, int $ttlSeconds): void
    {
        $this->insert([
            'user_id'    => $userId,
            'token_hash' => hash('sha256', $rawToken),
            'expires_at' => date('Y-m-d H:i:s', time() + $ttlSeconds),
            'revoked'    => 0,
        ]);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findValidToken(string $rawToken): ?array
    {
        $record = $this->where('token_hash', hash('sha256', $rawToken))
            ->where('revoked', 0)
            ->where('expires_at >', date('Y-m-d H:i:s'))
            ->first();

        return is_array($record) ? $record : null;
    }

    public function revokeToken(string $rawToken): void
    {
        $this->where('token_hash', hash('sha256', $rawToken))
            ->set(['revoked' => 1])
            ->update();
    }

    public function revokeAllForUser(int $userId): void
    {
        $this->where('user_id', $userId)
            ->where('revoked', 0)
            ->set(['revoked' => 1])
            ->update();
    }
}
