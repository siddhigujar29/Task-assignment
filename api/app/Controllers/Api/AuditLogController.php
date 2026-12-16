<?php

namespace App\Controllers\Api;

use App\Models\AuditLogModel;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * Exposes admin audit logs (Admin only).
 */
class AuditLogController extends BaseApiController
{
    public function index(): ResponseInterface
    {
        $limit = (int) ($this->request->getGet('limit') ?? 50);
        $limit = max(1, min($limit, 100));

        return $this->respondSuccess([
            'logs' => (new AuditLogModel())->getRecentLogs($limit),
        ], 'Audit logs retrieved.');
    }
}
