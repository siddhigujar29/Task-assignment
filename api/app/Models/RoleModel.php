<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * Handles role lookups in the normalized roles table.
 */
class RoleModel extends Model
{
    protected $table         = 'roles';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['name'];
    protected $useTimestamps = false;

    public function findIdByName(string $name): ?int
    {
        $row = $this->where('name', trim($name))->first();

        return is_array($row) ? (int) $row['id'] : null;
    }

    /**
     * @return list<string>
     */
    public function getRoleNames(): array
    {
        $rows = $this->select('name')->orderBy('id', 'ASC')->findAll();

        return array_column($rows, 'name');
    }
}
