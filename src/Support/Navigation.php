<?php

declare(strict_types=1);

namespace Vitaliq\Support;

use Vitaliq\Core\Router;

/**
 * Role-aware sidebar. Each role has groups of links; a link is shown only
 * when a GET route exists for it and the user holds its permission, so the
 * navigation never points at a page the user cannot open. No icon is used
 * twice in the same menu.
 */
final class Navigation
{
    /**
     * The public site's menu: the masthead, the drawer and the footer all
     * read it, so a page offered on a desktop is never missing on a phone.
     *
     * @var array<string,list<array{0:string,1:string,2:string}>>
     */
    public const PUBLIC = [
        'Platform' => [
            ['/#care', 'Care', 'Requests, results and records for patients'],
            ['/#labs', 'Labs', 'Samples, checks and verified results'],
            ['/#intelligence', 'Intelligence', 'Trends, maps and outbreak alerts'],
            ['/#control', 'Control', 'Permissions, audit and backups'],
        ],
        'Health information' => [
            ['/covid-19', 'COVID-19', 'What it is and how it spreads'],
            ['/symptoms', 'Symptoms', 'Common symptoms and warning signs'],
            ['/prevention', 'Prevention', 'How to lower the risk'],
            ['/testing', 'About tests', 'Which test, and when'],
            ['/faq', 'Questions', 'Short answers with sources'],
            ['/announcements', 'Announcements', 'Updates and where they came from'],
            ['/community', 'Community', 'Questions from readers'],
        ],
        'Data and tools' => [
            ['/statistics', 'Statistics', ''],
            ['/track', 'Track a test', ''],
            ['/verify', 'Verify a report', ''],
            ['/developers', 'Developers', ''],
        ],
    ];

    /**
     * Groups per role: heading => list of [path, label, icon, permission|null].
     *
     * @var array<string,array<string,list<array{0:string,1:string,2:string,3?:string}>>>
     */
    private const MENUS = [
        'patient' => [
            'Your care' => [
                ['/patient', 'Overview', 'home'],
                ['/patient/appointments', 'Appointments', 'calendar'],
                ['/patient/requests', 'Tests and results', 'tube'],
                ['/patient/timeline', 'Health timeline', 'timeline'],
                ['/patient/triage', 'Check symptoms', 'stethoscope'],
                ['/patient/assistant', 'Ask the assistant', 'help'],
            ],
            'Your records' => [
                ['/patient/passport', 'Health passport', 'id'],
                ['/patient/health-id', 'QR health ID', 'qr'],
                ['/patient/family', 'Family profiles', 'family'],
                ['/patient/documents', 'Document vault', 'folder'],
                ['/patient/contacts', 'Emergency contacts', 'phone'],
                ['/patient/medicines', 'Medicine checker', 'pill'],
                ['/patient/link', 'Link a request', 'link'],
                ['/patient/feedback', 'Feedback', 'thumbs-up'],
            ],
        ],
        'phlebotomist' => [
            'Field work' => [
                ['/staff', 'Your collections', 'list'],
                ['/staff/schedule', 'Your shifts', 'clock'],
            ],
        ],
        'lab' => [
            'Bench' => [
                ['/lab', 'Overview', 'home'],
                ['/lab/samples', 'Samples', 'tube', 'lab.samples'],
                ['/lab/scan', 'Scan a barcode', 'scan', 'lab.samples'],
                ['/lab/orders', 'Test orders', 'list', 'lab.orders'],
                ['/lab/verify', 'Awaiting verification', 'double-check', 'lab.verify'],
            ],
            'Lab resources' => [
                ['/lab/inventory', 'Inventory', 'box', 'lab.inventory'],
                ['/lab/equipment', 'Equipment', 'gauge', 'lab.equipment'],
                ['/lab/catalogue', 'Test catalogue', 'book', 'lab.orders'],
                ['/lab/performance', 'Workload and turnaround', 'chart', 'lab.analytics'],
                ['/staff/schedule', 'Your shifts', 'clock'],
            ],
        ],
        'officer' => [
            'Surveillance' => [
                ['/surveillance', 'Overview', 'home', 'surveillance.view'],
                ['/surveillance/map', 'Map by state', 'map', 'surveillance.view'],
                ['/surveillance/trends', 'Trends and seasons', 'chart', 'surveillance.view'],
                ['/surveillance/demographics', 'Demographics', 'users', 'surveillance.view'],
                ['/surveillance/facilities', 'Facility comparison', 'building', 'surveillance.view'],
                ['/surveillance/alerts', 'Outbreak alerts', 'alert', 'surveillance.alerts'],
            ],
            'Data' => [
                ['/surveillance/imports', 'Imports', 'upload', 'surveillance.import'],
                ['/surveillance/quality', 'Data quality', 'check-circle', 'surveillance.view'],
                ['/surveillance/reports', 'Reports', 'file', 'surveillance.view'],
            ],
        ],
        'admin' => [
            'Operations' => [
                ['/admin', 'Overview', 'home'],
                ['/admin/requests', 'Requests', 'list'],
                ['/admin/appointments', 'Appointments', 'calendar'],
                ['/admin/reports', 'Reports', 'file'],
                ['/admin/phlebotomists', 'Phlebotomists', 'user-check'],
                ['/admin/schedule', 'Staff schedule', 'clock', 'admin.schedule'],
                ['/lab', 'Laboratory', 'beaker'],
                ['/surveillance', 'Surveillance', 'radar'],
            ],
            'Community' => [
                ['/admin/comments', 'Comments', 'message'],
                ['/admin/announcements', 'Announcements', 'megaphone'],
                ['/admin/broadcasts', 'Broadcasts', 'send', 'admin.broadcast'],
                ['/admin/feedback', 'Patient feedback', 'thumbs-up'],
            ],
            'Governance' => [
                ['/admin/users', 'Users', 'users'],
                ['/admin/roles', 'Roles and permissions', 'key', 'admin.rbac'],
                ['/admin/facilities', 'Facilities', 'building', 'admin.facilities'],
                ['/admin/audit', 'Audit log', 'history'],
                ['/admin/audit/analytics', 'Audit analytics', 'bars'],
                ['/admin/alert-rules', 'Alert rules', 'alert', 'admin.alerts'],
                ['/admin/api-keys', 'API keys', 'code', 'admin.api'],
                ['/admin/system', 'System health', 'activity', 'admin.system'],
                ['/admin/backups', 'Backups', 'database', 'admin.backups'],
                ['/admin/retention', 'Data retention', 'archive', 'admin.retention'],
                ['/qa', 'STQA lab', 'clipboard-check'],
            ],
        ],
        'qa' => [
            'STQA lab' => [
                ['/qa', 'Overview', 'home'],
                ['/qa/validator', 'Rule tester', 'check-circle'],
                ['/qa/cases', 'Test cases', 'clipboard-check'],
                ['/qa/runs', 'Executions', 'history'],
                ['/qa/defects', 'Defects', 'bug'],
            ],
        ],
    ];

