import { createContext, useContext } from 'react'

export const UIContext = createContext(null)

export function useUI() {
  const ui = useContext(UIContext)
  if (!ui) throw new Error('useUI requires UIProvider')
  return ui
}
