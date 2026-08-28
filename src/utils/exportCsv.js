/**
 * Export portfolio holdings to a CSV file.
 * Raw numbers (not K/L formatted) so the CSV is spreadsheet-friendly.
 */
export function exportToCSV(stocks) {
    if (!stocks || stocks.length === 0) return

    const headers = [
        'Ticker',
        'Company',
        'Shares',
        'Buy Price (₹)',
        'Current Price (₹)',
        'Invested (₹)',
        'Current Value (₹)',
        'P&L (₹)',
        'P&L %',
        'Buy Date',
        'Days Held',
    ]

    const rows = stocks.map(s => {
        const invested = s.shares * s.buyPrice
        const currentVal = s.shares * s.currentPrice
        const pnl = currentVal - invested
        const pnlPct = invested > 0 ? ((pnl / invested) * 100).toFixed(2) : '0.00'
        const daysHeld = s.buyDate
            ? Math.floor((Date.now() - new Date(s.buyDate)) / 86400000)
            : ''

        return [
            s.ticker,
            s.name || '',
            s.shares,
            s.buyPrice,
            s.currentPrice,
            invested.toFixed(2),
            currentVal.toFixed(2),
            pnl.toFixed(2),
            pnlPct,
            s.buyDate || '',
            daysHeld,
        ]
    })

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(cell =>
                // Wrap in quotes if the cell contains comma, quote, or newline
                String(cell).includes(',') || String(cell).includes('"') || String(cell).includes('\n')
                    ? `"${String(cell).replace(/"/g, '""')}"`
                    : String(cell)
            ).join(',')
        )
        .join('\r\n')

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const date = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD
    link.href = url
    link.download = `StockVault_${date}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
}
