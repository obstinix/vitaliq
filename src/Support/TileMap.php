<?php

declare(strict_types=1);

namespace Vitaliq\Support;

/**
 * Where each state and union territory sits on the tile map: one square each,
 * in its approximate position. The surveillance map and the homepage's film
 * both read this, so the two never disagree.
 */
final class TileMap
{
    /** code => [row, column] */
    public const POSITIONS = [
        'JK' => [0, 2], 'LA' => [0, 3], 'CH' => [1, 0], 'PB' => [1, 1], 'HP' => [1, 2], 'UK' => [1, 3],
        'HR' => [2, 1], 'DL' => [2, 2], 'UP' => [2, 3], 'BR' => [2, 4], 'SK' => [2, 5], 'AS' => [2, 6], 'AR' => [2, 7],
        'RJ' => [3, 1], 'MP' => [3, 2], 'CG' => [3, 3], 'JH' => [3, 4], 'WB' => [3, 5], 'ML' => [3, 6], 'NL' => [3, 7],
        'GJ' => [4, 0], 'DH' => [4, 1], 'MH' => [4, 2], 'TG' => [4, 3], 'OD' => [4, 4], 'TR' => [4, 6], 'MN' => [4, 7],
        'GA' => [5, 1], 'KA' => [5, 2], 'AP' => [5, 3], 'MZ' => [5, 7],
        'LD' => [6, 0], 'KL' => [6, 2], 'TN' => [6, 3], 'PY' => [6, 4], 'AN' => [6, 6],
    ];

    /**
     * The least the public needs to draw the map: a level from 0 to 4 for each
     * state. Counts and rates stay on the server, and level 0 already stands
     * for "too few tests to say".
     *
     * @param list<array<string,mixed>> $tiles from SurveillanceService::map()
     * @return list<array{0:string,1:int,2:int,3:int}> code, row, column, level
     */
    public static function levels(array $tiles): array
    {
        $levels = array_column($tiles, 'level', 'code');
        $out = [];
        foreach (self::POSITIONS as $code => [$row, $column]) {
            $out[] = [$code, $row, $column, (int) ($levels[$code] ?? 0)];
        }
        return $out;
    }
}
