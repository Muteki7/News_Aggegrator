import React from 'react';
import ArticleList from './ArticleList';

const NewsPage = () => (
  <ArticleList title="My Feed" path="/news/feed" emptyText="No news available for the selected genres." />
);

export default NewsPage;
