import { getCollection } from 'astro:content';
import { getPublishedPosts, getPostUrl } from '../lib/posts';

export async function GET() {
    const posts = await getPublishedPosts();
    const essays = await getCollection('essays');

    const searchList = [
        ...posts.map(post => ({
            title: post.data.title,
            description: post.data.description,
            teaser: post.data.teaser,
            url: getPostUrl(post),
            body: post.body,
        })),
        ...essays.map(essay => ({
            title: essay.data.title,
            description: essay.data.description,
            url: `/essays/${essay.id}/`,
            body: essay.body,
        })),
    ];

    return new Response(JSON.stringify(searchList), {
        headers: {
            'content-type': 'application/json',
        },
    });
}

