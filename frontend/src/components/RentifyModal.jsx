import { useId } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';
import './RentifyModal.css';

export default function RentifyModal({
  title,
  subtitle,
  icon: Icon,
  onClose,
  closeLabel = 'Close dialog',
  closeDisabled = false,
  maxWidth = '480px',
  className = '',
  children,
}) {
  const titleId = useId();
  const subtitleId = subtitle ? `${titleId}-subtitle` : undefined;

  return (
    <div className="rentify-modal-overlay" onClick={() => !closeDisabled && onClose()}>
      <section
        className={`rentify-modal${className ? ` ${className}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitleId}
        style={{ '--rentify-modal-width': maxWidth }}
        onClick={event => event.stopPropagation()}
      >
        <header className="rentify-modal-header">
          <div className="rentify-modal-heading">
            {Icon && (
              <span className="rentify-modal-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
            )}
            <div className="rentify-modal-title-group">
              <h2 id={titleId}>{title}</h2>
              {subtitle && <p id={subtitleId}>{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            className="rentify-modal-close"
            onClick={onClose}
            aria-label={closeLabel}
            disabled={closeDisabled}
          >
            <X size={18} />
          </button>
        </header>
        <div className="rentify-modal-body">{children}</div>
      </section>
    </div>
  );
}

RentifyModal.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  icon: PropTypes.elementType,
  onClose: PropTypes.func.isRequired,
  closeLabel: PropTypes.string,
  closeDisabled: PropTypes.bool,
  maxWidth: PropTypes.string,
  className: PropTypes.string,
  children: PropTypes.node,
}
