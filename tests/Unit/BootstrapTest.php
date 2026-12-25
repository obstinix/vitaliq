<?php

declare(strict_types=1);

namespace Vitaliq\Tests\Unit;

use PHPUnit\Framework\TestCase;

/** PHPUnit loads Composer itself, so this checks a separate process that starts the way the site does. */
final class BootstrapTest extends TestCase
{
    public function testTheApplicationCanDrawQrCodes(): void
    {
        $code = 'require ' . var_export(VQ_ROOT . '/src/bootstrap.php', true)
            . '; echo substr(Vitaliq\Services\HealthIdService::qrSvg("VQ-TEST"), 0, 400);';
        exec(escapeshellarg(PHP_BINARY) . ' -r ' . escapeshellarg(str_replace('"', "'", $code)) . ' 2>&1', $out, $status);
        $output = implode("\n", $out);
        self::assertSame(0, $status, $output);
        self::assertStringContainsString('<svg', $output);
    }
}
