import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

export default function useLoadData(selector, fetchAction) {
  const dispatch = useDispatch()
  const data = useSelector(selector)

  useEffect(() => {
    dispatch(fetchAction())
  }, [dispatch, fetchAction])

  return { ...data, reload: () => dispatch(fetchAction()).unwrap() }
}
