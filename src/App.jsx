import { useState } from 'react'
import confetti from 'canvas-confetti'
import { Plus, TrendingUp, TrendingDown, Wallet, BarChart2, Search, SlidersHorizontal, Download } from 'lucide-react'
import { useStocks } from './hooks/useStocks'
import { useCountUp } from './hooks/useCountUp'
import { summaryStats, fmtCurrency, pnlClass, calcPnL } from './utils/calculations'
import { exportToCSV } from './utils/exportCsv'
import StockCard from './components/StockCard'
import StockModal from './components/StockModal'

// Confirm delete dialog
function ConfirmDialog({ stock, onConfirm, onClose }) {
    return (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
            <div className="modal" style={{ maxWidth: 380 }}>
                <div className="modal-header">
                    <span className="modal-title">Delete Holding</span>
                </div>
                <div className="confirm-body">
                    <div className="confirm-icon">🗑️</div>
                    <p className="confirm-text">
                        Remove <strong>{stock.ticker}</strong> from your portfolio?<br />
                        This action cannot be undone.
                    </p>
                </div>
                <div className="form-actions" style={{ marginTop: 28 }}>
                    <button className="btn-cancel" onClick={onClose}>Cancel</button>
                    <button className="btn-danger" onClick={onConfirm}>Yes, Delete</button>
                </div>
            </div>
        </div>
    )
}

const SORT_OPTIONS = [
    { value: 'added', label: 'Date Added' },
    { value: 'ticker', label: 'Ticker A–Z' },
    { value: 'pnl', label: 'P&L (High→Low)' },
    { value: 'pnlPct', label: '% Gain (High→Low)' },
    { value: 'invested', label: 'Invested (High→Low)' },
]

const FILTER_OPTIONS = [
    { value: 'all', label: 'All' },
    { value: 'profit', label: '🟢 Gains only' },
    { value: 'loss', label: '🔴 Losses only' },
]

function fireConfetti() {
    const colors = ['#6366f1', '#22d3a5', '#818cf8', '#fbbf24', '#a78bfa']
    confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.55 },
        colors,
        startVelocity: 35,
        gravity: 0.9,
        ticks: 200,
    })
}

// Animated summary card value
function AnimatedValue({ value, format, className }) {
    const animated = useCountUp(value)
    return <div className={className}>{format(animated)}</div>
}

