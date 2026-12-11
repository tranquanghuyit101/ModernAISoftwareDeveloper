export interface CoverPreset {
  label: string;
  category: string;
  url: string;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    label: "Tech Workshop",
    category: "Workshop",
    url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Campus Sports",
    category: "Sports",
    url: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Student Social",
    category: "Social",
    url: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Academic Seminar",
    category: "Academic",
    url: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Campus Community",
    category: "Other",
    url: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80",
  },
];

const DEFAULT_BY_CATEGORY: Record<string, string> = Object.fromEntries(
  COVER_PRESETS.map((p) => [p.category, p.url])
);

export function getEventCoverUrl(imageUrl: string | undefined, category: string): string {
  const trimmed = imageUrl?.trim();
  if (trimmed) return trimmed;
  return DEFAULT_BY_CATEGORY[category] || COVER_PRESETS[0].url;
}
