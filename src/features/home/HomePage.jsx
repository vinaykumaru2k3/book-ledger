import React from "react";
import { useBooks } from "../../app/AppContext";
import ReadingNow from "./ReadingNow";
import YearPanel from "./YearPanel";

/** Home: what you are reading now, then how the year is going. */
function HomePage() {
  const { books } = useBooks();
  return (
    <div className="pk-home">
      <ReadingNow books={books} />
      <YearPanel books={books} />
    </div>
  );
}

export default HomePage;
