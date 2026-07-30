import { Rating } from '@mui/material';
import type { BookSummary } from '../types';

interface Props {
  book: BookSummary;
  onSelect?: (id: number) => void;
}

export default function BookCard({ book, onSelect }: Props) {
  return (
    <article
      className="book-card"
      onClick={() => onSelect?.(book.id)}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={(e) => {
        if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect(book.id);
        }
      }}
    >
      <div className="book-card-cover">
        <img src={book.coverImageUrl} alt={`Cover of ${book.title}`} loading="lazy" />
        <span className={`availability-badge ${book.isAvailable ? 'available' : 'checked-out'}`}>
          {book.isAvailable ? 'Available' : 'Checked Out'}
        </span>
      </div>
      <div className="book-card-body">
        <h3>{book.title}</h3>
        <p className="author">{book.author}</p>
        <p className="description">{book.description.slice(0, 120)}{book.description.length > 120 ? '…' : ''}</p>
        <div className="rating-row">
          <Rating value={book.averageRating} precision={0.1} readOnly size="small" />
          <span>{book.averageRating.toFixed(1)}</span>
        </div>
      </div>
    </article>
  );
}
