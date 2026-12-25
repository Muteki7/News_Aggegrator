import React from 'react';
import genres from '../../constants/genres';

const GenreGrid = ({ selectedGenres, onGenreToggle }) => {
  return (
    <div className="genre-grid">
      {genres.map(genre => (
        <label key={genre} className="genre-checkbox">
          <input
            type="checkbox"
            checked={selectedGenres.includes(genre)}
            onChange={() => onGenreToggle(genre)}
          />
          {genre}
        </label>
      ))}
    </div>
  );
};

export default GenreGrid;
