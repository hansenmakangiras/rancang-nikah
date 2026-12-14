<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Rundown dan Naskah MC</title>
    <style>
        @page { size: A4 portrait; margin: 14mm; }
        body { color: #1B1C1A; font: 11px/1.55 Arial, sans-serif; }
        h1, h2, h3 { color: #0F5132; font-family: Georgia, serif; }
        h1 { margin: 0 0 5px; font-size: 24px; }
        h2 { margin: 22px 0 10px; font-size: 17px; }
        h3 { margin: 0 0 6px; font-size: 14px; }
        p { margin: 4px 0; }
        .muted { color: #4A4E4B; }
        .item { border-top: 1px solid #D5CFC4; padding: 12px 0; page-break-inside: avoid; }
        .meta { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 5px; color: #4A4E4B; }
        .script { margin-top: 9px; border-left: 2px solid #C5A059; padding: 8px 10px; white-space: pre-wrap; }
    </style>
</head>
<body>
    <header>
        <h1>Rundown dan Naskah MC</h1>
        <p>{{ trim($project->groom_nickname.' & '.$project->bride_nickname, ' &') }}</p>
        <p class="muted">{{ $project->event_date?->translatedFormat('l, d F Y') ?? 'Tanggal belum ditentukan' }}</p>
        @if ($project->venue_name)
            <p class="muted">{{ $project->venue_name }}{{ $project->venue_address ? ', '.$project->venue_address : '' }}</p>
        @endif
    </header>

    <section aria-labelledby="rundown-title">
        <h2 id="rundown-title">Susunan acara</h2>
        @foreach ($rundowns as $item)
            <article class="item">
                <div class="meta">
                    <strong>{{ $item->time_range }}</strong>
                    @if ($item->person_in_charge)
                        <span>PIC: {{ $item->person_in_charge }}</span>
                    @endif
                </div>
                <h3>{{ $item->sequence_order }}. {{ $item->title }}</h3>
                @if ($item->description)
                    <p class="muted">{{ $item->description }}</p>
                @endif
                @if ($item->mc_script)
                    <div class="script">{{ $item->mc_script }}</div>
                @endif
            </article>
        @endforeach
    </section>
</body>
</html>