import { Navigate, useParams } from 'react-router-dom'
import { fieldOf } from './data'

/** Old /design links land on that cause's pieces. */
export default function Design27() {
  const { slug } = useParams()
  return <Navigate to={fieldOf(slug) ? `/shop?design=${slug}&og=1` : '/shop'} replace />
}
