export const EVENT_CATEGORIES = [
  "All",
  "Workshop",
  "Sports",
  "Social",
  "Academic",
  "Other",
] as const;

interface EventFiltersBarProps {
  query: string;
  category: string;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
}

export function EventFiltersBar({
  query,
  category,
  onQueryChange,
  onCategoryChange,
}: EventFiltersBarProps) {
  return (
    <section className="filters-bar" aria-label="Filter events">
      <div className="field">
        <label htmlFor="event-search">Search events</label>
        <input
          id="event-search"
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search by title, room, or city..."
        />
      </div>

      <div className="field">
        <label htmlFor="event-category-filter">Category</label>
        <select
          id="event-category-filter"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
