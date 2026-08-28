import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { calcPnL, fmtCurrency, pnlClass } from '../utils/calculations'

const EMPTY = { ticker: '', name: '', shares: '', buyPrice: '', currentPrice: '', buyDate: '', priceHistory: '' }

export default function StockModal({ mode, initial, onSave, onClose }) {
    const [form, setForm] = useState(initial ? {
        ticker: initial.ticker,
        name: initial.name || '',
        shares: String(initial.shares),
        buyPrice: String(initial.buyPrice),
        currentPrice: String(initial.currentPrice),
        buyDate: initial.buyDate || '',
        priceHistory: initial.priceHistory ? initial.priceHistory.join(', ') : '',
    } : EMPTY)

    useEffect(() => {
        function onKey(e) { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [onClose])

    function set(key) {
        return e => setForm(f => ({ ...f, [key]: e.target.value }))
    }

    const shares = parseFloat(form.shares)
    const buyPrice = parseFloat(form.buyPrice)
    const curPrice = parseFloat(form.currentPrice)

    const hasPreview = shares > 0 && buyPrice > 0 && curPrice > 0
    const preview = hasPreview ? calcPnL(shares, buyPrice, curPrice) : null
    const cls = preview ? pnlClass(preview.pnl) : 'neutral'

    const valid = form.ticker.trim().length > 0 && shares > 0 && buyPrice > 0 && curPrice > 0

    function handleSubmit(e) {
        e.preventDefault()
        if (!valid) return
        // Parse priceHistory: comma-separated numbers
        const history = form.priceHistory
            .split(',')
            .map(s => parseFloat(s.trim()))
            .filter(n => !isNaN(n) && n > 0)
        onSave({
            ticker: form.ticker.trim().toUpperCase(),
            name: form.name.trim(),
            shares,
            buyPrice,
            currentPrice: curPrice,
            buyDate: form.buyDate || null,
            priceHistory: history.length > 0 ? history : null,
        })
    }

    return (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
            <div className="modal" role="dialog" aria-modal="true">
                <div className="modal-header">
                    <span className="modal-title">
                        {mode === 'edit' ? '✏️ Edit Holding' : '➕ Add Holding'}
                    </span>
                    <button className="btn-close" onClick={onClose} aria-label="Close">
                        <X size={16} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} autoComplete="off">
                    <div className="form-grid">
                        <div className="form-group">
                            <label className="form-label" htmlFor="ticker">Ticker Symbol *</label>
                            <input
                                id="ticker"
                                className="form-input"
                                placeholder="e.g. RELIANCE"
                                value={form.ticker}
                                onChange={set('ticker')}
                                autoFocus
                                required
                                maxLength={20}
                                style={{ textTransform: 'uppercase' }}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="name">Company Name</label>
                            <input
                                id="name"
                                className="form-input"
                                placeholder="Optional"
                                value={form.name}
                                onChange={set('name')}
                                maxLength={60}
                            />
                        </div>

                        <div className="form-group full">
                            <label className="form-label" htmlFor="shares">No. of Shares *</label>
                            <input
                                id="shares"
                                className="form-input"
                                type="number"
                                placeholder="0"
                                min="0.0001"
                                step="any"
                                value={form.shares}
                                onChange={set('shares')}
                                required
                            />
                        </div>

                        <div className="form-group full">
                            <label className="form-label" htmlFor="buyPrice">Buy Price per Share (₹) *</label>
                            <input
                                id="buyPrice"
                                className="form-input"
                                type="number"
                                placeholder="0.00"
                                min="0.0001"
                                step="any"
                                value={form.buyPrice}
                                onChange={set('buyPrice')}
                                required
                            />
                            {shares > 0 && buyPrice > 0 && (
                                <div className="field-hint">
                                    {shares} × {fmtCurrency(buyPrice)} = <strong>{fmtCurrency(shares * buyPrice)}</strong> total invested
                                </div>
                            )}
                        </div>

                        <div className="form-group full">
                            <label className="form-label" htmlFor="currentPrice">Current Price per Share (₹) *</label>
                            <input
                                id="currentPrice"
                                className="form-input"
                                type="number"
                                placeholder="0.00"
                                min="0.0001"
                                step="any"
                                value={form.currentPrice}
                                onChange={set('currentPrice')}
                                required
                            />
                            {shares > 0 && curPrice > 0 && (
                                <div className="field-hint">
                                    {shares} × {fmtCurrency(curPrice)} = <strong>{fmtCurrency(shares * curPrice)}</strong> current value
                                </div>
                            )}
                        </div>

                        <div className="form-group full">
                            <label className="form-label" htmlFor="buyDate">Buy Date <span style={{ color: 'var(--text-muted)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
                            <input
                                id="buyDate"
                                className="form-input"
                                type="date"
                                value={form.buyDate}
                                onChange={set('buyDate')}
                                max={new Date().toISOString().split('T')[0]}
                                style={{ colorScheme: 'dark' }}
                            />
                            {form.buyDate && (() => {
                                const days = Math.floor((Date.now() - new Date(form.buyDate)) / 86400000)
                                return <div className="field-hint">Held for <strong>{days} day{days !== 1 ? 's' : ''}</strong></div>
                            })()}
                        </div>

                        <div className="form-group full">
                            <label className="form-label" htmlFor="priceHistory">
                                Price History <span style={{ color: 'var(--text-muted)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional — for sparkline)</span>
                            </label>
                            <input
                                id="priceHistory"
                                className="form-input"
                                placeholder="e.g. 2200, 2350, 2400, 2600, 2750"
                                value={form.priceHistory}
                                onChange={set('priceHistory')}
                            />
                            <div className="field-hint">Enter past prices separated by commas, oldest → newest</div>
                        </div>
                    </div>

                    {hasPreview && (
                        <div className="preview-box">
                            <div className="preview-row">
                                <span className="preview-key">Amount Invested</span>
                                <span className="preview-val">{fmtCurrency(preview.invested)}</span>
                            </div>
                            <div className="preview-row">
                                <span className="preview-key">Current Value</span>
                                <span className="preview-val">{fmtCurrency(preview.current)}</span>
                            </div>
                            <div className="preview-row">
                                <span className="preview-key">P&amp;L</span>
                                <span className={`preview-val ${cls}`}>
                                    {preview.pnl >= 0 ? '+' : ''}{fmtCurrency(preview.pnl)}
                                    {' '}({preview.pnlPct >= 0 ? '+' : ''}{preview.pnlPct.toFixed(2)}%)
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="form-actions">
                        <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-submit" disabled={!valid}>
                            {mode === 'edit' ? 'Update Holding' : 'Add to Portfolio'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
