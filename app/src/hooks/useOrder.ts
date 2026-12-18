import { createContext, useContext } from 'react'

/** Opens the order dialog, optionally with one item pre-selected. */
export const OrderCtx = createContext<(itemName?: string) => void>(() => {})
export const useOrder = () => useContext(OrderCtx)
