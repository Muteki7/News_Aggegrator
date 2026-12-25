import React, { useState, useEffect } from 'react';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import api, { errorMessage } from '../api';
import NewsItem from './NewsItem';

const PAGE_SIZE = 21;

// Loads articles from one of the server's news routes and shows them in pages.
const ArticleList = ({ title, path, emptyText }) => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);

  const lastPage = Math.max(Math.ceil(articles.length / PAGE_SIZE) - 1, 0);

  useEffect(() => {
    document.title = `News - ${title}`;
  }, [title]);

  useEffect(() => {
    const loadNews = async () => {
      try {
        const response = await api.get(path);
        setArticles(response.data.articles);
      } catch (error) {
        console.error('Error fetching news data:', error.message);
        setError(errorMessage(error, 'Could not load news. Please try again later.'));
      } finally {
        setLoading(false);
      }
    };

    loadNews();
  }, [path]);

  return (
    <div className="container my-3">
      <h1>{title}</h1>
      {loading && <p>Loading...</p>}
      {error && <p role="alert" className="text-danger">{error}</p>}
      {!loading && !error && articles.length === 0 && <p>{emptyText}</p>}
      <div className="row">
        {articles
          .slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
          .map((article) => (
            <div className="col-md-4" key={article.url}>
              <NewsItem
                title={article.title}
                description={article.description}
                urlToImage={article.image}
                newsUrl={article.url}
                source={article.source}
              />
            </div>
          ))}
      </div>
      {articles.length > PAGE_SIZE && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <button className="btn btn-primary" onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 0}>
            <FaArrowLeft /> Previous
          </button>
          <button className="btn btn-primary" onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === lastPage}>
            Next <FaArrowRight />
          </button>
        </div>
      )}
    </div>
  );
};

export default ArticleList;
