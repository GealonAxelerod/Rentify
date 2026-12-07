import BackButton from '../../components/BackButton';
import PropTypes from 'prop-types';
import './SettingsPages.css';

export default function SettingsPageHeader({ title, backLabel = 'Back to account settings' }) {
  return (
    <header className="home-section settings-page-header">
      <div className="search-title-row settings-page-title-row">
        <BackButton label={backLabel} />
        <h1>{title}</h1>
      </div>
    </header>
  );
}

SettingsPageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  backLabel: PropTypes.string,
}
