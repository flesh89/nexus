'use server';

import { NextRequest, NextResponse } from 'next/server';

const YOUTUBE_API_KEY = 'AIzaSyDsknEzBEgHjHXei8yc1Hb7eGWHEZE96dI';

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }
    
    if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
        return NextResponse.json({ error: 'YouTube API is not configured.' }, { status: 500 });
    }

    const apiUrl = new URL('https://www.googleapis.com/youtube/v3/search');
    apiUrl.searchParams.append('part', 'snippet');
    apiUrl.searchParams.append('q', query);
    apiUrl.searchParams.append('type', 'video');
    apiUrl.searchParams.append('videoCategoryId', '10'); // Music category
    apiUrl.searchParams.append('maxResults', '10');
    apiUrl.searchParams.append('key', YOUTUBE_API_KEY);

    const response = await fetch(apiUrl.toString());

    if (!response.ok) {
      const errorData = await response.json();
      console.error('YouTube API Error:', errorData);
      throw new Error(errorData.error.message || 'Failed to fetch from YouTube API');
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error in youtube-search API:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
