<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * Handles database operations for tasks.
 */
class TaskModel extends Model
{
    protected $table         = 'tasks';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['title', 'description', 'priority', 'status', 'due_date', 'user_id'];
    protected $useTimestamps = false;

    /**
     * Fetch tasks joined with owner name. Optionally filter by owner and/or status.
     *
     * @return list<array<string, mixed>>
     */
    public function getTasksWithOwners(?int $userId = null, ?string $status = null): array
    {
        $builder = $this->db->table('tasks t')
            ->select('t.id, t.title, t.description, t.priority, t.status, t.due_date, t.user_id, u.name AS owner')
            ->join('users u', 't.user_id = u.id', 'inner')
            ->orderBy('t.id', 'DESC');

        if ($userId !== null) {
            $builder->where('t.user_id', $userId);
        }

        if ($status !== null && $status !== '' && $status !== 'All') {
            $builder->where('t.status', $status);
        }

        $rows = $builder->get()->getResultArray();

        return array_map([self::class, 'formatTask'], $rows);
    }

    /**
     * Fetch a single task joined with owner name.
     *
     * @return array<string, mixed>|null
     */
    public function findWithOwner(int $taskId): ?array
    {
        $row = $this->db->table('tasks t')
            ->select('t.id, t.title, t.description, t.priority, t.status, t.due_date, t.user_id, u.name AS owner')
            ->join('users u', 't.user_id = u.id', 'inner')
            ->where('t.id', $taskId)
            ->get()
            ->getRowArray();

        return is_array($row) ? self::formatTask($row) : null;
    }

    /**
     * @param array<string, mixed> $row
     *
     * @return array<string, mixed>
     */
    public static function formatTask(array $row): array
    {
        return [
            'id'          => (int) $row['id'],
            'title'       => $row['title'],
            'description' => $row['description'] ?? '',
            'priority'    => $row['priority'],
            'status'      => $row['status'],
            'dueDate'     => $row['due_date'],
            'userId'      => (int) $row['user_id'],
            'owner'       => $row['owner'] ?? '',
        ];
    }
}
