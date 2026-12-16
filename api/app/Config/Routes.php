<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->get('/', 'Home::index');

$routes->group('api', ['namespace' => 'App\Controllers\Api'], static function (RouteCollection $routes) {
    $routes->options('(:any)', static function () {
        return service('response')->setStatusCode(204);
    });

    // Public authentication endpoints
    $routes->post('auth/register', 'AuthController::register');
    $routes->post('auth/login', 'AuthController::login');
    $routes->post('auth/refresh', 'AuthController::refresh');
    $routes->post('auth/forgot-password', 'AuthController::forgotPassword');
    $routes->post('auth/reset-password', 'AuthController::resetPassword');

    // Authenticated endpoints (401 when missing/invalid/expired JWT)
    $routes->get('auth/me', 'AuthController::me', ['filter' => 'jwtAuth']);
    $routes->post('auth/logout', 'AuthController::logout', ['filter' => 'jwtAuth']);

    $routes->get('tasks', 'TaskController::index', ['filter' => 'jwtAuth']);
    $routes->get('tasks/(:num)', 'TaskController::show/$1', ['filter' => 'jwtAuth']);
    $routes->post('tasks', 'TaskController::create', ['filter' => 'jwtAuth']);
    $routes->put('tasks/(:num)', 'TaskController::update/$1', ['filter' => 'jwtAuth']);
    $routes->patch('tasks/(:num)/status', 'TaskController::updateStatus/$1', ['filter' => 'jwtAuth']);
    $routes->delete('tasks/(:num)', 'TaskController::delete/$1', ['filter' => 'jwtAuth']);

    // Admin-only endpoints (401 if unauthenticated, 403 if non-admin)
    $routes->get('users', 'UserController::index', ['filter' => 'adminOnly']);
    $routes->put('users/(:num)', 'UserController::update/$1', ['filter' => 'adminOnly']);
    $routes->delete('users/(:num)', 'UserController::delete/$1', ['filter' => 'adminOnly']);
    $routes->get('audit-logs', 'AuditLogController::index', ['filter' => 'adminOnly']);
});
