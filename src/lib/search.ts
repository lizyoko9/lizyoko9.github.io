import Fuse from 'fuse.js';

export interface SearchEntry {
  title: string;
  description?: string;
  teaser?: { title: string; description: string };
  body?: string;
  url: string;
}

const normalize = (text = '') => text.normalize('NFKC').toLowerCase();

export function createArticleSearch(entries: SearchEntry[]) {
  const documents = entries.map(entry => ({
    entry,
    title: normalize(entry.title),
    description: normalize(entry.description),
    shortTitle: normalize(entry.teaser?.title),
    shortDescription: normalize(entry.teaser?.description),
    body: normalize(entry.body),
  }));

  // Keep typo tolerance on short fields. Fuzzy matches in long code blocks add noise.
  const fuzzy = new Fuse(documents, {
    keys: [
      { name: 'title', weight: 0.5 },
      { name: 'shortTitle', weight: 0.25 },
      { name: 'description', weight: 0.25 },
    ],
    ignoreLocation: true,
    threshold: 0.25,
  });

  return (input: string): SearchEntry[] => {
    const query = normalize(input.trim());
    if (query.length < 2) return [];

    // Exact matches anywhere in the article take precedence over spelling suggestions.
    const hits: SearchEntry[][] = [[], [], [], []];
    for (const { entry, title, description, shortTitle, shortDescription, body } of documents) {
      // If the reader searched for homepage copy, show it below the full article title.
      const inTitle = title.includes(query);
      const inShortTitle = shortTitle.includes(query);
      const inShortDescription = shortDescription.includes(query);
      const result = entry.teaser && !inTitle && (inShortTitle || inShortDescription)
        ? { ...entry, description: entry.teaser.title + ' ' + entry.teaser.description }
        : entry;
      if (title === query || shortTitle === query) hits[0].push(result);
      else if (inTitle || inShortTitle) hits[1].push(result);
      else if (description.includes(query) || inShortDescription) hits[2].push(result);
      else if (body.includes(query)) hits[3].push(entry);
    }
    const exact = hits.flat();
    return exact.length ? exact : fuzzy.search(query).map(result => result.item.entry);
  };
}
