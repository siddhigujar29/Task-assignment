<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * Records and queries admin audit log entries.
 */
class AuditLogModel extends Model
{
    protected $table         = 'audit_logs';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['admin_id', 'action', 'target_type', 'target_id', 'details'];
    protected $useTimestamps = false;

    public function record(int $adminId, string $action, string $targetType, ?int $targetId, string $details): void
    {
        $this->insert([
            'admin_id'    => $adminId,
            'action'      => $action,
            'target_type' => $targetType,
            'target_id'   => $targetId,
            'details'     => $details,
        ]);
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function getRecentLogs(int $limit = 50): array
    {
        $rows = $this->db->table('audit_logs a')
            ->select('a.id, a.admin_id, u.name AS admin_name, a.action, a.target_type, a.target_id, a.details, a.created_at')
            ->join('users u', 'a.admin_id = u.id', 'inner')
            ->orderBy('a.id', 'DESC')
            ->limit($limit)
            ->get()
            ->getResultArray();

        return array_map(static function (array $row): array {
            return [
                'id'         => (int) $row['id'],
                'adminId'    => (int) $row['admin_id'],
                'adminName'  => $row['admin_name'],
                'action'     => $row['action'],
                'targetType' => $row['target_type'],
                'targetId'   => $row['target_id'] !== null ? (int) $row['target_id'] : null,
                'details'    => $row['details'] ?? '',
                'createdAt'  => $row['created_at'],
            ];
        }, $rows);
    }
}
