<?php

declare(strict_types=1);

namespace Vitaliq\Tests\Functional;

use Vitaliq\Services\DefectService;
use Vitaliq\Support\Listing;
use Vitaliq\Tests\HttpTestCase;

/** Lists that used to stop at a fixed number of rows: every row can now be found. */
final class LongListsTest extends HttpTestCase
{
    /** @param array<string,mixed> $columns */
    private function add(string $table, array $columns): int
    {
        $names = array_keys($columns);
        return $this->db->insert("INSERT INTO {$table} (" . implode(', ', $names) . ') VALUES (:' . implode(', :', $names) . ')', $columns);
    }

    private function defect(int $n, string $title, string $severity = 'minor'): int
    {
        $text = ['description' => 'x', 'steps_to_reproduce' => 'x', 'expected_behaviour' => 'x', 'actual_behaviour' => 'x'];
        return $this->add('defects', ['code' => sprintf('T-%04d', $n), 'title' => $title, 'severity' => $severity, 'priority' => 'low', 'module' => 'lists', 'origin' => 'demo', 'created_at' => '2026-10-01 10:00:00'] + $text);
    }

    /** The first cell of each row, in order. @return list<string> */
    private function firstCells(string $html): array
    {
        preg_match_all('~<tbody>.*</tbody>~sU', $html, $bodies);
        preg_match_all('~<tr>\s*<td[^>]*>(.*)</td>~sU', implode('', $bodies[0]), $m);
        return array_map(static fn (string $c): string => trim((string) preg_replace('/\s+/', ' ', strip_tags($c))), $m[1]);
    }

    public function testDefectsPastTheOldLimitCanBeReachedSortedAndSearched(): void
    {
        $oldest = $this->defect(1, 'The very first defect', 'critical');
        for ($i = 2; $i <= 205; $i++) {
            $this->defect($i, 'Routine defect');
        }
        $this->createAdmin();
        $this->signIn('admin@vitaliq.test');

        $this->assertStringContainsString('Page 1 of 9', $this->get('/qa/defects')->body);
        $this->assertSame(['T-0005', 'T-0004', 'T-0003', 'T-0002', 'T-0001'], $this->firstCells($this->get('/qa/defects', ['sort' => '-code', 'page' => '9'])->body));
        $this->assertSame('T-0001', $this->firstCells($this->get('/qa/defects', ['sort' => 'severity'])->body)[0], 'Worst first');
        $this->assertSame(['T-0001'], $this->firstCells($this->get('/qa/defects', ['q' => 'very first'])->body));
        $this->assertSame([], $this->firstCells($this->get('/qa/defects', ['q' => '%'])->body), 'A percent sign is text, not a wildcard');
        $this->assertSame(200, $this->get('/qa/defects', ['sort' => 'id; DROP TABLE defects'])->status);

        $service = $this->app->service(DefectService::class);
        $this->assertArrayNotHasKey($oldest, $service->options());
        $this->assertArrayHasKey($oldest, $service->options($oldest), 'A linked defect stays in the menu however old it is');
    }

    public function testOutbreakAlertsPageAndTheOpenCountIgnoresTheFilter(): void
    {
        $this->createUser('officer', 'officer@vitaliq.test');
        $rule = $this->add('surveillance_thresholds', ['disease' => 'dengue', 'state_code' => null, 'method' => 'count', 'threshold' => 5, 'created_at' => '2026-10-01 10:00:00']);
        $day = new \DateTimeImmutable('2025-01-01');
        for ($i = 1; $i <= 205; $i++) {
            $end = $day->modify("+{$i} days")->format('Y-m-d');
            $this->add('outbreak_alerts', ['threshold_id' => $rule, 'disease' => $i === 1 ? 'malaria' : 'dengue', 'state_code' => $i === 2 ? 'KL' : 'KA', 'window_start' => $end, 'window_end' => $end,
                'tests' => 300, 'positives' => $i, 'observed' => $i, 'status' => $i <= 3 ? 'open' : 'closed', 'created_at' => '2026-10-01 10:00:00']);
        }
        $this->signIn('officer@vitaliq.test');
        $this->assertStringContainsString('Page 1 of 9', $this->get('/surveillance/alerts')->body);
        $closed = $this->get('/surveillance/alerts', ['status' => 'closed'])->body;
        $this->assertStringContainsString('202 records', $closed);
        $this->assertMatchesRegularExpression('~<p>3 open ·~', $closed);
        $this->assertCount(1, $this->firstCells($this->get('/surveillance/alerts', ['q' => 'Kerala'])->body));
        $this->assertStringStartsWith('Karnataka · Malaria', $this->firstCells($this->get('/surveillance/alerts', ['q' => 'malar'])->body)[0]);
        $this->assertStringContainsString('205 / 300', $this->get('/surveillance/alerts', ['sort' => '-positives'])->body);
    }

