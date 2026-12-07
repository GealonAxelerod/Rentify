import { Search } from 'lucide-react';
import PropTypes from 'prop-types';

export default function SearchBar({ value, onChange, onSearch, placeholder = 'Search cameras, tools, and more...' }) {
  const submit = event => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form className="market-hero-search" role="search" onSubmit={submit}>
      <Search size={19} aria-hidden="true" />
      <input
        aria-label="Search rentals"
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
      />
      <button type="submit"><Search size={15} aria-hidden="true" /> Search</button>
    </form>
  );
}

SearchBar.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onSearch: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
}
