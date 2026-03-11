import React from 'react';
import PropTypes from 'prop-types';
import HeroIcon from '../HeroIcon';
import './RecommendationsList.css';

const RecommendationsList = ({ recommendations }) => {
  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  return (
    <div className="recommendations-container">
      <h2 className="recommendations-title">Recommended Heroes</h2>
      <div className="recommendations-list">
        {recommendations.map((rec, index) => (
          <div key={rec.hero_id} className="recommendation-item">
            <div className="recommendation-rank">#{index + 1}</div>
            <div className="recommendation-hero">
              <HeroIcon
                hero={rec.hero_name}
                alt={rec.localized_name}
                size={80}
                className="recommendation-icon"
              />
              <div className="recommendation-info">
                <div className="recommendation-name">{rec.localized_name}</div>
                <div className="recommendation-score">
                  Total Score: <span className="score-value">{(rec.score * 100).toFixed(1)}%</span>
                </div>
                <div className="recommendation-details">
                  <div className="detail-item">
                    <span className="detail-label">Counter:</span>
                    <span className="detail-value">{(rec.details.counter * 100).toFixed(0)}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Synergy:</span>
                    <span className="detail-value">{(rec.details.synergy * 100).toFixed(0)}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Meta:</span>
                    <span className="detail-value">{(rec.details.meta * 100).toFixed(0)}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Lane Match:</span>
                    <span className="detail-value">{(rec.details.position_performance * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

RecommendationsList.propTypes = {
  recommendations: PropTypes.arrayOf(
    PropTypes.shape({
      hero_id: PropTypes.number.isRequired,
      hero_name: PropTypes.string.isRequired,
      localized_name: PropTypes.string.isRequired,
      score: PropTypes.number.isRequired,
      details: PropTypes.shape({
        counter: PropTypes.number.isRequired,
        synergy: PropTypes.number.isRequired,
        meta: PropTypes.number.isRequired,
        position_performance: PropTypes.number.isRequired
      }).isRequired
    })
  ).isRequired
};

export default RecommendationsList;
