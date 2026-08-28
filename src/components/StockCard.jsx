import { Pencil, Trash2, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts'
import { calcPnL, fmtCurrency, fmtNumber, pnlClass } from '../utils/calculations'

function Sparkline({ history, color }) {
    const data = history.map((price, i) => ({ i, price }))
    return (
        <div className="sparkline-wrap">
            <ResponsiveContainer width="100%" height={48}>
                <LineChart data={data}>
                    <Line
                        type="monotone"
                        dataKey="price"
                        stroke={color}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 3, fill: color }}
                    />
                    <Tooltip
                        contentStyle={{
                            background: '#1a1a24',
                            border: '1px solid rgba(255,255,255,0.08)',
                            borderRadius: 8,
                            fontSize: 11,
                            padding: '4px 10px',
                            color: '#f1f1f8',
                        }}
                        formatter={v => [`₹${Number(v).toLocaleString('en-IN')}`, 'Price']}
                        labelFormatter={() => ''}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    )
}

export default function StockCard({ stock, onEdit, onDelete }) {
    const { shares, buyPrice, currentPrice, ticker, name } = stock
    const { invested, current, pnl, pnlPct } = calcPnL(shares, buyPrice, currentPrice)
    const cls = pnlClass(pnl)

    const Icon = pnl > 0 ? TrendingUp : pnl < 0 ? TrendingDown : Minus
    const sparkColor = cls === 'profit' ? 'var(--green)' : cls === 'loss' ? 'var(--red)' : 'var(--text-muted)'

    // Always show a sparkline: use price history if available, else buy→current
    const rawHistory = stock.priceHistory && stock.priceHistory.length > 0
        ? stock.priceHistory
        : [buyPrice]

    return (
        <div className={`stock-card ${cls}-card`}>
            <div className={`card-glow ${cls}`} />

            <div className="card-top">
                <div>
                    <div className="stock-ticker">{ticker.toUpperCase()}</div>
                    {name && <div className="stock-name">{name}</div>}
                    {stock.buyDate && (() => {
                        const days = Math.floor((Date.now() - new Date(stock.buyDate)) / 86400000)
                        return <div className="stock-name" style={{ fontFamily: 'var(--font-mono)' }}>Held {days}d</div>
                    })()}
                </div>
                <span className={`badge ${cls}`}>
                    {pnl > 0 ? '+' : ''}{pnlPct.toFixed(2)}%
                </span>
            </div>

            {/* Sparkline */}
            <Sparkline history={[...rawHistory, currentPrice]} color={sparkColor} />

            <div className="card-stats">
                <div className="stat-item">
                    <div className="stat-label">Shares</div>
                    <div className="stat-value">{fmtNumber(shares)}</div>
                </div>
                <div className="stat-item">
                    <div className="stat-label">Buy Price</div>
                    <div className="stat-value">{fmtCurrency(buyPrice)}</div>
                </div>
                <div className="stat-item">
                    <div className="stat-label">Current Price</div>
                    <div className="stat-value">{fmtCurrency(currentPrice)}</div>
                </div>
                <div className="stat-item">
                    <div className="stat-label">Invested</div>
                    <div className="stat-value">{fmtCurrency(invested)}</div>
                </div>
            </div>

            <div className="card-divider" />

            <div className="card-pnl">
                <div>
                    <div className="pnl-label">P&amp;L</div>
                    <div className={`pnl-value ${cls}`}>
                        {pnl >= 0 ? '+' : ''}{fmtCurrency(pnl)}
                    </div>
                </div>
                <Icon
                    size={28}
                    color={cls === 'profit' ? 'var(--green)' : cls === 'loss' ? 'var(--red)' : 'var(--text-muted)'}
                    strokeWidth={2.5}
                />
            </div>

            <div className="card-actions">
                <button className="btn-icon edit" title="Edit"
                    onClick={e => { e.stopPropagation(); onEdit(stock) }}>
                    <Pencil size={15} />
                </button>
                <button className="btn-icon danger" title="Delete"
                    onClick={e => { e.stopPropagation(); onDelete(stock) }}>
                    <Trash2 size={15} />
                </button>
                <div style={{ flex: 1 }} />
                <div style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center', fontFamily: 'var(--font-mono)' }}>
                    Current: {fmtCurrency(current)}
                </div>
            </div>
        </div>
    )
}
