<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * Stores short-lived hashed password reset tokens.
 */
class PasswordResetModel extends Model
{
    protected $table         = 'password_resets';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['user_id', 'token_hash', 'expires_at', 'used'];
    protected $useTimestamps = false;

    public function createResetToken(int $userId, string $rawToken, int $ttlSeconds): void
    {
        $this->where('user_id', $userId)->where('used', 0)->set(['used' => 1])->update();

        $this->insert([
            'user_id'    => $userId,
            'token_hash' => hash('sha256', $rawToken),
            'expires_at' => date('Y-m-d H:i:s', time() + $ttlSeconds),
            'used'       => 0,
        ]);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findValidReset(string $rawToken): ?array
    {
        $record = $this->where('token_hash', hash('sha256', $rawToken))
            ->where('used', 0)
            ->where('expires_at >', date('Y-m-d H:i:s'))
            ->first();

        return is_array($record) ? $record : null;
    }

    public function markUsed(int $id): void
    {
        $this->update($id, ['used' => 1]);
    }
}
