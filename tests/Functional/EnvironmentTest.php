<?php

declare(strict_types=1);

namespace Vitaliq\Tests\Functional;

use Vitaliq\Services\LaboratoryService;
use Vitaliq\Support\Environment;
use Vitaliq\Tests\HttpTestCase;

/** Environment names, the administrator's switcher, and the sortable lab lists. */
final class EnvironmentTest extends HttpTestCase
{
    public function testEachPageNamesItsEnvironment(): void
    {
        $this->assertSame('Care', Environment::current('patient', '/patient/requests/4'));
        $this->assertSame('Labs', Environment::current('phlebotomist', '/staff'));
        $this->assertSame('Labs', Environment::current('admin', '/lab/samples'));
        $this->assertSame('Intelligence', Environment::current('officer', '/account'));
        $this->assertSame('Control', Environment::current('admin', '/account'));
        $this->assertSame('STQA lab', Environment::current('admin', '/qa/runs'));
    }

    public function testOnlySomeoneWithSeveralEnvironmentsGetsASwitcher(): void
    {
        $this->createUser('lab', 'bench@vitaliq.test');
        $this->signIn('bench@vitaliq.test');
        $this->assertStringNotContainsString('env-switch', $this->get('/lab')->body);
        $this->assertSame(403, $this->get('/surveillance')->status, 'The server refuses, whatever the menu shows');

        $this->newBrowser();
        $this->createAdmin();
        $this->signIn('admin@vitaliq.test');
        foreach (['/admin', '/lab', '/surveillance'] as $path) {
            $body = $this->get($path)->body;
            $this->assertStringContainsString('env-switch', $body, $path);
            foreach (['/admin', '/lab', '/surveillance'] as $href) {
                $this->assertStringContainsString('href="' . $href . '"', $body, $path);
            }
        }
    }

    public function testEveryLinkInAnAdministratorsMenusOpens(): void
    {
        $this->createAdmin();
        $this->signIn('admin@vitaliq.test');
        foreach (['/admin', '/lab', '/surveillance', '/qa'] as $path) {
            preg_match('/<nav class="vq-nav".*?<\/nav>/s', $this->get($path)->body, $nav);
            preg_match_all('/href="([^"]+)"/', $nav[0] ?? '', $links);
            $this->assertNotSame([], $links[1]);
            foreach (array_unique($links[1]) as $href) {
                $this->assertSame(200, $this->get($href)->status, "$path menu: $href");
            }
        }
    }

    public function testAdministratorListsSortBothWays(): void
    {
        $this->createAdmin();
        $this->createUser('lab', 'aaa@vitaliq.test');
        $this->createUser('officer', 'zzz@vitaliq.test');
        $this->signIn('admin@vitaliq.test');
        $order = function (string $sort): array {
            preg_match_all('/data-label="Email">([^<]+)</', $this->get('/admin/users', ['sort' => $sort])->body, $m);
            return $m[1];
        };
        $this->assertSame(['aaa@vitaliq.test', 'admin@vitaliq.test', 'zzz@vitaliq.test'], $order('email'));
        $this->assertSame(['zzz@vitaliq.test', 'admin@vitaliq.test', 'aaa@vitaliq.test'], $order('-email'));
        foreach (['reference', '-patient', 'submitted', '-status', 'preferred', 'oldest', "'; --"] as $sort) {
            $this->assertSame(200, $this->get('/admin/requests', ['status' => 'all', 'sort' => $sort])->status, $sort);
            $this->assertSame(200, $this->get('/admin/reports', ['sort' => $sort])->status, $sort);
        }
    }

    public function testLabListsSortSearchAndIgnoreUnknownSorts(): void
    {
        $this->createUser('lab', 'bench@vitaliq.test');
        $this->signIn('bench@vitaliq.test');
        $lab = $this->app->service(LaboratoryService::class);
        foreach (array_keys(LaboratoryService::SAMPLE_SORTS) as $key) {
            $lab->samples('', '', 1, 25, $key);
            $lab->samples('received', 'x', 2, 25, '-' . $key);
            $this->assertSame(200, $this->get('/lab/samples', ['sort' => '-' . $key])->status);
        }
        foreach (array_keys(LaboratoryService::ORDER_SORTS) as $key) {
            $lab->orders('', '', 1, 25, '-' . $key);
            $this->assertSame(200, $this->get('/lab/orders', ['sort' => $key])->status);
        }
        $this->assertSame(200, $this->get('/lab/samples', ['sort' => 'barcode; DROP TABLE lab_samples'])->status);
        $this->assertSame(0, (int) $this->db->value('SELECT COUNT(*) FROM lab_samples'), 'The table is still there');
    }
}
