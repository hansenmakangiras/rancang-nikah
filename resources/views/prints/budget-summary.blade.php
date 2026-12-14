<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Ringkasan Anggaran {{ $project->slug }}</title>
    <style>
        @page { margin: 12mm; }
        body { color: #1B1C1A; font: 12px/1.5 Arial, sans-serif; }
        h1, h2 { color: #0F5132; font-family: Georgia, serif; }
        h1 { margin: 0 0 6px; font-size: 24px; }
        h2 { margin: 22px 0 8px; font-size: 16px; }
        p { margin: 4px 0; }
        .muted { color: #4A4E4B; }
        .summary { display: flex; gap: 12px; margin: 18px 0; }
        .summary-item { flex: 1; border: 1px solid #D5CFC4; border-radius: 6px; padding: 10px; }
        .summary-item strong { display: block; margin-top: 6px; color: #0F5132; font-size: 16px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border-bottom: 1px solid #D5CFC4; padding: 8px; text-align: left; vertical-align: top; }
        th { background: #F5F2EC; color: #4A4E4B; }
        .number { text-align: right; white-space: nowrap; }
        .empty { border: 1px solid #D5CFC4; border-radius: 6px; padding: 12px; color: #4A4E4B; }
    </style>
</head>
<body>
    <header>
        <h1>Ringkasan Anggaran &amp; Kas</h1>
        <p>{{ trim($project->groom_nickname.' & '.$project->bride_nickname, ' &') }}</p>
        <p class="muted">Dibuat {{ now()->format('d/m/Y H:i') }}</p>
    </header>

    <section class="summary" aria-label="Ringkasan keuangan">
        <div class="summary-item">
            Dana masuk
            <strong>Rp {{ number_format($summary['income'], 0, ',', '.') }}</strong>
        </div>
        <div class="summary-item">
            Pengeluaran
            <strong>Rp {{ number_format($summary['expenses'], 0, ',', '.') }}</strong>
        </div>
        <div class="summary-item">
            Saldo kas
            <strong>Rp {{ number_format($summary['balance'], 0, ',', '.') }}</strong>
        </div>
        <div class="summary-item">
            Rencana anggaran
            <strong>Rp {{ number_format($summary['planned'], 0, ',', '.') }}</strong>
        </div>
    </section>

    <section aria-labelledby="budget-title">
        <h2 id="budget-title">Rincian pos anggaran</h2>
        @if ($budgetItems->isEmpty())
            <p class="empty">Belum ada pos anggaran untuk acara ini.</p>
        @else
            <table>
                <thead>
                    <tr>
                        <th>Nama kebutuhan</th>
                        <th>Kategori</th>
                        <th class="number">Estimasi</th>
                        <th class="number">Terbayar</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($budgetItems as $item)
                        <tr>
                            <td>{{ $item->item_name }}</td>
                            <td>{{ str($item->category)->replace('_', ' ')->title() }}</td>
                            <td class="number">Rp {{ number_format($item->estimated_amount, 0, ',', '.') }}</td>
                            <td class="number">Rp {{ number_format($item->actual_amount, 0, ',', '.') }}</td>
                            <td>
                                @if ($item->actual_amount > $item->estimated_amount)
                                    Melebihi rencana
                                @elseif ($item->is_paid)
                                    Lunas
                                @elseif ($item->actual_amount > 0)
                                    Dibayar sebagian
                                @else
                                    Belum dibayar
                                @endif
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @endif
    </section>
</body>
</html>