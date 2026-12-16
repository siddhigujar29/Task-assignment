<?php

namespace App\Controllers\Api;

use App\Libraries\AuthContext;
use App\Models\AuditLogModel;
use App\Models\TaskModel;
use App\Models\UserModel;

/**
 * Manages tasks for Users (own tasks) and Admins (all tasks).
 */
class TaskController extends BaseApiController
{
    private const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High'];
    private const ALLOWED_STATUSES   = ['To Do', 'In Progress', 'Completed'];

    private TaskModel $tasks;
    private UserModel $users;
    private AuditLogModel $auditLogs;

    public function __construct()
    {
        $this->tasks     = new TaskModel();
        $this->users     = new UserModel();
        $this->auditLogs = new AuditLogModel();
    }

    public function index()
    {
        $scope  = (string) ($this->request->getGet('scope') ?? 'all');
        $status = (string) ($this->request->getGet('status') ?? '');
        $userId = (AuthContext::isAdmin() && $scope !== 'mine') ? null : AuthContext::id();

        if ($status !== '' && $status !== 'All' && ! in_array($status, self::ALLOWED_STATUSES, true)) {
            return $this->respondError('Invalid status filter value.', 422);
        }

        return $this->respondSuccess([
            'tasks' => $this->tasks->getTasksWithOwners($userId, $status),
        ], 'Tasks retrieved.');
    }

    public function show(int $id)
    {
        $check = $this->findAuthorizedTask($id);
        if (isset($check['error'])) {
            return $this->respondError($check['error'], $check['code']);
        }

        return $this->respondSuccess([
            'task' => $this->tasks->findWithOwner($id),
        ], 'Task retrieved.');
    }

    public function create()
    {
        $check = $this->validateTaskData($this->getPayload());
        if (isset($check['error'])) {
            return $this->respondError($check['error'], $check['code']);
        }

        $data   = $check['data'];
        $taskId = (int) $this->tasks->insert($data, true);

        $this->logAdminAction('CREATE_TASK', $taskId, (int) $data['user_id'], "Created task '{$data['title']}' for user #{$data['user_id']}.");

        return $this->respondSuccess([
            'task' => $this->tasks->findWithOwner($taskId),
        ], 'Task created successfully.', 201);
    }

    public function update(int $id)
    {
        $taskCheck = $this->findAuthorizedTask($id);
        if (isset($taskCheck['error'])) {
            return $this->respondError($taskCheck['error'], $taskCheck['code']);
        }

        $existing  = $taskCheck['task'];
        $dataCheck = $this->validateTaskData($this->getPayload(), $existing);
        if (isset($dataCheck['error'])) {
            return $this->respondError($dataCheck['error'], $dataCheck['code']);
        }

        $data = $dataCheck['data'];
        $this->tasks->update($id, $data);

        $this->logAdminAction('UPDATE_TASK', $id, (int) $existing['user_id'], "Updated task #{$id} ('{$data['title']}').");

        return $this->respondSuccess([
            'task' => $this->tasks->findWithOwner($id),
        ], 'Task updated successfully.');
    }

    public function updateStatus(int $id)
    {
        $check = $this->findAuthorizedTask($id);
        if (isset($check['error'])) {
            return $this->respondError($check['error'], $check['code']);
        }

        $existing = $check['task'];
        $input    = $this->getPayload();
        $status   = (string) ($input['status'] ?? '');

        if (! in_array($status, self::ALLOWED_STATUSES, true)) {
            return $this->respondError('Invalid status value.', 422);
        }

        $this->tasks->update($id, ['status' => $status]);
        $this->logAdminAction('UPDATE_TASK_STATUS', $id, (int) $existing['user_id'], "Changed status of task #{$id} to '{$status}'.");

        return $this->respondSuccess([
            'task' => $this->tasks->findWithOwner($id),
        ], 'Task status updated.');
    }

    public function delete(int $id)
    {
        $check = $this->findAuthorizedTask($id);
        if (isset($check['error'])) {
            return $this->respondError($check['error'], $check['code']);
        }

        $existing = $check['task'];
        $this->tasks->delete($id);
        $this->logAdminAction('DELETE_TASK', $id, (int) $existing['user_id'], "Deleted task #{$id} ('{$existing['title']}').");

        return $this->respondSuccess([], 'Task deleted successfully.');
    }

    private function findAuthorizedTask(int $id): array
    {
        $task = $this->tasks->find($id);
        if (! is_array($task)) {
            return ['error' => 'Task not found.', 'code' => 404];
        }

        if (! AuthContext::isAdmin() && (int) $task['user_id'] !== AuthContext::id()) {
            return ['error' => 'Forbidden: you can only access your own tasks.', 'code' => 403];
        }

        return ['task' => $task];
    }

    private function validateTaskData(array $input, array $defaults = []): array
    {
        $title       = trim((string) ($input['title'] ?? $defaults['title'] ?? ''));
        $description = trim((string) ($input['description'] ?? $defaults['description'] ?? ''));
        $priority    = (string) ($input['priority'] ?? $defaults['priority'] ?? 'Medium');
        $status      = (string) ($input['status'] ?? $defaults['status'] ?? 'To Do');
        $dueDate     = (string) ($input['dueDate'] ?? $input['due_date'] ?? $defaults['due_date'] ?? '');

        if ($title === '' || strlen($title) > 200) {
            return ['error' => 'Task title is required (max 200 characters).', 'code' => 422];
        }

        $parsedDate = date_create_from_format('Y-m-d', $dueDate);
        if ($parsedDate === false || $parsedDate->format('Y-m-d') !== $dueDate) {
            return ['error' => 'A valid due date (YYYY-MM-DD) is required.', 'code' => 422];
        }

        if (! in_array($priority, self::ALLOWED_PRIORITIES, true)) {
            return ['error' => 'Invalid priority value.', 'code' => 422];
        }

        if (! in_array($status, self::ALLOWED_STATUSES, true)) {
            return ['error' => 'Invalid status value.', 'code' => 422];
        }

        $defaultOwner = isset($defaults['user_id']) ? (int) $defaults['user_id'] : AuthContext::id();
        $ownerCheck   = $this->resolveOwnerId($input, $defaultOwner);
        if (isset($ownerCheck['error'])) {
            return $ownerCheck;
        }

        return [
            'data' => [
                'title'       => $title,
                'description' => $description,
                'priority'    => $priority,
                'status'      => $status,
                'due_date'    => $dueDate,
                'user_id'     => $ownerCheck['userId'],
            ],
        ];
    }

    private function resolveOwnerId(array $input, int $defaultOwnerId): array
    {
        $requestedId = $input['userId'] ?? $input['user_id'] ?? null;
        if ($requestedId === null || $requestedId === '') {
            return ['userId' => $defaultOwnerId];
        }

        $targetId = (int) $requestedId;
        if (! AuthContext::isAdmin() && $targetId !== AuthContext::id()) {
            return ['error' => 'Forbidden: only admins can assign tasks to other users.', 'code' => 403];
        }

        if ($this->users->find($targetId) === null) {
            return ['error' => 'Assigned owner user not found.', 'code' => 404];
        }

        return ['userId' => $targetId];
    }

    private function logAdminAction(string $action, int $taskId, int $ownerId, string $details): void
    {
        if (AuthContext::isAdmin() && $ownerId !== AuthContext::id()) {
            $this->auditLogs->record(AuthContext::id(), $action, 'task', $taskId, $details);
        }
    }
}
