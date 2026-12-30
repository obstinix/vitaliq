<?php

declare(strict_types=1);

namespace Vitaliq\Tests\Integration;

use PHPUnit\Framework\Attributes\DataProvider;
use Vitaliq\Core\Router;
use Vitaliq\Support\Icon;
use Vitaliq\Support\Labels;
use Vitaliq\Support\Navigation;
use Vitaliq\Support\SampleFilm;
use Vitaliq\Support\TileMap;
use Vitaliq\Tests\HttpTestCase;

/** The bar, drawer, icons, and the homepage's film. */
final class PublicMenuTest extends HttpTestCase
{
    private function between(string $html, string $from, string $to): string
    {
        $start = strpos($html, $from);
        $this->assertNotFalse($start, "Missing: $from");
        $end = strpos($html, $to, $start);
        $this->assertNotFalse($end, "Missing: $to");
        return substr($html, $start, $end - $start);
    }

    /** @return list<string> */
    private function links(string $html): array
    {
        preg_match_all('/<a [^>]*href="([^"]+)"/', $html, $m);
        return array_values(array_unique($m[1]));
    }

    public function testTheDrawerHoldsEveryPublicDestination(): void
    {
        foreach (['/', '/symptoms'] as $page) {
            $html = $this->get($page)->body;
            $header = array_diff($this->links($this->between($html, '<header class="bar"', '</header>')), ['#site-menu', '/']);
            $drawer = $this->between($html, 'id="site-menu"', '<main');
            $links = $this->links($drawer);
            $menu = array_merge(...array_map(static fn (array $g): array => array_column($g, 0), array_values(Navigation::PUBLIC)));
            $wanted = array_merge($header, $menu, ['/test/new', '/track', '/verify', '/login', 'tel:112']);
            $this->assertSame([], array_values(array_diff($wanted, $links)), "Missing from the drawer on $page");
            $this->assertStringContainsString('name="locale"', $drawer, 'The language can be changed there');
        }
    }

    /** Read from the route table, so a new public page cannot be forgotten. */
    public function testEveryPublicPageIsInTheDrawer(): void
    {
        // Not destinations: files for browsers, data for other systems (api, fhir), and pages that only follow from another one.
        $not = ['/', '/offline', '/sw.js', '/manifest.webmanifest', '/login/verify', '/forgot-password'];
        $pages = [];
        foreach ($this->app->router->list() as $r) {
            $open = array_diff($r['middleware'], ['guest']) === [];
            if ($r['method'] === 'GET' && $open && !str_contains($r['pattern'], '{') && !preg_match('~^/(api|fhir)/~', $r['pattern']) && !in_array($r['pattern'], $not, true)) {
                $pages[] = $r['pattern'];
            }
        }
        $this->assertContains('/contact', $pages);
        $this->assertContains('/register', $pages);
        $links = $this->links($this->between($this->get('/symptoms')->body, 'id="site-menu"', '<main'));
        $this->assertSame([], array_values(array_diff($pages, $links)), 'Public pages missing from the drawer');
    }

    public function testTheHeaderKeepsItsActionsForTheEndOfTheFilm(): void
    {
        $this->assertStringContainsString('data-late', $this->between($this->get('/')->body, '<header class="bar"', '</header>'));
        $this->assertStringNotContainsString('data-late', $this->get('/symptoms')->body, 'Other pages show them at once');
    }

    public function testTheMenuWorksWithoutJavaScript(): void
    {
        $html = $this->get('/')->body;
        $this->assertStringContainsString('href="#site-menu" data-drawer-open', $html);
        $css = (string) file_get_contents(VQ_ROOT . '/public/assets/css/vitaliq.css');
        $this->assertStringContainsString('html:not(.js) .drawer:target { display: flex; }', $css);
    }

