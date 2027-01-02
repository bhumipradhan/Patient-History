import { useState } from "react";
import MyHistory from "./pages/MyHistory";
import Medicines from "./pages/Medicines";
import Ask from "./Ask";

const PAGES = { "My medicines": Medicines, "Ask": Ask, "My history": MyHistory };

function App() {
  const [page, setPage] = useState("My medicines");
  const Page = PAGES[page];

  return (
    <>
      <nav>
        {Object.keys(PAGES).map((name) => (
          <button key={name} onClick={() => setPage(name)} aria-current={page === name ? "page" : undefined}>
            {name}
          </button>
        ))}
      </nav>
      <Page />
    </>
  );
}

export default App;