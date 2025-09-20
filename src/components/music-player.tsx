'use client';

import * as React from 'react';
import { Music, X, ChevronDown, ChevronUp, Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useAppContext } from '@/context/app-context';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';

type YouTubeVideo = {
  id: { videoId: string };
  snippet: {
    title: string;
    thumbnails: {
      default: { url: string };
    };
  };
};

function MusicPlayerWidget() {
  const { state, dispatch } = useAppContext();
  const { isMusicPlayerVisible } = state;
  const [isMinimized, setIsMinimized] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [searchResults, setSearchResults] = React.useState<YouTubeVideo[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/youtube-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setSearchResults(data.items);
    } catch (error) {
      console.error('YouTube search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayVideo = (videoId: string) => {
    dispatch({ type: 'SET_ACTIVE_VIDEO', payload: videoId });
  };

  const handleClosePlayer = () => {
    dispatch({ type: 'TOGGLE_MUSIC_PLAYER', payload: false });
    dispatch({ type: 'SET_ACTIVE_VIDEO', payload: null });
    setSearchResults([]);
    setSearchQuery('');
  };

  const isPlaying = !!state.activeVideoId;

  if (!isMusicPlayerVisible) {
    return null;
  }

  return (
    <Card
      className={cn(
        "fixed bottom-6 right-24 w-96 z-50 transition-all duration-300 transform-gpu",
        isMusicPlayerVisible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
        isMinimized && isPlaying ? "h-36" : "h-auto"
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between p-3">
        <CardTitle className="text-base font-medium leading-none flex items-center">
          <Music className="h-4 w-4 mr-2" />
          Colonna Sonora Studio
        </CardTitle>
        <div>
          {isPlaying && (
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsMinimized(!isMinimized)}>
              {isMinimized ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleClosePlayer}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      {!isPlaying && (
        <CardContent className="p-3 pt-0 grid gap-4">
          <Separator />
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Cerca un brano o una playlist su YouTube..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button type="submit" size="icon" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </form>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {searchResults.map((video) => (
              <div
                key={video.id.videoId}
                className="flex items-center gap-2 p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={() => handlePlayVideo(video.id.videoId)}
              >
                <img src={video.snippet.thumbnails.default.url} alt="" className="w-12 h-9 rounded" />
                <p className="text-sm line-clamp-2">{video.snippet.title}</p>
              </div>
            ))}
          </div>
        </CardContent>
      )}

      {state.activeVideoId && (
        <div className={cn("p-3 pt-0", isMinimized ? 'absolute bottom-3 left-3 right-3' : 'relative')}>
          <Separator className={isMinimized ? 'hidden' : 'mb-3'} />
          <div className="aspect-video">
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${state.activeVideoId}?autoplay=1&enablejsapi=1`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="YouTube video player"
            ></iframe>
          </div>
        </div>
      )}
    </Card>
  );
}


function MusicPlayerToggle() {
  const { dispatch, state } = useAppContext();

  const handleToggle = () => {
    dispatch({ type: 'TOGGLE_MUSIC_PLAYER' });
  }
  
  return (
      <Button onClick={handleToggle} variant="outline" size="sm" className="w-auto px-3">
        <Music className="h-4 w-4" />
      </Button>
  )
}

export { MusicPlayerWidget, MusicPlayerToggle };