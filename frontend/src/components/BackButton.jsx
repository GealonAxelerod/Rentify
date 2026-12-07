import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'

export default function BackButton({ to, onClick, label = 'Go back', className = '' }) {
  const navigate = useNavigate()

  const handleClick = () => {
    if (onClick) {
      onClick()
      return
    }
    if (to) {
      navigate(to)
      return
    }
    navigate(-1)
  }

  return (
    <button
      type="button"
      className={`back-button${className ? ` ${className}` : ''}`}
      onClick={handleClick}
      aria-label={label}
    >
      <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
    </button>
  )
}

BackButton.propTypes = {
  to: PropTypes.string,
  onClick: PropTypes.func,
  label: PropTypes.string,
  className: PropTypes.string,
}
