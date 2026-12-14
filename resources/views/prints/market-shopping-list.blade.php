<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Daftar Belanja Pasar - {{ $calculation['preset_name'] }}</title>
    <style>
        @page { size: A4 portrait; margin: 12mm; }
        body { color: #1B1C1A; font: 11px/1.5 Arial, sans-serif; }
        h1, h2 { color: #0F5132; font-family: Georgia, serif; }
        h1 { margin: 0 0 4px; font-size: 24px; }
        h2 { margin: 20px 0 8px; font-size: 16px; }
        p { margin: 4px 0; }
        .muted { color: #4A4E4B; }
        .summary { display: flex; gap: 12px; margin: 16px 0 20px; }
        .summary-item { flex: 1; border: 1px solid #D5CFC4; border-radius: 6px; padding: 10px; }
        .summary-item strong { display: block; margin-top: 5px; color: #0F5132; font-size: 15px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border-bottom: 1px solid #D5CFC4; padding: 7px; text-align: left; vertical-align: top; }
        th { background: #F5F2EC; color: #4A4E4B; }
        thead { display: table-header-group; }
        tr { page-break-inside: avoid; }
        .number { text-align: right; white-space: nowrap; }
        .empty { border: 1px solid #D5CFC4; border-radius: 6px; padding: 10px; color: #4A4E4B; }
        .phase { page-break-inside: avoid; }
        .total { margin-top: 18px; border-top: 2px solid #0F5132; padding-top: 10px; text-align: right; font-size: 16px; font-weight: bold; color: #0F5132; }
        .note { margin-top: 18px; font-size: 10px; }
    </style>
</head>
<body>
    <header>
        <h1>Daftar Belanja Pasar</h1>
        <p>{{ $calculation['preset_name'] }}</p>
        <p class="muted">Target {{ number_format($calculation['target_portions'], 0, ',', '.') }} porsi · Dibuat {{ now()->format('d/m/Y H:i') }}</p>
    </header>

    <section class="summary" aria-label="Ringkasan belanja">
        <div class="summary-item">
            Estimasi total belanja
            <strong>Rp {{ number_format($calculation['total_estimated_cost'], 0, ',', '.') }}</strong>
        </div>
        <div class="summary-item">
            Estimasi biaya per porsi
            <strong>Rp {{ number_format($calculation['cost_per_portion'], 0, ',', '.') }}</strong>
        </div>
    </section>

    @foreach ($calculation['shopping_phases'] as $phase)
        <section class="phase" aria-label="{{ $phase['label'] }}">
            <h2>{{ $phase['label'] }}</h2>
            @if (count($phase['items']) === 0)
                <p class="empty">Belum ada bahan untuk fase belanja ini.</p>
            @else
                <table>
                    <thead>
                        <tr>
                            <th>Bahan</th>
                            <th class="number">Jumlah</th>
                            <th class="number">Harga satuan</th>
                            <th class="number">Estimasi</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($phase['items'] as $item)
                            <tr>
                                <td>{{ $item['name'] }}</td>
                                <td class="number">{{ rtrim(rtrim(number_format((float) $item['quantity'], 1, ',', '.'), '0'), ',') }} {{ $item['unit'] }}</td>
                                <td class="number">Rp {{ number_format($item['unit_price'], 0, ',', '.') }}</td>
                                <td class="number">Rp {{ number_format($item['subtotal'], 0, ',', '.') }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                    <tfoot>
                        <tr>
                            <th colspan="3">Subtotal fase</th>
                            <th class="number">Rp {{ number_format($phase['subtotal'], 0, ',', '.') }}</th>
                        </tr>
                    </tfoot>
                </table>
            @endif
        </section>
    @endforeach

    <p class="total">Total estimasi: Rp {{ number_format($calculation['total_estimated_cost'], 0, ',', '.') }}</p>
    <p class="note muted">Harga merupakan estimasi contoh, bukan harga pasar terkini. Konfirmasikan kembali ketersediaan, takaran, dan harga kepada keluarga atau pedagang setempat.</p>
</body>
</html>