export default function App() {
    const { stocks, addStock, updateStock, deleteStock } = useStocks()
    const [modal, setModal] = useState(null)
    const [confirm, setConfirm] = useState(null)
    const [search, setSearch] = useState('')
    const [sort, setSort] = useState('added')
    const [filter, setFilter] = useState('all')

    const { totalInvested, totalCurrent, totalPnl, totalPnlPct } = summaryStats(stocks)
    const pnlCls = pnlClass(totalPnl)

    const now = new Date().toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
    })

    function handleSave(data) {
        if (modal.mode === 'edit') {
            updateStock(modal.stock.id, data)
        } else {
            addStock(data)
            // Fire confetti if the stock is in profit
            if (data.currentPrice > data.buyPrice) {
                setTimeout(fireConfetti, 300)
            }
        }
        setModal(null)
    }

    function handleDelete() {
        deleteStock(confirm.id)
        setConfirm(null)
    }

    // ── Apply search → filter → sort ────────────────────────
    let visible = stocks

    if (search.trim()) {
        const q = search.trim().toLowerCase()
        visible = visible.filter(s =>
            s.ticker.toLowerCase().includes(q) ||
            (s.name || '').toLowerCase().includes(q)
        )
    }

    if (filter === 'profit') {
        visible = visible.filter(s => s.currentPrice > s.buyPrice)
    } else if (filter === 'loss') {
        visible = visible.filter(s => s.currentPrice < s.buyPrice)
    }

    visible = [...visible].sort((a, b) => {
        if (sort === 'ticker') return a.ticker.localeCompare(b.ticker)
        if (sort === 'pnl') {
            const pa = calcPnL(a.shares, a.buyPrice, a.currentPrice).pnl
            const pb = calcPnL(b.shares, b.buyPrice, b.currentPrice).pnl
            return pb - pa
        }
        if (sort === 'pnlPct') {
            const pa = calcPnL(a.shares, a.buyPrice, a.currentPrice).pnlPct
            const pb = calcPnL(b.shares, b.buyPrice, b.currentPrice).pnlPct
            return pb - pa
        }
        if (sort === 'invested') {
            return (b.shares * b.buyPrice) - (a.shares * a.buyPrice)
        }
        return (a.createdAt || 0) - (b.createdAt || 0)
    })

    return (
        <div className="app-shell">
            {/* Header */}
            <header className="header">
                <div className="header-brand">
                    <div className="header-logo">📈</div>
                    <span className="header-title">StockVault</span>
                </div>
                <span className="header-date">{now}</span>
            </header>

            {/* Main */}
            <main className="main-content">

                {/* Summary Strip */}
                <div className="summary-strip">
                    <div className="summary-card accent">
                        <div className="summary-label"><Wallet size={12} /> Total Invested</div>
                        {stocks.length
                            ? <AnimatedValue value={totalInvested} format={v => fmtCurrency(v)} className="summary-value accent" />
                            : <div className="summary-value accent">—</div>
                        }
                        <div className="summary-sub">{stocks.length} holding{stocks.length !== 1 ? 's' : ''}</div>
                    </div>

                    <div className="summary-card accent">
                        <div className="summary-label"><BarChart2 size={12} /> Current Value</div>
                        {stocks.length
                            ? <AnimatedValue value={totalCurrent} format={v => fmtCurrency(v)} className="summary-value accent" />
                            : <div className="summary-value accent">—</div>
                        }
                        <div className="summary-sub">Market value today</div>
                    </div>

                    <div className={`summary-card ${pnlCls === 'profit' ? 'green' : pnlCls === 'loss' ? 'red' : 'accent'}`}>
                        <div className="summary-label">
                            {totalPnl >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {' '}Total P&L
                        </div>
                        {stocks.length
                            ? <AnimatedValue
                                value={totalPnl}
                                format={v => `${v >= 0 ? '+' : ''}${fmtCurrency(v)}`}
                                className={`summary-value ${pnlCls}`}
                            />
                            : <div className={`summary-value ${pnlCls}`}>—</div>
                        }
                        {stocks.length > 0 && (
                            <div className="summary-sub">
                                {totalPnlPct >= 0 ? '+' : ''}{totalPnlPct.toFixed(2)}% overall
                            </div>
                        )}
                    </div>
                </div>

                {/* Toolbar — Search + Sort + Filter + Add */}
                <div className="toolbar">
                    <div className="search-wrap">
                        <Search size={15} className="search-icon" />
                        <input
                            id="search-input"
                            className="search-input"
                            placeholder="Search ticker or company…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                        {search && (
                            <button className="search-clear" onClick={() => setSearch('')} aria-label="Clear search">✕</button>
                        )}
                    </div>

                    <div className="controls-row">
                        <div className="control-wrap">
                            <SlidersHorizontal size={13} className="control-icon" />
                            <select
                                id="sort-select"
                                className="control-select"
                                value={sort}
                                onChange={e => setSort(e.target.value)}
                            >
                                {SORT_OPTIONS.map(o => (
                                    <option key={o.value} value={o.value}>{o.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-pills">
                            {FILTER_OPTIONS.map(o => (
                                <button
                                    key={o.value}
                                    className={`filter-pill ${filter === o.value ? 'active' : ''}`}
                                    onClick={() => setFilter(o.value)}
                                >
                                    {o.label}
                                </button>
                            ))}
                        </div>

                        <button
                            id="add-stock-btn"
                            className="btn-add"
                            onClick={() => setModal({ mode: 'add' })}
                        >
                            <Plus size={16} />
                            Add Stock
                        </button>

                        {stocks.length > 0 && (
                            <button
                                id="export-csv-btn"
                                className="btn-cancel"
                                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 16px', fontSize: 14, fontWeight: 600 }}
                                onClick={() => exportToCSV(stocks)}
                                title="Export portfolio to CSV"
                            >
                                <Download size={15} />
                                Export CSV
                            </button>
                        )}
                    </div>
                </div>

                {/* Content */}
                {stocks.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📊</div>
                        <div className="empty-title">No holdings yet</div>
                        <div className="empty-subtitle">
                            Add your first stock to start tracking your portfolio performance.
                        </div>
                        <button className="btn-add" style={{ marginTop: 8 }} onClick={() => setModal({ mode: 'add' })}>
                            <Plus size={16} /> Add First Stock
                        </button>
                    </div>
                ) : visible.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">🔍</div>
                        <div className="empty-title">No matches</div>
                        <div className="empty-subtitle">Try a different search term or filter.</div>
                    </div>
                ) : (
                    <div className="stock-grid" id="stock-grid">
                        {visible.map(stock => (
                            <StockCard
                                key={stock.id}
                                stock={stock}
                                onEdit={s => setModal({ mode: 'edit', stock: s })}
                                onDelete={s => setConfirm(s)}
                            />
                        ))}
                    </div>
                )}
            </main>

            {modal && (
                <StockModal
                    mode={modal.mode}
                    initial={modal.stock}
                    onSave={handleSave}
                    onClose={() => setModal(null)}
                />
            )}

            {confirm && (
                <ConfirmDialog
                    stock={confirm}
                    onConfirm={handleDelete}
                    onClose={() => setConfirm(null)}
                />
            )}
        </div>
    )
}
