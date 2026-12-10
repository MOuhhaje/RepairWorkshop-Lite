// Transforme une réponse Axios en résultat ou message exploitable par Redux.
export const errorMessage = (error, fallback = 'Une erreur est survenue.') =>
  typeof error === 'string' ? error : error?.response?.data?.message || fallback

export async function request(operation, { rejectWithValue }) {
  try {
    return await operation()
  } catch (error) {
    return rejectWithValue(errorMessage(error))
  }
}
