import { useSearchParams } from 'react-router-dom'

export default function useQueryFilters() {
  const [params, setParams] = useSearchParams()
  const filters = { q: params.get('q') || '', status: params.get('status') || '', type: params.get('type') || '' }

  function setFilter(key, value) {
    setParams(previous => {
      const next = new URLSearchParams(previous)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    }, { replace: true })
  }

  function clearFilters() {
    setParams(previous => {
      const next = new URLSearchParams(previous)
      for (const key of Object.keys(filters)) next.delete(key)
      return next
    }, { replace: true })
  }

  return { filters, setFilter, clearFilters }
}
