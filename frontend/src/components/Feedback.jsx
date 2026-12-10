import { usePreferences } from '../preferences'
export default function Feedback({ error, message }) {
  const { t } = usePreferences()
  return <>
    {error && <div className="alert alert-danger" role="alert">{t(error)}</div>}
    {message && <div className="alert alert-success" role="status">{t(message)}</div>}
  </>
}
