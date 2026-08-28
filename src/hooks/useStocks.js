import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

const STORAGE_KEY = 'stockvault_holdings'

function load() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        return raw ? JSON.parse(raw) : []
    } catch {
        return []
    }
}

function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function useStocks() {
    const [stocks, setStocks] = useState(load)

    useEffect(() => {
        save(stocks)
    }, [stocks])

    function addStock(data) {
        setStocks(prev => [...prev, { ...data, id: uuidv4(), createdAt: Date.now() }])
    }

    function updateStock(id, data) {
        setStocks(prev => prev.map(s => s.id === id ? { ...s, ...data } : s))
    }

    function deleteStock(id) {
        setStocks(prev => prev.filter(s => s.id !== id))
    }

    return { stocks, addStock, updateStock, deleteStock }
}
