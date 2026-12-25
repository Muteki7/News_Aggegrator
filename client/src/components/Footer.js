import './style.css';
import React from 'react';

const Footer = () => {
  return (
    <div>
      <div className="footer">
        <h1 className="brand-name">NewsApp</h1>
        <a href="https://www.newsdata.io" target="_blank" rel="noopener noreferrer">
          Powered by NewsData.io API
        </a>
      </div>
    </div>
  );
};

export default Footer;
