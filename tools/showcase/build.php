<?php

declare(strict_types=1);

/*
 * Exports the homepage as static files for GitHub Pages, under /vitaliq/.
 *
 *   php tools/showcase/build.php [folder]      (default: build/showcase)
 *
 * It renders the application's own homepage template with fixed sample data,
 * then swaps everything that needs PHP for the showcase's own parts. No
 * database, .env file or Composer package is used. A change to the homepage
 * that this script does not understand stops the build.
 */

if (PHP_SAPI !== 'cli') {
    exit(1);
}
const BASE = '/vitaliq';
const SITE = 'https://obstinix.github.io' . BASE . '/';
const REPO = 'https://github.com/obstinix/vitaliq';

require dirname(__DIR__, 2) . '/src/bootstrap.php';

use Vitaliq\Core\App;
use Vitaliq\Core\Config;
use Vitaliq\Core\Database;
use Vitaliq\Core\Env;
use Vitaliq\Support\SampleFilm;
use Vitaliq\Support\TileMap;

// Whatever a local .env says, nothing here may depend on it.
foreach (['APP_URL' => rtrim(SITE, '/'), 'APP_ENV' => 'showcase', 'APP_KEY' => str_repeat('0', 64), 'DB_NAME' => '', 'DB_USER' => '', 'DB_PASS' => ''] as $name => $value) {
    Env::set($name, $value);
}
$config = Config::fromEnv();
$app = new App($config, new Database($config['db']));

