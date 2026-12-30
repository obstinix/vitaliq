<?php

declare(strict_types=1);

namespace Vitaliq\Support;

/**
 * The only icon set. Every icon is an outline on a 24-unit grid with one
 * stroke weight (1.75) and round caps and joins. Icons are decorative
 * (aria-hidden): a control that shows only an icon needs its own name.
 */
final class Icon
{
    private const DOT = ' stroke-width="2.5"';

    public const PATHS = [
        // Places and records
        'home' => '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/>',
        'list' => '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"' . self::DOT . '/>',
        'calendar' => '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>',
        'file' => '<path d="M13.5 3.5H6.5v17h11v-13z"/><path d="M13.5 3.5v4h4M9.5 12.5h5M9.5 16h5"/>',
        'id' => '<rect x="3" y="5.5" width="18" height="13" rx="2"/><circle cx="8.5" cy="11" r="1.8"/><path d="M5.8 15.5c.5-1.2 1.5-1.8 2.7-1.8s2.2.6 2.7 1.8M14.5 10.5h3.5M14.5 13.5h3.5"/>',
        'folder' => '<path d="M3.5 7v11.5h17V8.5h-8.5L10 5.5H3.5z"/>',
        'archive' => '<rect x="3.5" y="4.5" width="17" height="4.5" rx="1"/><path d="M5.5 9v10.5h13V9M10 13h4"/>',
        'building' => '<path d="M5 20.5V4.5h9v16M14 9.5h5v11M3 20.5h18"/><path d="M8 8h3M8 12h3M8 16h3"/>',
        'database' => '<ellipse cx="12" cy="6" rx="7.5" ry="2.5"/><path d="M4.5 6v12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V6M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5"/>',
        // People
        'user' => '<circle cx="12" cy="8" r="3.75"/><path d="M4.5 20.5c1-4 4-5.75 7.5-5.75s6.5 1.75 7.5 5.75"/>',
        'users' => '<circle cx="9" cy="8.5" r="3.25"/><path d="M3 19.5c.8-3.4 3.2-5 6-5s5.2 1.6 6 5M15.5 5.5a3.25 3.25 0 0 1 0 6M17.5 14.8c1.8.7 3 2.3 3.5 4.7"/>',
        'family' => '<circle cx="8" cy="7" r="2.75"/><circle cx="16.5" cy="10.5" r="2.25"/><path d="M3 19.5c.5-4.5 2.5-6.5 5-6.5 2 0 3.7 1.3 4.5 4M12.5 19.5c.4-2.7 1.9-4 4-4s3.6 1.3 4 4"/>',
        'user-check' => '<circle cx="9.5" cy="8.5" r="3.25"/><path d="M3.5 19.5c.8-3.4 3.2-5 6-5 1.5 0 2.9.5 4 1.4M15.5 17l2 2 3.5-4"/>',
        'phone' => '<path d="M5 4.5h4l1.5 4-2.2 1.6a12 12 0 0 0 5.6 5.6l1.6-2.2 4 1.5v4c-8 .9-15.4-6.5-14.5-14.5z"/>',
        // Laboratory
        'beaker' => '<path d="M9 3.5h6M10 3.5v6L5 18.3a1.5 1.5 0 0 0 1.3 2.2h11.4a1.5 1.5 0 0 0 1.3-2.2L14 9.5v-6M7.5 14.5h9"/>',
        'tube' => '<path d="M7.5 3.5h9M9 3.5V17a3 3 0 0 0 6 0V3.5M9 11h6"/>',
        'box' => '<path d="M4 8l8-4.5L20 8v8l-8 4.5L4 16z"/><path d="M4 8l8 4.5L20 8M12 12.5v8"/>',
        'gauge' => '<path d="M4.5 18.5a8.5 8.5 0 1 1 15 0M12 14.5l3.5-4.5"/><path d="M12 14.5h.01"' . self::DOT . '/>',
        'book' => '<path d="M12 6.5c-2-1.5-4.7-2-8-2v14c3.3 0 6 .5 8 2 2-1.5 4.7-2 8-2v-14c-3.3 0-6 .5-8 2zM12 6.5v14"/>',
        'double-check' => '<path d="m2.5 12.5 4 4 8-9M12 15.5l1 1 8-9"/>',
        'scan' => '<path d="M4 8V4.5h3.5M16.5 4.5H20V8M20 16v3.5h-3.5M7.5 19.5H4V16M7.5 9v6M10.5 9v6M13.5 9v6M16.5 9v6"/>',
        'qr' => '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5M20 14v6h-6"/>',
        // Data
        'chart' => '<path d="M4.5 4.5v15h15M8 15l3.5-4 3 2.5 4.5-6"/>',
        'bars' => '<path d="M4 20h16M7 16.5v-5M12 16.5v-10M17 16.5V9"/>',
        'timeline' => '<path d="M6.5 4v16M11 6.5h9M11 12h6M11 17.5h8"/><path d="M6.5 6.5h.01M6.5 12h.01M6.5 17.5h.01" stroke-width="4"/>',
        'activity' => '<path d="M3 12.5h4l3-7.5 4 14 3-6.5h4"/>',
        'map' => '<path d="m3.5 6 5.5-2.5 6 2.5 5.5-2.5V18L15 20.5 9 18l-5.5 2.5zM9 3.5V18M15 6v14.5"/>',
        'radar' => '<circle cx="12" cy="12" r="8.5"/><path d="M12 12l5.5-6M12 7.5a4.5 4.5 0 1 0 4.5 4.5"/>',
        // Messages and status
        'bell' => '<path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 5.5 2.5 7 2.5 7H4s2.5-1.5 2.5-7M10 19.5a2.2 2.2 0 0 0 4 0"/>',
        'message' => '<path d="M4 5h16v11.5H9L4.5 20z"/>',
        'megaphone' => '<path d="M4 9.5v5h3.5L17 19V5L7.5 9.5zM7.5 14.5V20h3v-4M20 10v4"/>',
        'send' => '<path d="M20.5 3.5 10 14M20.5 3.5 14 20.5 10 14 3.5 10z"/>',
        'thumbs-up' => '<path d="M7.5 10.5v9H4v-9zM7.5 10.5 11 3.5c1.7 0 2.5 1.2 2.2 2.7l-.6 3.3h6.1a1.5 1.5 0 0 1 1.5 1.8l-1.4 6.9a1.7 1.7 0 0 1-1.7 1.3H7.5"/>',
        'help' => '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.7a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2.9-1.2 1.8"/><path d="M12 16.7h.01"' . self::DOT . '/>',
        'info' => '<circle cx="12" cy="12" r="8.5"/><path d="M12 11.5v5"/><path d="M12 8h.01"' . self::DOT . '/>',
        'alert' => '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5"/><path d="M12 17h.01"' . self::DOT . '/>',
        'check' => '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
        'check-circle' => '<circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.2 2.7 2.7 5-5.5"/>',
        'clock' => '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
        'history' => '<path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5M12 8v4.3l2.8 1.7"/>',
        'heart' => '<path d="M12 20s-8-4.6-8-10a4.3 4.3 0 0 1 8-2.3A4.3 4.3 0 0 1 20 10c0 5.4-8 10-8 10z"/>',
        // Security and settings
        'lock' => '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
        'key' => '<circle cx="8" cy="15.5" r="4"/><path d="m11 12.5 8.5-8.5M16 7.5l3 3"/>',
        'shield' => '<path d="M12 3.5 5 6v5.5c0 4.7 2.9 7.7 7 9 4.1-1.3 7-4.3 7-9V6z"/><path d="m9 12 2.2 2.2L15.2 10"/>',
        'sliders' => '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
        'code' => '<path d="m8 8-4.5 4L8 16M16 8l4.5 4-4.5 4M13.5 5l-3 14"/>',
        'clipboard-check' => '<path d="M9 5H5.5v15.5h13V5H15"/><rect x="9" y="3.5" width="6" height="3.5" rx="1"/><path d="m9 13.5 2.2 2.2 4-4.2"/>',
        'bug' => '<rect x="8" y="8" width="8" height="11.5" rx="4"/><path d="M9.5 8a2.5 2.5 0 0 1 5 0M8 13.5H4M20 13.5h-4M8 10 5 7.5M16 10l3-2.5M8 17l-3 2.5M16 17l3 2.5"/>',
        // Care
        'pill' => '<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="m9.5 9.5 5 5"/>',
        'stethoscope' => '<path d="M6 4H4.5v5a4.5 4.5 0 0 0 9 0V4H12M9 13.5V15a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="11" r="2"/>',
        'video' => '<rect x="3.5" y="6.5" width="12" height="11" rx="2"/><path d="m15.5 10.5 5-3v9l-5-3"/>',
        'link' => '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
        // Actions
        'plus' => '<path d="M12 5v14M5 12h14"/>',
        'close' => '<path d="M6 6l12 12M18 6 6 18"/>',
        'search' => '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>',
        'upload' => '<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9M4.5 15.5v4h15v-4"/>',
        'download' => '<path d="M12 4.5v11M7.5 11 12 15.5 16.5 11M4.5 15.5v4h15v-4"/>',
        'arrow-right' => '<path d="M5 12h14M13 6l6 6-6 6"/>',
        'chevron-down' => '<path d="m6 9.5 6 6 6-6"/>',
        'globe' => '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5S14.3 18.1 12 20.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z"/>',
        'exit' => '<path d="M10 4.5H4.5v15H10M15 8l4 4-4 4M19 12H9.5"/>',
    ];

