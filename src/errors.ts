import { createContext, useContext } from 'react'

// App-level error handler: logs out on 401, otherwise shows a banner.
export const ErrorContext = createContext<(err: unknown) => void>(() => {})
export const useOnError = () => useContext(ErrorContext)
