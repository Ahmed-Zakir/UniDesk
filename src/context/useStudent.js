import { createContext, useContext } from 'react'

export const StudentContext = createContext(null)

export function useStudent() {
  const student = useContext(StudentContext)
  if (!student) throw new Error('useStudent must be used within StudentProvider')
  return student
}
