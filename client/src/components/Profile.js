import React, { useState } from 'react';
import api, { errorMessage } from '../api';
import genres from '../constants/genres';
import './profile.css';

const Profile = ({ user, setLoginUser }) => {
  const [name, setName] = useState(user.name);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [showGenresDropdown, setShowGenresDropdown] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState('');

  const { selectedGenres } = user;
  const availableGenres = genres.filter((genre) => !selectedGenres.includes(genre));
  // Always matches what the dropdown shows, even before the user picks anything.
  const genreToAdd = availableGenres.includes(selectedGenre) ? selectedGenre : availableGenres[0];

  // Builds on the latest user, so quick changes in a row don't undo each other.
  const updateUser = (change) => setLoginUser((current) => current && { ...current, ...change(current) });

  const handleEditName = async () => {
    try {
      await api.put('/user/editname', { name });
      updateUser(() => ({ name }));
      setError(null);
    } catch (error) {
      console.error('Error updating name:', error.message);
      setError(errorMessage(error, 'Error updating name. Please try again.'));
    }
  };

  const handleEditPassword = async () => {
    try {
      await api.put('/user/editpassword', { password });
      setPassword('');
      setError(null);
    } catch (error) {
      console.error('Error updating password:', error.message);
      setError(errorMessage(error, 'Error updating password. Please try again.'));
    }
  };

  const handleAddSelectedGenre = async () => {
    try {
      await api.put('/user/addgenre', { genre: genreToAdd });
      updateUser((current) => ({
        selectedGenres: [...current.selectedGenres.filter((g) => g !== genreToAdd), genreToAdd],
      }));
      setError(null);
      setShowGenresDropdown(false);
    } catch (error) {
      console.error('Error adding genre:', error.message);
      setError(errorMessage(error, 'Error adding genre. Please try again.'));
    }
  };

  const handleDeleteGenre = async (genre) => {
    try {
      await api.put('/user/deletegenre', { genre });
      updateUser((current) => ({ selectedGenres: current.selectedGenres.filter((g) => g !== genre) }));
      setError(null);
    } catch (error) {
      console.error('Error deleting genre:', error.message);
      setError(errorMessage(error, 'Error deleting genre. Please try again.'));
    }
  };

  return (
    <div className="container profile">
      <h2>Profile</h2>
      {error && <p role="alert" className="text-danger">{error}</p>}
      <div>
        <label>Name:</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button onClick={handleEditName}>Edit Name</button>
      </div>
      <div>
        <label>Email:</label>
        <input
          type="text"
          value={user.email}
          disabled
        />
      </div>
      <div>
        <label>Password:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={handleEditPassword}>Edit Password</button>
      </div>
      <div>
        <h4>Selected Genres:</h4>
        <ul>
          {selectedGenres.map((genre) => (
            <li key={genre}>
              {genre} <button className="delete-button" onClick={() => handleDeleteGenre(genre)}>Delete</button>
            </li>
          ))}
        </ul>
        <button className="add-genre-button" disabled={availableGenres.length === 0} onClick={() => setShowGenresDropdown(!showGenresDropdown)}>Add Genre</button>
        {showGenresDropdown && availableGenres.length > 0 && (
          <div>
            <div className="genre-dropdown">
              <select value={genreToAdd} onChange={(e) => setSelectedGenre(e.target.value)}>
                {availableGenres.map((genre) => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>
            <button className="add-button" onClick={handleAddSelectedGenre}>Add</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
