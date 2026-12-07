import { ChevronRight, Heart, MapPin, Star } from 'lucide-react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';

export default function ItemCard({ item }) {
  const navigate = useNavigate();
  const { toggleFavorite, isFavorited } = useApp();
  const favorited = isFavorited(item.id);
  const available = item.available !== false;
  const openItem = () => navigate(`/item/${item.id}`);

  return (
    <article className="item-card">
      <button className="item-card-media" onClick={openItem} aria-label={`View ${item.title}`}>
        <img className="item-card-image" src={item.image} alt={item.title} loading="lazy" decoding="async" />
        <span className={`item-card-availability${available ? '' : ' unavailable'}`}>
          {available ? 'Available' : 'Unavailable'}
        </span>
      </button>
      <button
        className="item-card-favorite"
        onClick={() => toggleFavorite(item.id)}
        aria-label={favorited ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}
        aria-pressed={favorited}
      >
        <Heart size={17} fill={favorited ? 'currentColor' : 'none'} />
      </button>
      <div className="item-card-content">
        <button className="item-card-title" onClick={openItem}>{item.title}</button>
        <div className="item-card-rating">
          <Star size={14} fill="var(--rating-star)" color="var(--rating-star)" aria-hidden="true" />
          <span>{item.rating} ({item.reviews})</span>
        </div>
        <div className="item-card-location">
          <MapPin size={14} aria-hidden="true" />
          <span>{item.distance || item.location}</span>
        </div>
        <div className="item-card-price">
          ₱{item.price}<small>/{item.pricePeriod || 'day'}</small>
        </div>
        <button className="item-card-rent" onClick={openItem} disabled={!available}>
          Rent now <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

ItemCard.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    image: PropTypes.string,
    price: PropTypes.number,
    pricePeriod: PropTypes.string,
    rating: PropTypes.number,
    reviews: PropTypes.oneOfType([PropTypes.number, PropTypes.array]),
    distance: PropTypes.string,
    location: PropTypes.string,
    available: PropTypes.bool,
  }).isRequired,
}
