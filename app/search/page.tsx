import { searchIndex } from "@/lib/search-index";
import { SearchBox } from "./search-box";

export const metadata = { title: "Search · {insert witty name here} Museum" };

export default function SearchPage() {
  return (
    <>
      <div className="room-title">
        <div className="eyebrow">Know the name but not the room?</div>
        <h1>SEARCH</h1>
      </div>
      <SearchBox entries={searchIndex()} />
    </>
  );
}