    /**
     * The Vitaliq mark: a V whose left arm is a sample tube. The liquid stays
     * level while the tube leans. Drawn once, on a 32-unit grid.
     */
    public const LOGO = '<g transform="translate(11 16) rotate(-19.5)" class="logo__tube" data-x="11" data-y="16" data-lean="19.5"><path d="M-5.5 -11.2H5.5M-4.6 -11.2V6.6A4.6 4.6 0 0 0 4.6 6.6V-11.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path class="logo__liquid" d="M-3.60 -0.27L3.60 2.27V6.60A3.60 3.60 0 0 1 -3.60 6.60Z" fill="currentColor"/></g><path class="logo__stem" pathLength="1" d="M20.4 26.4L27.6 5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>';

    /** The same drawing with heavier strokes, for 24px and smaller. */
    public const LOGO_SMALL = '<g transform="translate(10.8 16) rotate(-19.5)"><path d="M-5.7 -11H5.7M-4.8 -11V6.2A4.8 4.8 0 0 0 4.8 6.2V-11" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3.50 0.26L3.50 2.74V6.20A3.50 3.50 0 0 1 -3.50 6.20Z" fill="currentColor"/></g><path d="M20.6 25.8L27.6 5.6" fill="none" stroke="currentColor" stroke-width="5.2" stroke-linecap="round"/>';

    public static function logo(): string
    {
        return '<svg class="logo__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' . self::LOGO . '</svg>';
    }

    public static function svg(string $name, string $class = 'icon'): string
    {
        $paths = self::PATHS[$name] ?? throw new \InvalidArgumentException("Unknown icon: $name");
        return '<svg class="' . htmlspecialchars($class, ENT_QUOTES) . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $paths . '</svg>';
    }

    /** The menu icon that turns into a cross: three lines the stylesheet moves. */
    public static function menu(): string
    {
        return '<svg class="icon icon--menu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>';
    }
}
