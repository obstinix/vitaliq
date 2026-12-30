<?php

declare(strict_types=1);

namespace Vitaliq\Support;

/**
 * Sort choices from the address. A list names its keys and the fixed SQL
 * each one means, with {dir} where the direction goes; "name" is ascending
 * and "-name" descending. Anything unknown falls back to the list's default,
 * so text from the address never reaches SQL.
 */
final class Sort
{
    /** @param array<string,string> $allowed */
    public static function clean(string $sort, array $allowed, string $default = ''): string
    {
        return isset($allowed[ltrim($sort, '-')]) ? $sort : $default;
    }

    /** @param array<string,string> $allowed */
    public static function sql(string $sort, array $allowed, string $default = ''): string
    {
        $sort = self::clean($sort, $allowed, $default);
        return str_replace('{dir}', str_starts_with($sort, '-') ? 'DESC' : 'ASC', $allowed[ltrim($sort, '-')]);
    }
}
