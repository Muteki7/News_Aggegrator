// Genres a user can pick, mapped to the newsdata.io filters that fetch them.
// Genres without a matching newsdata.io category use a keyword search.
module.exports = {
  Politics: { category: "politics" },
  Technology: { category: "technology" },
  Sports: { category: "sports" },
  Entertainment: { category: "entertainment" },
  Science: { category: "science" },
  Health: { category: "health" },
  Business: { category: "business" },
  World: { category: "world" },
  Food: { category: "food" },
  Travel: { category: "tourism" },
  Environment: { category: "environment" },
  Fashion: { category: "lifestyle", q: "fashion" },
  Music: { category: "entertainment", q: "music" },
  Movies: { category: "entertainment", q: "movie OR film" },
  Books: { q: "books OR novel" },
  Art: { q: 'artwork OR "art exhibition"' },
};
