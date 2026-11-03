import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export const TOPICS = [
  { slug: 'agent', title: 'Agent', description: '从工具调用与工作流，到上下文管理和强化学习。' },
  { slug: 'ai-systems', title: 'AI Systems', description: '模型原理、PyTorch、CUDA 与大模型推理系统。' },
  { slug: 'communications', title: '通信', description: '无线通信、信道仿真与通信系统中的 AI。' },
  { slug: 'development', title: '开发实践', description: 'Tauri、Web 与跨平台应用的工程实践。' },
] as const;

/** One publishing rule for routes, navigation, search and feeds. */
export async function getPublishedPosts(): Promise<BlogPost[]> {
  return (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf() || a.id.localeCompare(b.id)
  );
}

export function getPostTags(post: BlogPost): string[] {
  return post.data.tags.length ? post.data.tags : [post.id.split('/')[0]];
}

export function getPostTopic(post: BlogPost): typeof TOPICS[number] {
  const section = post.id.split('/')[0];
  if (section === 'agentic_ai') return TOPICS[0];
  if (section === 'comm') return TOPICS[2];
  if (section === 'webdev') return TOPICS[3];
  return TOPICS[1];
}

export function getPostUrl(post: BlogPost): string {
  return `/blog/${post.id}/`;
}

/** Pass the published collection so drafts never appear in series navigation. */
export function getSeriesPosts(post: BlogPost, posts: BlogPost[]): BlogPost[] {
  if (!post.data.series) return [];
  return posts.filter((entry) => !entry.data.draft && entry.data.series === post.data.series).sort(
    (a, b) => (a.data.seriesOrder ?? Number.MAX_SAFE_INTEGER) - (b.data.seriesOrder ?? Number.MAX_SAFE_INTEGER)
      || a.data.pubDate.valueOf() - b.data.pubDate.valueOf()
      || a.id.localeCompare(b.id)
  );
}
