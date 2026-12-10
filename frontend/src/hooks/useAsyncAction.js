import { useState } from 'react'
import { errorMessage } from '../store/request'

export default function useAsyncAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function clear() {
    setError('')
    setMessage('')
  }

  async function run(operation, success = '') {
    clear()
    setBusy(true)
    try {
      await operation()
      setMessage(success)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, message, clear, run }
}