    public function testPatientFeedbackPagesAndCanStartWithTheLowestRating(): void
    {
        $patient = $this->createPatient();
        for ($i = 1; $i <= 105; $i++) {
            $this->add('patient_feedback', ['user_id' => $patient, 'rating' => $i === 1 ? 1 : 5, 'category' => 'staff', 'comments' => $i === 1 ? 'The queue was far too long' : "Fine {$i}", 'created_at' => '2026-10-01 10:00:00']);
        }
        $this->createAdmin();
        $this->signIn('admin@vitaliq.test');
        $first = $this->get('/admin/feedback')->body;
        $this->assertStringContainsString('Page 1 of 5', $first);
        $this->assertStringNotContainsString('far too long', $first);
        foreach ([['page' => '5'], ['sort' => 'lowest'], ['sort' => 'oldest'], ['q' => 'queue']] as $query) {
            $this->assertStringContainsString('far too long', $this->get('/admin/feedback', $query)->body, json_encode($query) ?: '');
        }
        $this->assertStringContainsString('No feedback matches', $this->get('/admin/feedback', ['q' => 'nothing like this'])->body);
    }

    public function testStockEquipmentAndFacilitiesPageSortAndSearch(): void
    {
        $now = '2026-10-01 10:00:00';
        for ($i = 1; $i <= 30; $i++) {
            $item = $this->add('lab_inventory_items', ['sku' => sprintf('ZX-%03d', $i), 'name' => "Reagent {$i}", 'category' => 'reagent', 'unit' => 'mL', 'reorder_level' => 5, 'created_at' => $now]);
            if ($i !== 30) {
                $this->add('lab_inventory_lots', ['item_id' => $item, 'lot_no' => 'L1', 'quantity' => 100 + $i, 'received_at' => $now]);
            }
            $this->add('lab_equipment', ['asset_tag' => sprintf('EQ-%03d', $i), 'name' => "Analyser {$i}", 'calibration_due_on' => $i === 30 ? '2020-01-01' : '2099-01-01', 'created_at' => $now]);
            $this->add('facilities', ['code' => sprintf('F%03d', $i), 'name' => "Clinic {$i}", 'kind' => 'clinic', 'city' => $i === 30 ? 'Kochi' : 'Pune', 'state_code' => $i === 30 ? 'KL' : 'MH', 'created_at' => $now]);
        }
        $this->createAdmin();
        $this->signIn('admin@vitaliq.test');
        foreach ([['/lab/inventory', 'state', 'zx-030', 'Reagent 30'], ['/lab/equipment', 'calibration', 'eq-030', 'Analyser 30'], ['/admin/facilities', '-name', 'kochi', 'Clinic 30']] as [$path, $worst, $search, $name]) {
            $page = $this->get($path);
            $this->assertSame(200, $page->status, $path);
            $this->assertCount(25, $this->firstCells($page->body), $path);
            $this->assertStringContainsString('Page 1 of ', $page->body);
            $this->assertStringStartsWith($name, $this->firstCells($this->get($path, ['sort' => $worst])->body)[0], "$path sorted");
            $found = $this->firstCells($this->get($path, ['q' => $search])->body);
            $this->assertCount(1, $found, "$path searched");
            $this->assertStringStartsWith($name, $found[0]);
            $this->assertNotSame([], $this->firstCells($this->get($path, ['page' => '999'])->body), 'A page past the end shows the last one');
        }
        $this->assertStringContainsString('30 items', $this->get('/lab/inventory', ['q' => 'zx-030'])->body, 'The totals above the list cover everything');
    }

    public function testShortListsSortNumbersAsNumbersAndPutEmptyValuesLast(): void
    {
        $rows = [['n' => '10'], ['n' => null], ['n' => '9'], ['n' => '100']];
        $by = ['n' => static fn (array $r) => $r['n']];
        $this->assertSame(['9', '10', '100', null], array_column(Listing::of($rows, '', [], 'n', $by, 1)['rows'], 'n'));
        $this->assertSame(['100', '10', '9', null], array_column(Listing::of($rows, '', [], '-n', $by, 1)['rows'], 'n'));
        $this->assertSame(['rows' => [], 'total' => 0, 'page' => 1], Listing::of([], 'x', ['n'], 'n', $by, 3));
    }
}
