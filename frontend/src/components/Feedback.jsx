export default function Feedback({ error, message }) {
  return <>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    {message && <div className="alert alert-success" role="status">{message}</div>}
  </>
}