    public function testTheFilmTellsTheRealWorkflow(): void
    {
        $html = $this->get('/')->body;
        $film = $this->between($html, '<div class="film"', '<section class="after" id="environments"');
        $at = -1;
        foreach (['submitted', 'assigned', 'sample_collected', 'in_progress', 'completed', 'result_available'] as $status) {
            $next = strpos($film, '<p class="step">' . Labels::STATUSES[$status] . '</p>');
            $this->assertNotFalse($next, $status);
            $this->assertGreaterThan($at, $next, 'Chapters follow the workflow');
            $at = $next;
        }
        $opening = $this->between($film, 'id="open"', '</section>');
        $this->assertStringNotContainsString('class="btn', $opening, 'The opening has no action buttons');
        $end = $this->between($film, 'id="begin"', '</section>');
        foreach (['/test/new', '/track', '/login'] as $href) {
            $this->assertStringContainsString('href="' . $href . '"', $end);
        }
    }

    public function testTheMapPublishesLevelsOnly(): void
    {
        $this->assertSame(1, preg_match('/id="film-tiles">([^<]+)</', $this->get('/')->body, $m));
        $tiles = json_decode($m[1], true, 8, JSON_THROW_ON_ERROR);
        $this->assertCount(36, $tiles);
        foreach ($tiles as $tile) {
            $this->assertCount(4, $tile, 'Code, row, column and level; no counts');
            $this->assertContains($tile[3], [0, 1, 2, 3, 4]);
        }
        $this->assertStringContainsString('No state has enough tests to show yet.', $this->get('/')->body, 'An empty system says so');
        $states = array_column($this->db->all('SELECT code FROM states'), 'code');
        sort($states);
        $placed = array_keys(TileMap::POSITIONS);
        sort($placed);
        $this->assertSame($states, $placed, 'Every state has a place');
        $this->assertCount(36, array_unique(array_map('json_encode', TileMap::POSITIONS)), 'And a place of its own');
    }

    public function testEveryPublicMenuLinkOpens(): void
    {
        foreach (Navigation::PUBLIC as $links) {
            foreach ($links as [$href]) {
                [$path, $anchor] = explode('#', $href) + [1 => ''];
                $page = $this->get($path);
                $this->assertSame(200, $page->status, $href);
                if ($anchor !== '') {
                    $this->assertStringContainsString('id="' . $anchor . '"', $page->body, $href);
                }
            }
        }
    }

    /** @return iterable<string,array{string}> */
    public static function roles(): iterable
    {
        foreach (['patient', 'phlebotomist', 'lab', 'officer', 'admin', 'qa'] as $role) {
            yield $role => [$role];
        }
    }

    #[DataProvider('roles')]
    public function testNoIconStandsForTwoPlacesInOneMenu(string $role): void
    {
        $icons = [];
        foreach (Navigation::for($role, $this->router(), null) as $links) {
            foreach ($links as $link) {
                $this->assertArrayHasKey($link['icon'], Icon::PATHS);
                $this->assertArrayNotHasKey($link['icon'], $icons, "{$link['label']} shares an icon with " . ($icons[$link['icon']] ?? ''));
                $icons[$link['icon']] = $link['label'];
            }
        }
        $this->assertNotSame([], $icons);
    }

    private function router(): Router
    {
        return $this->app->router;
    }

    public function testMenuStringsAreTranslated(): void
    {
        foreach (['hi', 'mr'] as $locale) {
            $catalogue = require VQ_ROOT . "/lang/$locale.php";
            foreach (Navigation::PUBLIC as $group => $links) {
                $this->assertArrayHasKey($group, $catalogue, $locale);
                foreach ($links as [, $label]) {
                    $this->assertArrayHasKey($label, $catalogue, $locale);
                }
            }
            foreach (SampleFilm::chapters() as $chapter) {
                foreach (['step', 'title', 'text'] as $part) {
                    $this->assertArrayHasKey($chapter[$part], $catalogue, $locale);
                }
            }
        }
    }

    public function testManifestListsIconsThatExist(): void
    {
        $manifest = json_decode($this->get('/manifest.webmanifest')->body, true);
        $purposes = array_column($manifest['icons'], 'purpose', 'sizes');
        $this->assertArrayHasKey('192x192', $purposes);
        foreach ($manifest['icons'] as $icon) {
            $this->assertFileExists(VQ_ROOT . '/public' . $icon['src']);
        }
        $this->assertContains('maskable', array_column($manifest['icons'], 'purpose'));
        $this->assertStringContainsString(Icon::LOGO_SMALL, (string) file_get_contents(VQ_ROOT . '/public/assets/img/favicon.svg'), 'The favicon is the logo, in its small version');
    }
}
