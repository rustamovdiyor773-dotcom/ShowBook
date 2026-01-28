import React, { useEffect, useState } from "react";
import { StarIcon } from "@heroicons/react/24/solid";

const Hero = ({ searchQuery }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 6;
  const totalPages = 6;

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
            searchQuery
          )}&maxResults=35&key=AIzaSyAtvvA4stplCTpMpugij25g2iVofhLskpU`
        );

        if (!response.ok) throw new Error("Failed to fetch");

        const data = await response.json();

        const mappedBooks =
          data.items?.map((item) => ({
            id: item.id,
            title: item.volumeInfo.title || "Untitled",
            authors: item.volumeInfo.authors?.join(", ") || "Unknown Author",
            categories: item.volumeInfo.categories?.join(", ") || "General",
            rating: item.volumeInfo.averageRating || 0,
            pageCount: item.volumeInfo.pageCount || "N/A",
            printType: item.volumeInfo.printType || "Unknown",
            ratingsCount: item.volumeInfo.ratingsCount || 0,
            imageUrl: item.volumeInfo.imageLinks?.thumbnail || "",
            description: item.volumeInfo.description || "",
            infoLink: item.volumeInfo.infoLink || "#",
          })) || [];

        let limitedBooks = mappedBooks.slice(0, 35);

        if (limitedBooks.length < 35) {
          const missing = 35 - limitedBooks.length;
          const dummy = Array.from({ length: missing }, (_, i) => ({
            dummy: true,
            id: `dummy-${i}`,
          }));
          limitedBooks = [...limitedBooks, ...dummy];
        }

        setBooks(limitedBooks);
      } catch (error) {
        console.error("Fetch error:", error);
        const dummy = Array.from({ length: 35 }, (_, i) => ({
          dummy: true,
          id: `dummy-${i}`,
        }));
        setBooks(dummy);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [searchQuery]);

  const paginatedBooks = books.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  const getPlaceholder = (title) => {
    const initials = title
      .split(" ")
      .slice(0, 3)
      .map((word) => word[0]?.toUpperCase() || "")
      .join("");

    return `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="600" height="900">
        <rect width="100%" height="100%" fill="#1f2937"/>
        <text x="50%" y="50%" fill="#38bdf8" font-size="80" text-anchor="middle" dominant-baseline="middle">
          ${initials}
        </text>
      </svg>
    `)}`;
  };

  const pages = [1, 2, 3, 4, 5, 6];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-8 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-96 bg-gray-800 rounded-xl" />
        ))}
      </div>
    );
  }

  if (books.every((b) => b.dummy)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-cyan-300 text-xl">
        No books found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {paginatedBooks.map((book, index) => {
          if (book.dummy) {
            return (
              <div
                key={index}
                className="bg-gray-800 rounded-xl h-96 flex items-center justify-center text-gray-400"
              >
                No Book
              </div>
            );
          }

          return (
            <div
              key={book.id}
              className="bg-gray-800 rounded-xl p-4 hover:scale-105 transition"
            >
              <a
                href={book.infoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0"
                aria-label={`View ${book.title}`}
              />

              <img
                src={book.imageUrl || getPlaceholder(book.title)}
                onError={(e) =>
                  (e.target.src = getPlaceholder(book.title))
                }
                alt={book.title}
                className="w-full h-64 object-contain rounded-lg"
              />

              <h3 className="text-cyan-400 font-bold mt-4">
                {book.title}
              </h3>

              <p className="text-gray-400 text-sm">{book.authors}</p>

              <div className="flex mt-2">
                {[...Array(5)].map((_, i) => (
                  <StarIcon
                    key={i}
                    className={`h-5 w-5 ${i < Math.floor(book.rating)
                        ? "text-yellow-400"
                        : "text-gray-600"
                      }`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 text-sm text-cyan-300">
                <div>📄 {book.pageCount}</div>
                <div>📘 {book.printType}</div>
                <div>⭐ {book.ratingsCount}</div>
              </div>

              <div className="flex flex-wrap gap-1 mt-4">
                {book.categories
                  .split(",")
                  .slice(0, 3)
                  .map((cat, i) => (
                    <span
                      key={i}
                      className="bg-cyan-900 text-cyan-300 px-2 py-1 rounded text-xs"
                    >
                      {cat.trim()}
                    </span>
                  ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-center gap-2 mt-8">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          className="px-4 py-2 bg-gray-800 text-cyan-300 rounded"
        >
          Prev
        </button>

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => setCurrentPage(p)}
            className={`px-4 py-2 rounded ${p === currentPage
                ? "bg-cyan-600 text-white"
                : "bg-gray-800 text-cyan-300"
              }`}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => setCurrentPage((p) => Math.min(6, p + 1))}
          className="px-4 py-2 bg-gray-800 text-cyan-300 rounded"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Hero;
