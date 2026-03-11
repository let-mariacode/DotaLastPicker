import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useHeroSearch } from '../hooks/useHeroSearch';
import { getHeroDisplayName } from '../services/opendotaApi';
import { getChannelVideos } from '../services/youtubeApi';
import BestExamplesFilters from '../components/BestExamplesFilters';
import YouTubeVideoCard from '../components/YouTubeVideoCard';
import './BestExamples.css';

const SEARCH_DEBOUNCE_MS = 800;

function BestExamples() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [youtubeVideos, setYoutubeVideos] = useState([]);
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [youtubeError, setYoutubeError] = useState(null);
  const debounceRef = useRef(null);
  const cancelledRef = useRef(false);

  const { searchResults, isLoading, error, isInitialized } = useHeroSearch(search);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    cancelledRef.current = false;
    debounceRef.current = setTimeout(() => {
      setYoutubeLoading(true);
      setYoutubeError(null);
      const query = search.trim() || undefined;
      const role = roleFilter !== 'All' ? roleFilter.toLowerCase() : undefined;
      getChannelVideos({ q: query, role, maxResults: 6 })
        .then((data) => {
          if (!cancelledRef.current) {
            setYoutubeVideos(data.videos || []);
          }
        })
        .catch((err) => {
          if (!cancelledRef.current) {
            setYoutubeError(err.message || 'Failed to load videos');
            setYoutubeVideos([]);
          }
        })
        .finally(() => {
          if (!cancelledRef.current) setYoutubeLoading(false);
        });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      cancelledRef.current = true;
    };
  }, [search, roleFilter]);

  const handleSearchChange = useCallback((value) => {
    setSearch(value);
  }, []);

  const handleSelectHero = useCallback((hero) => {
    setSearch(getHeroDisplayName(hero));
  }, []);

  return (
    <div className="best-examples">
      <header className="best-examples-header">
        <h1 className="best-examples-title">Best Examples</h1>
        <p className="best-examples-subtitle">
          Watch how the best players play different heroes and learn from their gameplay
        </p>
      </header>

      <BestExamplesFilters
        search={search}
        onSearchChange={handleSearchChange}
        onSelectHero={handleSelectHero}
        searchResults={searchResults}
        isLoading={isLoading}
        error={error}
        isInitialized={isInitialized}
        roleFilter={roleFilter}
        onRoleFilterChange={setRoleFilter}
      />

      <section className="best-examples-channel" aria-labelledby="youtube-channel-heading">
        <h2 id="youtube-channel-heading" className="best-examples-channel-title">
          Showing {youtubeVideos.length} examples
        </h2>
        {youtubeError && (
          <p className="best-examples-channel-error" role="alert">
            {youtubeError}
          </p>
        )}
        {youtubeLoading && (
          <p className="best-examples-channel-subtitle">Loading videos…</p>
        )}
        {!youtubeLoading && !youtubeError && youtubeVideos.length > 0 && (
          <div className="best-examples-channel-grid">
            {youtubeVideos.map((video) => (
              <YouTubeVideoCard key={video.video_id} video={video} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default BestExamples;
