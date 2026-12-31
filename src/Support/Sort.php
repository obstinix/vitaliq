<?php

declare(strict_types=1);

namespace Vitaliq\Support;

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
