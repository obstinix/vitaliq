<?php

declare(strict_types=1);

namespace Vitaliq\Support;

/**
 * The four environments. This only names them and decides which to offer as
 * links; the route table's role and permission checks decide who gets in.
 */
final class Environment
{
    /** key => [name, start page, path prefixes, roles its routes admit, permission of the start page] */
    private const ALL = [
        'care' => ['Care', '/patient', ['/patient'], ['patient'], null],
        'labs' => ['Labs', '/lab', ['/lab', '/staff'], ['lab', 'admin'], null],
        'intelligence' => ['Intelligence', '/surveillance', ['/surveillance'], ['officer', 'admin'], 'surveillance.view'],
        'control' => ['Control', '/admin', ['/admin'], ['admin'], null],
    ];

    private const HOME = ['patient' => 'care', 'lab' => 'labs', 'phlebotomist' => 'labs', 'officer' => 'intelligence', 'admin' => 'control'];

    /** The environment a page belongs to. Shared pages, such as the account, belong to the role's own. */
    public static function current(string $role, string $path): string
    {
        if ($role === 'qa' || $path === '/qa' || str_starts_with($path, '/qa/')) {
            return 'STQA lab'; // a tool beside the product, not one of its environments
        }
        foreach (self::ALL as [$name, , $prefixes]) {
            foreach ($prefixes as $prefix) {
                if ($path === $prefix || str_starts_with($path, $prefix . '/')) {
                    return $name;
                }
            }
        }
        return self::ALL[self::HOME[$role] ?? 'care'][0];
    }

    /**
     * @param callable(string):bool $can
     * @return list<array{name:string,href:string}>
     */
    public static function available(string $role, callable $can): array
    {
        $out = [];
        foreach (self::ALL as [$name, $href, , $roles, $permission]) {
            if (in_array($role, $roles, true) && ($permission === null || $can($permission))) {
                $out[] = ['name' => $name, 'href' => $href];
            }
        }
        return $out;
    }
}
