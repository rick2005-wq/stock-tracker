/**
 * Stock P&L calculation utilities
 */

export function calcPnL(shares, buyPrice, currentPrice) {
    const invested = shares * buyPrice
    const current = shares * currentPrice
    const pnl = current - invested
    const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0
    return { invested, current, pnl, pnlPct }
}

export function fmtCurrency(val) {
    const abs = Math.abs(val)
    if (abs >= 1_00_000)
        return (val < 0 ? '-' : '') + '₹' + (abs / 1_00_000).toFixed(2) + 'L'
    if (abs >= 1000)
        return (val < 0 ? '-' : '') + '₹' + (abs / 1000).toFixed(2) + 'K'
    return new Intl.NumberFormat('en-IN', {
        style: 'currency', currency: 'INR', minimumFractionDigits: 2
    }).format(val)
}

export function fmtNumber(val) {
    return new Intl.NumberFormat('en-IN').format(val)
}

export function pnlClass(pnl) {
    if (pnl > 0) return 'profit'
    if (pnl < 0) return 'loss'
    return 'neutral'
}

export function summaryStats(stocks) {
    let totalInvested = 0
    let totalCurrent = 0
    for (const s of stocks) {
        const { invested, current } = calcPnL(s.shares, s.buyPrice, s.currentPrice)
        totalInvested += invested
        totalCurrent += current
    }
    const totalPnl = totalCurrent - totalInvested
    const totalPnlPct = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0
    return { totalInvested, totalCurrent, totalPnl, totalPnlPct }
}
