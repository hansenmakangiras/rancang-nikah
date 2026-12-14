<?php

namespace App\Services;

use App\Models\Project;
use App\Models\ProjectGuest;
use Illuminate\Support\Str;
use Linkxtr\QrCode\Facades\QrCode;
use Spatie\Browsershot\Browsershot;

class InvitationPdfService
{
    public const DEFAULT_THEME = 'lontara-marun';

    /**
     * @return list<string>
     */
    public static function validThemes(): array
    {
        return [
            'lipak-sabbe-zamrud',
            'lontara-marun',
            'modern-minimalis',
            'emerald-editorial',
        ];
    }

    public static function normalizeTheme(?string $theme): string
    {
        if ($theme === 'bugis-maroon-gold') {
            return 'lontara-marun';
        }

        return in_array($theme, self::validThemes(), true)
            ? $theme
            : self::DEFAULT_THEME;
    }

    /**
     * @return array{
     *     key: string,
     *     label: string,
     *     heading: string,
     *     border: string,
     *     outline: string,
     *     accent: string,
     *     subaccent: string,
     *     cardBg: string,
     *     silkWatermark: bool,
     *     sansHeading: bool
     * }
     */
    public static function themeSpec(?string $theme): array
    {
        $normalized = self::normalizeTheme($theme);

        $specs = [
            'lipak-sabbe-zamrud' => [
                'key' => 'lipak-sabbe-zamrud',
                'label' => 'Lipak Sabbe Zamrud',
                'heading' => 'Walimatul Ursy',
                'border' => '#0F5132',
                'outline' => '#C5A059',
                'accent' => '#0F5132',
                'subaccent' => '#775A19',
                'cardBg' => '#FAF8F5',
                'silkWatermark' => true,
                'sansHeading' => false,
            ],
            'lontara-marun' => [
                'key' => 'lontara-marun',
                'label' => 'Lontara Marun',
                'heading' => 'Walimatul Ursy',
                'border' => '#7A1C24',
                'outline' => '#C5A059',
                'accent' => '#7A1C24',
                'subaccent' => '#0F5132',
                'cardBg' => '#FAF8F5',
                'silkWatermark' => true,
                'sansHeading' => false,
            ],
            'modern-minimalis' => [
                'key' => 'modern-minimalis',
                'label' => 'Modern Minimalis',
                'heading' => 'Undangan Pernikahan',
                'border' => '#1B1C1A',
                'outline' => '#D5CFC4',
                'accent' => '#1B1C1A',
                'subaccent' => '#4A4E4B',
                'cardBg' => '#FFFFFF',
                'silkWatermark' => false,
                'sansHeading' => true,
            ],
            'emerald-editorial' => [
                'key' => 'emerald-editorial',
                'label' => 'Emerald Editorial',
                'heading' => 'Undangan Pernikahan',
                'border' => '#0F5132',
                'outline' => '#D5CFC4',
                'accent' => '#0F5132',
                'subaccent' => '#775A19',
                'cardBg' => '#FAF8F5',
                'silkWatermark' => false,
                'sansHeading' => false,
            ],
        ];

        return $specs[$normalized];
    }

    public function generate(Project $project, ProjectGuest $guest, string $format): string
    {
        return $this->buildPdf($project, $guest, $format);
    }

    public function generateForProject(
        Project $project,
        ?ProjectGuest $guest = null,
        string $format = 'A4',
        ?string $theme = null,
        ?string $orientation = null,
    ): string {
        return $this->buildPdf($project, $guest, $format, $theme, $orientation);
    }

    private function buildPdf(
        Project $project,
        ?ProjectGuest $guest,
        string $format,
        ?string $theme = null,
        ?string $orientation = null,
    ): string {
        $formats = [
            'A4' => ['width' => 210, 'height' => 297, 'copies' => 2, 'landscape' => false],
            'F4' => ['width' => 215, 'height' => 330, 'copies' => 2, 'landscape' => false],
            'A5' => ['width' => 148, 'height' => 210, 'copies' => 1, 'landscape' => false],
            'A6' => ['width' => 105, 'height' => 148, 'copies' => 1, 'landscape' => false],
        ];

        $paper = ($format === 'A4' && $orientation === 'landscape')
            ? ['width' => 297, 'height' => 210, 'copies' => 2, 'landscape' => true]
            : $formats[$format];

        $rsvpParams = ['project' => $project->slug];
        if ($guest && filled($guest->rsvp_token)) {
            $rsvpParams['token'] = $guest->rsvp_token;
        }
        $rsvpUrl = route('invitation.public.show', $rsvpParams);

        $mapsUrl = $project->maps_url;
        $mapsHost = $mapsUrl ? parse_url($mapsUrl, PHP_URL_HOST) : null;
        $safeMapsUrl = $mapsUrl
            && str_starts_with($mapsUrl, 'https://')
            && is_string($mapsHost)
            && in_array($mapsHost, ['google.com', 'www.google.com', 'maps.google.com', 'maps.app.goo.gl'], true)
            ? $mapsUrl
            : null;
        $mapsQrSvg = $safeMapsUrl
            ? (string) QrCode::format('svg')->size(95)->margin(0)->generate($safeMapsUrl)
            : null;

        $rsvpQrSvg = (string) QrCode::format('svg')
            ->size(95)
            ->margin(0)
            ->generate($rsvpUrl);

        $resolvedTheme = self::normalizeTheme($theme ?? $project->invitation_theme);

        $html = view('prints.invitation-print', [
            'project' => $project,
            'guest' => $guest,
            'mapsQrSvg' => $mapsQrSvg,
            'rsvpQrSvg' => $rsvpQrSvg,
            'format' => $format,
            'paper' => $paper,
            'theme' => $resolvedTheme,
        ])->render();

        $directory = storage_path('app/private/invitations');
        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $filePath = $directory.'/undangan-'.$project->slug.'-'.$format.'-'.Str::uuid().'.pdf';

        Browsershot::html($html)
            ->paperSize($paper['width'], $paper['height'], 'mm')
            ->margins(6, 6, 6, 6)
            ->showBackground()
            ->emulateMedia('print')
            ->deviceScaleFactor(2)
            ->save($filePath);

        return $filePath;
    }
}
