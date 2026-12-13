<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Undangan Cetak 2-Up A4 - {{ $project->groom_nickname }} & {{ $project->bride_nickname }}</title>
    <style>
        @page {
            size: A4 portrait;
            margin: 6mm;
        }
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        body {
            font-family: 'Georgia', serif;
            color: #1E293B;
            background: #FFFFFF;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }
        .sheet {
            width: 198mm;
            height: 285mm;
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            gap: 4mm;
            page-break-inside: avoid;
        }
        .card-wrapper {
            width: 97mm;
            height: 285mm;
            border: 0.4pt dashed #94A3B8; /* Garis bantu potong (Crop Mark) */
            padding: 4mm;
            display: flex;
            flex-direction: column;
        }
        .card-inner {
            flex: 1;
            border: 1.5pt solid #8B1E24; /* Maroon Adat Bugis */
            outline: 0.6pt solid #C8A96A; /* Champagne Gold */
            outline-offset: -3mm;
            padding: 8mm 6mm;
            background-color: #FAF8F5;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            text-align: center;
        }
        .bismillah {
            font-size: 11pt;
            color: #8B1E24;
            font-weight: bold;
            margin-bottom: 3mm;
        }
        .salam {
            font-size: 8.5pt;
            font-style: italic;
            margin-bottom: 2.5mm;
        }
        .intro {
            font-size: 8pt;
            line-height: 1.4;
            color: #334155;
            margin-bottom: 4mm;
        }
        .couple-name {
            font-size: 15pt;
            font-weight: bold;
            color: #8B1E24;
            margin: 1.5mm 0;
        }
        .parents {
            font-size: 8pt;
            color: #475569;
            margin-bottom: 2mm;
        }
        .amp {
            font-size: 12pt;
            color: #C8A96A;
            font-weight: bold;
            margin: 1mm 0;
        }
        .event-box {
            border-top: 0.8pt solid #C8A96A;
            border-bottom: 0.8pt solid #C8A96A;
            padding: 3.5mm 2mm;
            margin: 3.5mm 0;
            background: #FFFFFF;
        }
        .event-date {
            font-size: 10pt;
            font-weight: bold;
            color: #0F3D3E;
            margin-bottom: 2mm;
        }
        .event-detail {
            font-size: 8pt;
            line-height: 1.45;
        }
        .co-hosts {
            font-size: 7.5pt;
            line-height: 1.35;
            color: #334155;
            margin-top: 2mm;
        }
        .qr-section {
            display: flex;
            justify-content: space-around;
            align-items: center;
            margin-top: 4mm;
            padding-top: 3mm;
            border-top: 0.5pt dashed #CBD5E1;
        }
        .qr-item {
            text-align: center;
        }
        .qr-label {
            font-size: 6.5pt;
            margin-top: 1.5mm;
            color: #475569;
            font-family: sans-serif;
        }
    </style>
</head>
<body>
    <div class="sheet">
        @for ($copy = 1; $copy <= 2; $copy++)
        <div class="card-wrapper">
            <div class="card-inner">
                <div>
                    <div class="bismillah">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</div>
                    <div class="salam">Assalamu’alaikum Warahmatullahi Wabarakatuh</div>
                    <p class="intro">
                        Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan putra-putri kami:
                    </p>

                    <div class="couple-name">{{ $project->bride_full_name }}</div>
                    <div class="parents">Putri dari {{ $project->bride_parents }}</div>

                    <div class="amp">&amp;</div>

                    <div class="couple-name">{{ $project->groom_full_name }}</div>
                    <div class="parents">Putra dari {{ $project->groom_parents }}</div>

                    <div class="event-box">
                        <div class="event-date">
                            {{ $project->event_date ? $project->event_date->translatedFormat('l, d F Y') : 'Tanggal Acara' }}
                        </div>
                        <div class="event-detail">
                            <strong>Akad Nikah:</strong> {{ $project->akad_time }}<br>
                            <strong>Resepsi:</strong> {{ $project->resepsi_time }}<br>
                            <strong>Tempat:</strong> {{ $project->venue_name }}<br>
                            {{ $project->venue_address }}
                        </div>
                    </div>

                    @if($project->co_hosts)
                    <div class="co-hosts">
                        <strong>Turut Mengundang:</strong><br>
                        {!! nl2br(e($project->co_hosts)) !!}
                    </div>
                    @endif
                </div>

                <div class="qr-section">
                    <div class="qr-item">
                        {!! $mapsQrSvg !!}
                        <div class="qr-label">Scan Lokasi Maps</div>
                    </div>
                    <div class="qr-item">
                        {!! $rsvpQrSvg !!}
                        <div class="qr-label">Undangan Digital &amp; RSVP</div>
                    </div>
                </div>
            </div>
        </div>
        @endfor
    </div>
</body>
</html>
