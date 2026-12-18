import { searchIndex } from "@/lib/search-index";
import { SearchBox } from "./search-box";

export const metadata = { title: "Search · {insert witty name here} Museum" };

export default function SearchPage() {
  return (
    <>
      <div className="room-title">
        <h1>SEARCH</h1>
      </div>
      <SearchBox entries={searchIndex()} />
    </>
  );
}
