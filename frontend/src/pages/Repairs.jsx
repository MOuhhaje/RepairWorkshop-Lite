import { useSelector } from 'react-redux'
import RepairList from '../components/RepairList'
import useQueryFilters from '../hooks/useQueryFilters'
import { selectAuth } from '../store/authSlice'

export default function Repairs() {
  const { user } = useSelector(selectAuth)
  const query = useQueryFilters()
  return <RepairList title="Réparations" basePath="/repairs" canCreate={user.role === 'gerant'} {...query} />
}
