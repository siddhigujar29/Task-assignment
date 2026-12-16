<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * Handles database operations for users with normalized role joins.
 */
class UserModel extends Model
{
    protected $table         = 'users';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['name', 'email', 'password', 'role_id', 'token_version'];
    protected $useTimestamps = false;

    /**
     * @return array<string, mixed>|null
     */
    public function findWithRole(int $userId): ?array
    {
        $row = $this->db->table('users u')
            ->select('u.id, u.name, u.email, u.password, u.role_id, r.name AS role, u.token_version, u.created_at')
            ->join('roles r', 'u.role_id = r.id', 'inner')
            ->where('u.id', $userId)
            ->get()
            ->getRowArray();

        return is_array($row) ? $row : null;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findByEmail(string $email): ?array
    {
        $row = $this->db->table('users u')
            ->select('u.id, u.name, u.email, u.password, u.role_id, r.name AS role, u.token_version, u.created_at')
            ->join('roles r', 'u.role_id = r.id', 'inner')
            ->where('u.email', strtolower(trim($email)))
            ->get()
            ->getRowArray();

        return is_array($row) ? $row : null;
    }

    public function incrementTokenVersion(int $userId): void
    {
        $this->db->table($this->table)
            ->where('id', $userId)
            ->set('token_version', 'token_version + 1', false)
            ->update();
    }

    /**
     * List users with role and task counts using covering index aggregation on tasks.
     *
     * @return list<array<string, mixed>>
     */
    public function getUsersWithTaskCounts(?int $userId = null): array
    {
        $whereSql = $userId !== null ? 'WHERE u.id = ?' : '';
        $bindings = $userId !== null ? [$userId] : [];

        $sql = "
            SELECT
                u.id,
                u.name,
                u.email,
                r.name AS role,
                u.created_at,
                COALESCE(tc.total_tasks, 0) AS total_tasks,
                COALESCE(tc.completed_tasks, 0) AS completed_tasks
            FROM users u
            INNER JOIN roles r ON u.role_id = r.id
            LEFT JOIN (
                SELECT
                    user_id,
                    COUNT(*) AS total_tasks,
                    SUM(status = 'Completed') AS completed_tasks
                FROM tasks
                GROUP BY user_id
            ) tc ON u.id = tc.user_id
            {$whereSql}
            ORDER BY u.id ASC
        ";

        $rows = $this->db->query($sql, $bindings)->getResultArray();

        return array_map(static function (array $row): array {
            return [
                'id'             => (int) $row['id'],
                'name'           => $row['name'],
                'email'          => $row['email'],
                'role'           => $row['role'],
                'totalTasks'     => (int) ($row['total_tasks'] ?? 0),
                'completedTasks' => (int) ($row['completed_tasks'] ?? 0),
                'createdAt'      => $row['created_at'],
            ];
        }, $rows);
    }
}
