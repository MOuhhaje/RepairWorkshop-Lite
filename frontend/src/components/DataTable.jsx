import { usePreferences } from '../preferences'
export default function DataTable({ columns, items, actions }) {
  const { t } = usePreferences()
  return <div className="data-table">
    <table className="table table-hover">
      <thead><tr>
        {columns.map(column => <th scope="col" key={column.label}>{t(column.label)}</th>)}
        {actions && <th scope="col" className="text-end">{t('Actions')}</th>}
      </tr></thead>
      <tbody>{items.map(item => <tr key={item.id}>
        {columns.map(column => <td key={column.label}>{(column.render ? column.render(item) : column.value(item)) ?? '—'}</td>)}
        {actions && <td><div className="d-flex justify-content-end gap-2">{actions(item)}</div></td>}
      </tr>)}</tbody>
    </table>
  </div>
}
