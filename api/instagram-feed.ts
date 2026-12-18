type InstagramMedia = {
  id?: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
};

type InstagramResponse = {
  data?: InstagramMedia[];
  error?: { code?: number; message?: string };
};

type ApiRequest = { method?: string };
type ApiResponse = {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
};

const safeHttpsUrl = (value?: string) => {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const accountId = process.env.INSTAGRAM_ACCOUNT_ID;

  if (!accessToken || !accountId) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ posts: [], error: 'Instagram feed is not configured' });
  }

  const graphUrl = new URL(`https://graph.facebook.com/v27.0/${encodeURIComponent(accountId)}/media`);
  graphUrl.searchParams.set('fields', 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp');
  graphUrl.searchParams.set('limit', '12');
  graphUrl.searchParams.set('access_token', accessToken);

  try {
    const upstream = await fetch(graphUrl, { signal: AbortSignal.timeout(12000) });
    const result = (await upstream.json()) as InstagramResponse;

    if (!upstream.ok || result.error) {
      console.error('Instagram feed request failed', {
        status: upstream.status,
        code: result.error?.code,
      });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(502).json({ posts: [], error: 'Instagram feed is temporarily unavailable' });
    }

    const posts = (result.data ?? [])
      .map((item) => {
        const mediaType = item.media_type ?? 'IMAGE';
        const imageUrl = safeHttpsUrl(mediaType === 'VIDEO' ? item.thumbnail_url : item.media_url);
        const permalink = safeHttpsUrl(item.permalink);

        if (!item.id || !imageUrl || !permalink) return null;

        return {
          id: item.id,
          caption: item.caption ?? '',
          mediaType,
          imageUrl,
          permalink,
          timestamp: item.timestamp ?? null,
        };
      })
      .filter((post): post is NonNullable<typeof post> => post !== null)
      .slice(0, 4);

    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ posts });
  } catch (error) {
    console.error('Instagram feed request failed', error instanceof Error ? error.name : 'Unknown error');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ posts: [], error: 'Instagram feed is temporarily unavailable' });
  }
}