    private const ACCOUNT = [
        ['/account', 'Profile', 'user'],
        ['/account/security', 'Security', 'lock'],
        ['/account/preferences', 'Preferences', 'sliders'],
        ['/notifications', 'Notifications', 'bell'],
    ];

    /**
     * @param callable(string):bool|null $can permission check; null allows every link
     * @return array<string,list<array{href:string,label:string,icon:string}>>
     */
    public static function for(string $role, Router $router, ?callable $can = null, string $path = '/'): array
    {
        $menus = self::MENUS[$role] ?? [];
        if ($role === 'admin' && str_starts_with($path, '/qa')) {
            $menus = self::MENUS['qa'] + ['Operations' => [['/admin', 'Back to operations', 'exit']]];
        }
        // An administrator inside another environment sees that environment's menu.
        foreach (['/lab' => 'lab', '/surveillance' => 'officer'] as $prefix => $menu) {
            if ($role === 'admin' && ($path === $prefix || str_starts_with($path, $prefix . '/'))) {
                $menus = array_map(static fn (array $links): array => array_values(array_filter($links, static fn (array $l): bool => str_starts_with($l[0], $prefix))), self::MENUS[$menu])
                    + ['Control' => [['/admin', 'Back to operations', 'exit']]];
            }
        }
        $menus['Account'] = self::ACCOUNT;

        $routes = [];
        foreach ($router->list() as $r) {
            if ($r['method'] === 'GET') {
                $routes[$r['pattern']] = true;
            }
        }

        $out = [];
        foreach ($menus as $heading => $links) {
            foreach ($links as $link) {
                if (!isset($routes[$link[0]])) {
                    continue;
                }
                if (isset($link[3]) && $can !== null && !$can($link[3])) {
                    continue;
                }
                $out[$heading][] = ['href' => $link[0], 'label' => $link[1], 'icon' => $link[2]];
            }
        }
        return $out;
    }

    /**
     * The longest matching prefix wins, so /patient/requests/12 highlights
     * "Tests and results".
     *
     * @param array<string,list<array{href:string,label:string,icon:string}>> $sections
     */
    public static function active(array $sections, string $path): string
    {
        $active = '';
        foreach ($sections as $links) {
            foreach ($links as $link) {
                $href = $link['href'];
                if (($path === $href || str_starts_with($path, $href . '/')) && strlen($href) > strlen($active)) {
                    $active = $href;
                }
            }
        }
        return $active;
    }
}
