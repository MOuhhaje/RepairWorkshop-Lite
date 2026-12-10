import RepairList from '../components/RepairList'
import useQueryFilters from '../hooks/useQueryFilters'

export default function MyRepairs() {
  const query = useQueryFilters()
  return <RepairList title="Mes réparations" basePath="/my-repairs" {...query} />
}
