<?php

use App\Kernel;

require_once dirname(__DIR__).'/vendor/autoload_runtime.php';

return function (array $context): Kernel {
    $env = $context['env'] ?? $_ENV['APP_ENV'] ?? $_SERVER['APP_ENV'] ?? getenv('APP_ENV') ?: 'dev';
    $debugRaw = $context['debug'] ?? $_ENV['APP_DEBUG'] ?? $_SERVER['APP_DEBUG'] ?? getenv('APP_DEBUG') ?: '1';
    $debug = filter_var($debugRaw, \FILTER_VALIDATE_BOOL);
    return new Kernel($env, $debug);
};
