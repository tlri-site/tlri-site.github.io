import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import site from '../data/site.json';
import { allPosts, postUrl } from '../lib/blog';

// RSS feed of every blog post, newest first. Address: /rss.xml
// The RSS <author> field must be an email address, so the author's name goes in <dc:creator>.
const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET(context: APIContext) {
  if (!context.site) throw new Error('rss.xml: set `site` in astro.config.mjs.');
  const posts = await allPosts();
  return rss({
    title: `The Learning Loop | ${site.shortName}`,
    description: `The Learning Loop: blogs by educators, for educators, from ${site.name}.`,
    site: context.site,
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    customData: '<language>en-in</language>',
    items: posts.map((post) => ({
      title: post.data.title,
      link: postUrl(post),
      pubDate: post.data.date,
      description: post.data.summary,
      customData: `<dc:creator>${escapeXml(post.data.author)}</dc:creator>`,
    })),
  });
}
