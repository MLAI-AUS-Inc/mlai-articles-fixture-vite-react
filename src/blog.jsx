import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const origin = 'https://mlai-aus-inc.github.io';
const site = 'MLAI framework sandbox';

function Page({ base, post, children }) {
  const title = post ? post.seo_title || post.title : `Blog | ${site}`;
  const image = post?.main && new URL(post.main.url, `${origin}${base}blog/${post.slug}/`);
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        {post && <meta name="description" content={post.description} />}
        {post && <meta property="og:title" content={post.title} />}
        {post && <meta property="og:description" content={post.description} />}
        {image && <meta property="og:image" content={image.href} />}
        <link rel="stylesheet" href={`${base}blog/style.css`} />
      </head>
      <body>
        <nav>
          <a href={base}>{site}</a>
          {post && <> / <a href={`${base}blog/`}>Blog</a></>}
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}

function Day({ date }) {
  const text = new Date(date).toLocaleDateString('en-AU', { dateStyle: 'long', timeZone: 'UTC' });
  return <time dateTime={date}>{text}</time>;
}

function List({ posts }) {
  return (
    <>
      <h1>Blog</h1>
      {!posts.length && <p>No articles have been published yet.</p>}
      {posts.map(post => (
        <article key={post.slug}>
          <h2><a href={`./${post.slug}/`}>{post.title}</a></h2>
          <Day date={post.date} />
          <p>{post.description}</p>
        </article>
      ))}
    </>
  );
}

function Article({ post, html }) {
  const { author, main } = post;
  return (
    <article>
      <h1>{post.title}</h1>
      <p className="byline">
        {author.picture && <img src={author.picture} width="48" height="48" alt="" />}
        <span>
          By {author.link ? <a href={author.link}>{author.name}</a> : author.name}
          {author.role && `, ${author.role}`}<br />
          <Day date={post.date} />
          {post.updated && <> · Updated <Day date={post.updated} /></>}
        </span>
      </p>
      {main && (
        <figure>
          <img src={main.url} alt={main.alt} width={main.width} height={main.height} />
          {main.caption && <figcaption>{main.caption}</figcaption>}
        </figure>
      )}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {author.bio && <footer><p>{author.bio}</p></footer>}
    </article>
  );
}

// Emit directory indexes so GitHub Pages can serve each URL directly.
export function blog(base) {
  return {
    name: 'blog',
    apply: 'build',
    generateBundle() {
      const emit = (path, source) => this.emitFile({ type: 'asset', fileName: `blog/${path}`, source });
      const page = (path, view) => emit(`${path}index.html`, '<!doctype html>' + renderToStaticMarkup(view));
      emit('style.css', readFileSync('src/blog.css'));

      const posts = [];
      for (const slug of existsSync('articles') ? readdirSync('articles') : []) {
        const dir = `articles/${slug}`;
        if (!existsSync(`${dir}/post.json`)) continue;
        const post = { ...JSON.parse(readFileSync(`${dir}/post.json`, 'utf8')), slug };
        posts.push(post);
        const html = readFileSync(`${dir}/body.html`, 'utf8');
        page(`${slug}/`, <Page base={base} post={post}><Article post={post} html={html} /></Page>);
        for (const folder of ['pictures', 'files']) {
          if (!existsSync(`${dir}/${folder}`)) continue;
          for (const file of readdirSync(`${dir}/${folder}`)) {
            emit(`${slug}/${folder}/${file}`, readFileSync(`${dir}/${folder}/${file}`));
          }
        }
      }
      posts.sort((a, b) => b.date.localeCompare(a.date));
      page('', <Page base={base}><List posts={posts} /></Page>);
    },
  };
}
