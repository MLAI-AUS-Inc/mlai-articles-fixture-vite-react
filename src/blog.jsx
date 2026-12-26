import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const origin = "https://mlai-aus-inc.github.io";
const dates = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

function Day({ date }) {
  return <time dateTime={date}>{dates.format(new Date(date))}</time>;
}

function Page({ base, post, children }) {
  const title = post ? post.seo_title || post.title : "Blog | MLAI framework sandbox";
  const url = `${origin}${base}blog/${post ? post.slug + "/" : ""}`;
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        {post && <>
          <meta name="description" content={post.description} />
          <meta property="og:title" content={post.title} />
          <meta property="og:description" content={post.description} />
          <meta property="og:type" content="article" />
          <meta property="og:url" content={url} />
          {post.main && <meta property="og:image" content={new URL(post.main.url, url).href} />}
        </>}
        <link rel="stylesheet" href={`${base}blog/style.css`} />
      </head>
      <body>
        <nav>
          <a href={base}>Home</a>
          {post && <> / <a href={`${base}blog/`}>Blog</a></>}
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}

function Blog({ base, posts }) {
  return (
    <Page base={base}>
      <h1>Blog</h1>
      {!posts.length && <p>No articles have been published yet.</p>}
      {posts.map(post => (
        <article key={post.slug} className="summary">
          <h2><a href={`${base}blog/${post.slug}/`}>{post.title}</a></h2>
          <Day date={post.date} /> · {post.author.name}
          <p>{post.description}</p>
        </article>
      ))}
    </Page>
  );
}

function Article({ base, post }) {
  const { author, main } = post;
  return (
    <Page base={base} post={post}>
      <article>
        <header>
          <h1>{post.title}</h1>
          <p className="byline">
            {author.picture && <img src={author.picture} alt="" width="48" height="48" />}
            <span>
              By {author.link ? <a href={author.link}>{author.name}</a> : author.name}
              {author.role && `, ${author.role}`}<br />
              <Day date={post.date} />
              {post.updated && <> · Updated <Day date={post.updated} /></>}
            </span>
          </p>
          {post.topics.length > 0 && <p>{post.topics.join(" · ")}</p>}
          {main && <figure>
            <img src={main.url} alt={main.alt} width={main.width} height={main.height} />
            {main.caption && <figcaption>{main.caption}</figcaption>}
          </figure>}
        </header>
        <div dangerouslySetInnerHTML={{ __html: post.html }} />
        {author.bio && <footer><p>{author.bio}</p></footer>}
      </article>
    </Page>
  );
}

export function renderBlog(base, posts, emit) {
  const html = page => "<!doctype html>" + renderToStaticMarkup(page);
  posts.sort((a, b) => b.date.localeCompare(a.date));
  emit("blog/index.html", html(<Blog base={base} posts={posts} />));
  for (const post of posts) {
    emit(`blog/${post.slug}/index.html`, html(<Article base={base} post={post} />));
  }
}
