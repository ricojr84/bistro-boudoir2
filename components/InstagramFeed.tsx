import React, { useEffect, useState } from 'react';
import { Images, Instagram, Play } from 'lucide-react';
import { Translations } from '../types';

type FeedPost = {
  id: string;
  caption: string;
  mediaType: string;
  imageUrl: string;
  permalink: string;
};

type FeedResponse = { posts?: FeedPost[] };

interface InstagramFeedProps {
  t: Translations;
}

const instagramProfileUrl = 'https://www.instagram.com/ricopehangko/';

export const InstagramFeed: React.FC<InstagramFeedProps> = ({ t }) => {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/instagram-feed', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Instagram feed unavailable');
        return (await response.json()) as FeedResponse;
      })
      .then((data) => setPosts(Array.isArray(data.posts) ? data.posts.slice(0, 4) : []))
      .catch(() => {
        if (!controller.signal.aborted) setPosts([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <section id="instagram" className="bg-[#fffdf8] py-16 text-[#24231f] md:py-20">
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-8 px-5 sm:px-8 md:gap-12 lg:grid-cols-[.78fr_1.22fr] lg:px-12">
        <div className="text-center lg:text-left">
          <p className="text-[10px] font-bold uppercase tracking-[.23em] text-[#9d7c3f]">
            {t.instagram.eyebrow}
          </p>
          <h2 className="mx-auto mt-3 max-w-[360px] font-serif text-[clamp(2rem,4vw,3rem)] font-normal leading-tight tracking-[-.025em] lg:mx-0">
            {t.instagram.title}
          </h2>
          <p className="mx-auto mt-4 max-w-[400px] text-sm leading-7 text-[#827e73] lg:mx-0">
            {t.instagram.description}
          </p>
          <a
            href={instagramProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2.5 border border-[#e9e3d7] px-4 py-2.5 text-[10px] font-medium uppercase tracking-[.08em] transition-colors hover:border-[#9d7c3f] hover:text-[#9d7c3f]"
          >
            <Instagram size={16} strokeWidth={1.6} aria-hidden="true" />
            {t.instagram.follow}
          </a>
          {!isLoading && (
            <p className="mt-5 text-xs text-[#827e73]">
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#83916a] align-middle" aria-hidden="true" />
              {posts.length ? t.instagram.liveNote : t.instagram.unavailable}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3" aria-label={t.instagram.eyebrow}>
          {isLoading && Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="aspect-square animate-pulse bg-[#eee8db]" aria-hidden="true" />
          ))}

          {!isLoading && posts.map((post) => (
            <a
              key={post.id}
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden bg-[#eee8db] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b49452]"
              aria-label={post.caption ? `${t.instagram.postAlt}: ${post.caption.slice(0, 120)}` : t.instagram.postAlt}
            >
              <img
                src={post.imageUrl}
                alt={post.caption || t.instagram.postAlt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.055]"
              />
              {post.mediaType === 'VIDEO' && (
                <span className="absolute right-2 top-2 inline-flex items-center gap-1 bg-black/65 px-2 py-1 text-[9px] tracking-wide text-white">
                  <Play size={11} fill="currentColor" aria-hidden="true" /> REEL
                </span>
              )}
              {post.mediaType === 'CAROUSEL_ALBUM' && (
                <span className="absolute right-2 top-2 bg-black/65 p-1.5 text-white">
                  <Images size={13} aria-hidden="true" />
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 flex min-h-12 items-end justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent px-2.5 pb-2 pt-5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="line-clamp-2">{post.caption || t.instagram.postAlt}</span>
                <Instagram size={13} className="mb-0.5 shrink-0" aria-hidden="true" />
              </span>
            </a>
          ))}

          {!isLoading && posts.length === 0 && (
            <div className="col-span-2 flex aspect-[2/1] items-center justify-center border border-dashed border-[#d6c9aa] px-6 text-center text-sm text-[#827e73]">
              {t.instagram.unavailable}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
