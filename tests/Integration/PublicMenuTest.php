<?php

declare(strict_types=1);

namespace Vitaliq\Tests\Integration;

use PHPUnit\Framework\Attributes\DataProvider;
use Vitaliq\Core\Router;
use Vitaliq\Services\TestingService;
use Vitaliq\Support\Icon;
use Vitaliq\Support\Navigation;
use Vitaliq\Tests\HttpTestCase;

/** The masthead, drawer, footer, icons and homepage counts. */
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

    public function testTheDrawerOffersEveryDesktopDestination(): void
    {
        $html = $this->get('/')->body;
        $header = array_diff($this->links($this->between($html, '<header class="masthead">', '</header>')), ['#site-menu']);
        $drawer = $this->links($this->between($html, 'id="site-menu"', '<main'));
        $this->assertContains('/login', $drawer);
        $this->assertContains('/test/new', $drawer);
        $this->assertSame([], array_values(array_diff($header, $drawer)), 'Offered on a desktop but missing from the drawer');
    }

    public function testTheMenuWorksWithoutJavaScript(): void
    {
        $html = $this->get('/')->body;
        $this->assertStringContainsString('href="#site-menu" data-drawer-open', $html);
        $css = (string) file_get_contents(VQ_ROOT . '/public/assets/css/vitaliq.css');
        $this->assertStringContainsString('html:not(.js) .drawer:target { display: flex; }', $css);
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
                foreach ($links as [, $label, $about]) {
                    $this->assertArrayHasKey($label, $catalogue, $locale);
                    if ($about !== '') {
                        $this->assertArrayHasKey($about, $catalogue, $locale);
                    }
                }
            }
        }
    }

    public function testHomepageStageCountsComeFromTheDatabase(): void
    {
        $count = function (string $stage): int {
            $html = $this->get('/')->body;
            $this->assertSame(1, preg_match('/<li data-stage="' . $stage . '"[^>]*><span class="stages__item"><b>([\d,]+)<\/b>/', $html, $m));
            return (int) str_replace(',', '', $m[1]);
        };
        foreach (['submitted', 'assigned', 'sample_collected', 'in_progress', 'completed', 'result_available'] as $stage) {
            $this->assertSame(0, $count($stage), 'An empty database shows zeros, not invented numbers');
        }
        $this->app->service(TestingService::class)->submitGuest($this->guestInput(), 'home-count');
        $this->assertSame(1, $count('submitted'));
        $this->assertSame((int) $this->db->value("SELECT COUNT(*) FROM test_requests WHERE status = 'submitted'"), $count('submitted'));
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
        $this->assertStringContainsString(Icon::LOGO, (string) file_get_contents(VQ_ROOT . '/public/assets/img/favicon.svg'), 'The favicon is the same mark');
    }
}
