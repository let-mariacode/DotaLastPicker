import React from 'react';
import PropTypes from 'prop-types';
import './YouTubeVideoCard.css';

function formatViewCount(n) {
  if (n == null || n < 0) return null;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toLocaleString();
}

function YouTubeVideoCard({ video }) {
  const { title, link, thumbnail_url, view_count } = video;
  const viewsText = view_count != null ? formatViewCount(view_count) : null;

  return (
    <article className="youtube-video-card">
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="youtube-video-card__link"
      >
        <div className="youtube-video-card__thumb">
          {thumbnail_url ? (
            <img src={thumbnail_url} alt="" className="youtube-video-card__img" />
          ) : (
            <div className="youtube-video-card__placeholder" />
          )}
          <span className="youtube-video-card__play" aria-hidden>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </div>
        <div className="youtube-video-card__body">
          <h3 className="youtube-video-card__title">{title}</h3>
          <div className="youtube-video-card__footer">
            {viewsText != null && (
              <span className="youtube-video-card__views">{viewsText} views</span>
            )}
            <span className="youtube-video-card__watch">
              Watch on YouTube
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
              </svg>
            </span>
          </div>
        </div>
      </a>
    </article>
  );
}

YouTubeVideoCard.propTypes = {
  video: PropTypes.shape({
    video_id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    link: PropTypes.string.isRequired,
    thumbnail_url: PropTypes.string,
    published_at: PropTypes.string,
    view_count: PropTypes.number
  }).isRequired
};

export default YouTubeVideoCard;
