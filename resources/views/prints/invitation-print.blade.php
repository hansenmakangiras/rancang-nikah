@php
    $themeSpec = \App\Services\InvitationPdfService::themeSpec($theme ?? $project->invitation_theme);
    $isLandscape2Up = ($paper['landscape'] ?? false) && ($paper['copies'] ?? 1) === 2;
    $sheetWidth = $paper['width'] - 12;
    $sheetHeight = $paper['height'] - 12;
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Undangan {{ $format }} - {{ $project->groom_nickname }} &amp; {{ $project->bride_nickname }}</title>
    <style>
        @page { size: {{ $paper['width'] }}mm {{ $paper['height'] }}mm; margin: 6mm; }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            color: #1B1C1A;
            font-family: {{ $themeSpec['sansHeading'] ? "'Inter', Arial, sans-serif" : "Georgia, serif" }};
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }
        .sheet {
            width: {{ $sheetWidth }}mm;
            min-height: {{ $sheetHeight }}mm;
            display: grid;
            grid-template-columns: repeat({{ $paper['copies'] }}, minmax(0, 1fr));
            gap: {{ $isLandscape2Up ? '8' : '4' }}mm;
            position: relative;
            page-break-inside: avoid;
        }
        .cut-line {
            position: absolute;
            top: 0;
            bottom: 0;
            left: 50%;
            border-left: 0.6pt dashed #737874;
            transform: translateX(-50%);
        }
        .cut-label {
            position: absolute;
            top: 2mm;
            left: 50%;
            transform: translateX(-50%);
            background: #FFFFFF;
            border: 0.4pt solid #D5CFC4;
            padding: 0.6mm 2mm;
            font-family: Arial, sans-serif;
            font-size: 6pt;
            letter-spacing: 0.08em;
            color: #4A4E4B;
        }
        .card-wrapper {
            min-width: 0;
            min-height: {{ $sheetHeight }}mm;
            border: 0.4pt dashed #737874;
            padding: 3mm;
        }
        .card-inner {
            min-height: {{ $paper['height'] - 18 }}mm;
            border: 1.5pt solid {{ $themeSpec['border'] }};
            outline: 0.6pt solid {{ $themeSpec['outline'] }};
            outline-offset: -2mm;
            padding: {{ $format === 'A6' ? '4' : ($format === 'A5' ? '6' : '8') }}mm;
            background-color: {{ $themeSpec['cardBg'] }};
            @if ($themeSpec['silkWatermark'])
            background-image: repeating-linear-gradient(45deg, rgb(197 160 89 / 6%) 0 1px, transparent 1px 14px), repeating-linear-gradient(-45deg, rgb(197 160 89 / 6%) 0 1px, transparent 1px 14px);
            @endif
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            text-align: center;
        }
        .bismillah {
            font-size: {{ $format === 'A6' ? '8' : '10' }}pt;
            color: {{ $themeSpec['accent'] }};
            font-weight: bold;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            margin-bottom: 2mm;
        }
        .intro { font-size: {{ $format === 'A6' ? '6.5' : '8' }}pt; line-height: 1.4; color: #334155; margin: 2mm 0; }
        .couple-name { font-size: {{ $format === 'A6' ? '11' : ($format === 'A5' ? '13' : '15') }}pt; font-weight: bold; color: {{ $themeSpec['accent'] }}; margin: 1.5mm 0; }
        .parents { font-size: {{ $format === 'A6' ? '6' : '8' }}pt; color: #475569; margin-bottom: 2mm; }
        .event-box {
            border-top: 0.8pt solid {{ $themeSpec['outline'] }};
            border-bottom: 0.8pt solid {{ $themeSpec['outline'] }};
            padding: 3mm 2mm;
            margin: 3mm 0;
            background: #FFFFFF;
            font-size: {{ $format === 'A6' ? '6' : '8' }}pt;
            line-height: 1.45;
        }
        .event-date { font-size: {{ $format === 'A6' ? '7.5' : '10' }}pt; font-weight: bold; color: {{ $themeSpec['subaccent'] }}; margin-bottom: 2mm; }
        .co-hosts { font-size: {{ $format === 'A6' ? '5.5' : '7.5' }}pt; line-height: 1.35; color: #334155; margin-top: 2mm; }
        .qr-section { display: flex; justify-content: space-around; align-items: flex-end; gap: 3mm; margin-top: 4mm; padding-top: 3mm; border-top: 0.5pt dashed #D5CFC4; }
        .qr-item { width: 40%; font-family: Arial, sans-serif; font-size: {{ $format === 'A6' ? '5' : '6.5' }}pt; color: #4A4E4B; }
        .qr-item svg { width: {{ $format === 'A6' ? '16' : '23' }}mm; height: {{ $format === 'A6' ? '16' : '23' }}mm; }
        .guest-greeting { margin: 2mm 0; font-size: {{ $format === 'A6' ? '6' : '8' }}pt; font-weight: bold; }
    </style>
</head>
<body>
    <div class="sheet">
        @if ($isLandscape2Up)
            <div class="cut-line" aria-hidden="true"></div>
            <div class="cut-label" aria-hidden="true">GARIS POTONG</div>
        @endif
        @for ($copy = 1; $copy <= $paper['copies']; $copy++)
            <div class="card-wrapper">
                <article class="card-inner">
                    <div>
                        <div class="bismillah">{{ $themeSpec['heading'] }}</div>
                        <p class="intro">Dengan penuh kebahagiaan, kami mengundang keluarga dan sahabat untuk merayakan pernikahan kami.</p>
                        @if (! empty($guest?->name))
                            <p class="guest-greeting">Kepada {{ $guest->name }}</p>
                        @endif
                        <div class="couple-name">{{ $project->bride_full_name }}</div>
                        <div class="parents">Putri dari {{ $project->bride_parents }}</div>
                        <div class="couple-name">&amp;</div>
                        <div class="couple-name">{{ $project->groom_full_name }}</div>
                        <div class="parents">Putra dari {{ $project->groom_parents }}</div>
                        <div class="event-box">
                            <div class="event-date">{{ $project->event_date?->translatedFormat('l, d F Y') ?? 'Tanggal acara belum ditentukan' }}</div>
                            @foreach ($project->events as $event)
                                <div><strong>{{ str($event->event_type)->replace('_', ' ')->title() }}:</strong> {{ $event->start_time }}{{ $event->end_time ? ' sampai '.$event->end_time : '' }}</div>
                            @endforeach
                            @if ($project->venue_name)
                                <div><strong>Tempat:</strong> {{ $project->venue_name }}</div>
                            @endif
                            @if ($project->venue_address)
                                <div>{{ $project->venue_address }}</div>
                            @endif
                        </div>
                        @if ($project->co_hosts)
                            <div class="co-hosts"><strong>Turut Mengundang:</strong><br>{!! nl2br(e($project->co_hosts)) !!}</div>
                        @endif
                    </div>
                    <div class="qr-section">
                        @if ($mapsQrSvg)
                            <div class="qr-item">{!! $mapsQrSvg !!}<div>Lokasi acara</div></div>
                        @endif
                        <div class="qr-item">{!! $rsvpQrSvg !!}<div>Undangan digital dan RSVP</div></div>
                    </div>
                </article>
            </div>
        @endfor
    </div>
</body>
</html>
