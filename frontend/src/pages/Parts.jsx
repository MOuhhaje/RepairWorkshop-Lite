import { useDispatch } from 'react-redux'
import CrudPage from '../components/CrudPage'
import useLoadData from '../hooks/useLoadData'
import { createPart, deletePart, fetchParts, selectParts, updatePart } from '../store/partsSlice'

const fields = [
  { name: 'name', label: 'Nom', maxLength: 150 },
  { name: 'reference', label: 'Référence', maxLength: 80 },
  { name: 'price', label: 'Prix (MAD)', type: 'number', min: 0, max: 99999999.99, step: '0.01' },
  { name: 'quantity', label: 'Quantité', type: 'number', min: 0, max: 2147483647, step: 1, defaultValue: 0 },
]
const columns = [
  { label: 'Référence', value: item => item.reference },
  { label: 'Nom', value: item => item.name },
  { label: 'Prix', value: item => item.price + ' MAD' },
  { label: 'Quantité', value: item => item.quantity },
]

export default function Parts() {
  const dispatch = useDispatch()
  const data = useLoadData(selectParts, fetchParts)

  return <CrudPage title="Pièces détachées" description="Gérez les références, les prix et les quantités en stock." data={data} fields={fields} columns={columns}
    onSave={(id, values, original) => dispatch(id
      ? updatePart({ id, values: { ...values, expected_quantity: original.quantity } })
      : createPart(values)).unwrap()}
    onDelete={id => dispatch(deletePart(id)).unwrap()} />
}
