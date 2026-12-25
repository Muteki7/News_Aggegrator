import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Header = ({ isLoggedIn, onLogOut }) => {
  const navigate = useNavigate();

  const handleLogOut = () => {
    onLogOut();
    navigate('/Login');
  };

  return (
    <div className="header">
      <nav>
        <ul>
          <li>
            <Link to="/All" className='hedlink'>Home</Link>
          </li>
          {!isLoggedIn && <li><Link to="/Login" className='hedlink'>Login</Link></li>}
          {isLoggedIn && (
            <>
              <li><Link to="/news" className='hedlink'>My Feed</Link></li>
              <li><Link to="/profile" className='hedlink'>Profile</Link></li>
              <li><button type="button" className="btn btn-link hedlink p-0 m-0 align-baseline" onClick={handleLogOut}>Logout</button></li>
            </>
          )}
        </ul>
      </nav>
    </div>
  );
};

export default Header;
