<?php

namespace App\Controllers\Api;

use App\Libraries\AuthContext;
use App\Models\AuditLogModel;
use App\Models\RoleModel;
use App\Models\UserModel;

/**
 * Admin-only user management controller.
 */
class UserController extends BaseApiController
{
    private UserModel $users;
    private RoleModel $roles;
    private AuditLogModel $auditLogs;

    public function __construct()
    {
        $this->users     = new UserModel();
        $this->roles     = new RoleModel();
        $this->auditLogs = new AuditLogModel();
    }

    public function index()
    {
        return $this->respondSuccess([
            'users' => $this->users->getUsersWithTaskCounts(),
        ], 'Users retrieved.');
    }

    public function update(int $id)
    {
        $target = $this->users->findWithRole($id);
        if (! is_array($target)) {
            return $this->respondError('User not found.', 404);
        }

        $input = $this->getPayload();
        $name  = trim((string) ($input['name'] ?? $target['name']));
        $email = strtolower(trim((string) ($input['email'] ?? $target['email'])));
        $role  = (string) ($input['role'] ?? $target['role']);

        $error = $this->validateUserProfile($name, $email);
        if ($error !== null) {
            return $this->respondError($error, 422);
        }

        $roleId = $this->roles->findIdByName($role);
        if ($roleId === null) {
            return $this->respondError('Invalid role specified.', 422);
        }

        $existing = $this->users->findByEmail($email);
        if ($existing !== null && (int) $existing['id'] !== $id) {
            return $this->respondError('Email is already in use by another account.', 409);
        }

        if ($id === AuthContext::id() && $role !== 'Admin') {
            return $this->respondError('You cannot remove your own Admin role.', 400);
        }

        $this->users->update($id, [
            'name'    => $name,
            'email'   => $email,
            'role_id' => $roleId,
        ]);

        if ($roleId !== (int) $target['role_id']) {
            $this->users->incrementTokenVersion($id);
        }

        $this->auditLogs->record(
            AuthContext::id(),
            'UPDATE_USER',
            'user',
            $id,
            "Updated user #{$id} ({$email}, role: {$role})."
        );

        $rows = $this->users->getUsersWithTaskCounts($id);

        return $this->respondSuccess([
            'user' => $rows[0] ?? $this->formatUser($this->users->findWithRole($id)),
        ], 'User updated successfully.');
    }

    public function delete(int $id)
    {
        if ($id === AuthContext::id()) {
            return $this->respondError('You cannot delete your own account.', 400);
        }

        $target = $this->users->find($id);
        if (! is_array($target)) {
            return $this->respondError('User not found.', 404);
        }

        $this->auditLogs->record(
            AuthContext::id(),
            'DELETE_USER',
            'user',
            $id,
            "Deleted user #{$id} ({$target['name']} / {$target['email']})."
        );

        $this->users->delete($id);

        return $this->respondSuccess([], 'User deleted successfully.');
    }
}