$here = __DIR__;
$public = VQ_ROOT . '/public/assets';
$out = rtrim($argv[1] ?? VQ_ROOT . '/build/showcase', '/\\');
if (is_dir($out)) {
    if (!is_file("$out/.showcase")) {
        fwrite(STDERR, "$out exists and was not made by this script. Nothing was changed.\n");
        exit(1);
    }
    $old = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($out, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($old as $file) {
        $file->isDir() ? rmdir($file->getPathname()) : unlink($file->getPathname());
    }
}
@mkdir($out, 0777, true);
touch("$out/.showcase");

/* ---------------------------------------------------------------- files */
// Only what is named here is published.
$files = [
    'css' => ['tokens.css', 'vitaliq.css', 'film.css'],
    'js' => ['motion-gate.js', 'bar.js', 'drawer.js', 'home.js', 'charts.js'],
    'js/film' => ['film.js', 'story.js', 'scene.js', 'shaders.js', 'physics.js', 'label.js', 'probe.js'],
    'vendor' => ['gsap-3.15.0.min.js', 'ScrollTrigger-3.15.0.min.js', 'd3-vitaliq-7.min.js', 'three-film-0.185.1.min.js'],
    'vendor/licenses' => ['*'],
    'fonts' => ['*'],
    'img' => ['favicon.svg', 'apple-touch-icon.png', 'app-care.webp', 'app-labs.webp', 'app-labs-small.webp', 'app-map.webp'],
    'img/film' => ['*.webp'],
];
$copy = static function (string $from, string $to) use ($out): void {
    $target = "$out/assets/$to";
    if (!is_dir(dirname($target))) {
        mkdir(dirname($target), 0777, true);
    }
    if (!copy($from, $target)) {
        throw new RuntimeException("Could not copy $from");
    }
};
foreach ($files as $folder => $names) {
    foreach ($names as $name) {
        $found = array_filter(glob("$public/$folder/$name") ?: [], 'is_file');
        if ($found === []) {
            throw new RuntimeException("Missing: $folder/$name");
        }
        foreach ($found as $file) {
            $copy($file, "$folder/" . basename($file));
        }
    }
}
$copy("$here/showcase.css", 'css/showcase.css');
$copy("$here/showcase.js", 'js/showcase.js');
foreach (glob("$here/img/*.webp") ?: [] as $file) {
    $copy($file, 'img/' . basename($file));
}
// The demo video appears by itself once tools/showcase/demo/demo.mp4 exists.
$video = [];
foreach (['demo.mp4', 'demo.webp', 'demo.vtt'] as $name) {
    if (is_file("$here/demo/$name")) {
        $copy("$here/demo/$name", "demo/$name");
        $video[$name] = true;
    }
}
$video = isset($video['demo.mp4']) ? $video : [];

/* ----------------------------------------------------------------- page */
$levels = json_decode((string) file_get_contents("$here/sample.json"), true, 4, JSON_THROW_ON_ERROR)['levels'];
$sample = array_map(static fn (string $code): array => ['code' => $code, 'level' => $levels[$code] ?? 0], array_keys(TileMap::POSITIONS));
$home = $app->view->render('public/home', [
    'chapters' => SampleFilm::chapters(), 'tiles' => TileMap::levels($sample), 'mapDays' => 90, 'announcements' => [], 'summary' => ['demo_seeded_at' => '2026-12-30'],
    'who' => json_decode((string) file_get_contents("$public/data/who-india-monthly.json"), true, 8, JSON_THROW_ON_ERROR),
], null);

// Where "Watch the demo" goes: the new video when there is one, otherwise the older recording on GitHub.
$demo = $video !== [] ? '#demo' : REPO . '/releases/download/v2.0.1/vitaliq-demo.mp4';
$part = static function (string $name, array $data = []) use ($here, $app, $demo, $video): string {
    $data += ['view' => $app->view, 'demo' => $demo, 'video' => $video];
    ob_start();
    (static function (string $__file, array $__data): void {
        extract($__data);
        require $__file;
    })("$here/parts/$name.php", $data);
    return (string) ob_get_clean();
};

$html = Dom\HTMLDocument::createFromString($part('page', ['content' => $home]), LIBXML_NOERROR, 'UTF-8');
$one = static function (string $selector) use ($html): Dom\Element {
    $found = $html->querySelectorAll($selector);
    if ($found->length !== 1) {
        throw new RuntimeException("The homepage has changed: expected one \"$selector\", found {$found->length}. Update tools/showcase/build.php.");
    }
    return $found->item(0);
};
$fragment = static function (string $markup) use ($html): Dom\Node {
    $holder = $html->createElement('div');
    $holder->innerHTML = $markup;
    $piece = $html->createDocumentFragment();
    while ($holder->firstChild !== null) {
        $piece->appendChild($holder->firstChild);
    }
    if ($piece->firstChild === null) {
        throw new RuntimeException('Nothing to insert.');
    }
    return $piece;
};
$swap = static fn (Dom\Element $old, string $markup) => $old->replaceWith($fragment($markup));

// The film: say what this is at both ends, and offer the code and the demo instead of the forms.
$one('#open .cue')->before($fragment('<p class="fine showcase-note">A showcase with sample data. The full app needs PHP and MariaDB.</p>'));
$one('#map .fine')->textContent = 'Fixed sample data for this showcase, not live figures.';
$one('#begin h2')->textContent = 'That was one sample.';
$one('#begin > p:not(.fine)')->textContent = 'The working system has the forms, sign-in and records behind this story. It needs PHP and MariaDB, so it does not run on this page.';
$swap($one('#begin .acts'), $part('acts'));
$one('#begin .fine')->textContent = 'Showcase of a demonstration system. ' . ($video === [] ? 'The demo video is 35 seconds long and shows version 2.0.1, before this design.' : 'All people and results are synthetic.');

// The sections below it.
$one('.stage--green')->after($fragment('<p class="shot-note care__note">Real screen from Vitaliq, with sample data.</p>'));
$one('.stage__desk')->after($fragment('<p class="shot-note">Real screen from Vitaliq, with sample data.</p>'));
$one('.intel__map figcaption')->textContent = 'The officers’ map in Vitaliq. Real screen, with sample data.';
$method = $one('.intel__chart figcaption a[href$="#who-title"]');
$method->setAttribute('href', REPO . '/blob/main/public/assets/data/who-india-monthly.json');
$method->textContent = 'Method and figures on GitHub';
$swap($one('section[aria-labelledby="try-title"]'), $part('tour') . ($video !== [] ? $part('video') : '') . $part('about'));
$one('section[aria-labelledby="health-title"]')->remove();

/* --------------------------------------------------------------- checks */
$problems = [];
$ids = [];
foreach ($html->querySelectorAll('[id]') as $el) {
    $ids[$el->id] = true;
}
foreach ($html->querySelectorAll('form, [action], [style], script:not([src]):not([type="application/json"])') as $el) {
    $problems[] = 'not allowed here: <' . strtolower($el->tagName) . '>';
}
foreach (['href', 'src', 'srcset', 'poster'] as $attribute) {
    foreach ($html->querySelectorAll("[$attribute]") as $el) {
        $to = (string) $el->getAttribute($attribute);
        $path = (string) parse_url($to, PHP_URL_PATH);
        $own = str_starts_with($to, SITE) ? substr($to, strlen(SITE) - 1) : (str_starts_with($to, BASE . '/') ? substr($to, strlen(BASE)) : null);
        $ok = match (true) {
            str_starts_with($to, '#') => isset($ids[substr($to, 1)]),
            $own === '/' => true,
            $own !== null => is_file($out . parse_url($own, PHP_URL_PATH)),
            default => $attribute === 'href' && (str_starts_with($to, 'https://') || $to === 'tel:112'),
        };
        if (!$ok) {
            $problems[] = "dead $attribute: $to";
        }
    }
}
$page = "<!doctype html>\n" . preg_replace('/^<!DOCTYPE html>\s*/i', '', $html->saveHtml());
if (preg_match('/csrf|\.env\b|@vitaliq\.example|password/i', $page, $m)) {
    $problems[] = "the page contains \"$m[0]\"";
}
if ($problems !== []) {
    fwrite(STDERR, "The showcase was not built:\n  " . implode("\n  ", array_unique($problems)) . "\n");
    exit(1);
}
// One version for every entry file, so an update is picked up at once.
$print = hash_init('sha256');
$size = 0;
foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator("$out/assets", FilesystemIterator::SKIP_DOTS)) as $file) {
    hash_update($print, (string) hash_file('sha256', $file->getPathname()));
    $size += $file->getSize();
}
$page = (string) preg_replace('/\?v=\d+/', '?v=' . substr(hash_final($print), 0, 10), $page);
file_put_contents("$out/index.html", $page);
fwrite(STDOUT, sprintf("Showcase built in %s: %d KB, demo video: %s.\n", $out, ($size + strlen($page)) / 1024, $video === [] ? 'none yet, the older one is linked' : 'included'));
