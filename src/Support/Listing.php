<?php

declare(strict_types=1);

namespace Vitaliq\Support;

/**
 * Search, sorting and paging for short lists whose columns are worked out in
 * PHP, such as stock state. Lists that grow with use do this in SQL instead.
 */
final class Listing
{
    /**
     * @param list<array<string,mixed>> $rows
     * @param list<string> $in columns the search text may appear in
     * @param array<string,callable(array<string,mixed>):mixed> $sorts heading key to the value it sorts by; empty values go last
     * @return array{rows:list<array<string,mixed>>,total:int,page:int}
     */
    public static function of(array $rows, string $q, array $in, string $sort, array $sorts, int $page, int $perPage = 25): array
    {
        $q = trim($q);
        if ($q !== '') {
            $rows = array_values(array_filter($rows, static function (array $r) use ($q, $in): bool {
                foreach ($in as $column) {
                    if (mb_stripos((string) ($r[$column] ?? ''), $q) !== false) {
                        return true;
                    }
                }
                return false;
            }));
        }
        $value = $sorts[ltrim($sort, '-')] ?? null;
        if ($value !== null) {
            $way = str_starts_with($sort, '-') ? -1 : 1;
            usort($rows, static function (array $a, array $b) use ($value, $way): int {
                [$x, $y] = [$value($a), $value($b)];
                if ($x === null || $y === null) {
                    return ($x === null) <=> ($y === null);
                }
                return $way * (is_numeric($x) && is_numeric($y) ? $x <=> $y : strnatcasecmp((string) $x, (string) $y));
            });
        }
        $total = count($rows);
        $page = max(1, min($page, (int) ceil($total / $perPage)));
        return ['rows' => array_slice($rows, ($page - 1) * $perPage, $perPage), 'total' => $total, 'page' => $page];
    }
}
