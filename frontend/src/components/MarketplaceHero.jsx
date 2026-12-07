import { useState } from 'react';
import PropTypes from 'prop-types';
import SearchBar from './SearchBar';

export default function MarketplaceHero({ items, onSearch }) {
  const [query, setQuery] = useState('');
  const heroItems = (items.filter(item => item.featured).length
    ? items.filter(item => item.featured)
    : items).slice(0, 3);

  return (
    <section className="market-hero">
      <div className="market-hero-copy">
        <h1>Rent Smart. Live Better.</h1>
        <p>Find and rent the best items near you.</p>
        <SearchBar value={query} onChange={setQuery} onSearch={onSearch} />
      </div>
      <div className="market-hero-art" aria-hidden="true">
        {heroItems.map(item => (
          <div className="market-hero-product" key={item.id}>
            <img src={item.image} alt="" />
          </div>
        ))}
      </div>
    </section>
  );
}

MarketplaceHero.propTypes = {
  items: PropTypes.array.isRequired,
  onSearch: PropTypes.func.isRequired,
}
