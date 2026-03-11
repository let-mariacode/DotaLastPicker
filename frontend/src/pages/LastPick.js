import React, { useState, useCallback } from 'react';
import { HERO_TYPES } from '../constants/heroTypes';
import { useHeroes } from '../hooks/useHeroes';
import PositionSelector from '../components/PositionSelector';
import HeroTypeToggle from '../components/HeroTypeToggle';
import HeroInput from '../components/HeroInput';
import HeroesList from '../components/HeroesList';
import RecommendationButton from '../components/RecommendationButton';
import RecommendationsList from '../components/RecommendationsList';
import { getHeroRecommendations } from '../services/recommendationApi';
import './LastPick.css';

const LastPick = () => {
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [heroType, setHeroType] = useState(HERO_TYPES.ENEMY);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { enemyHeroes, allyHeroes, addHero, removeHero } = useHeroes();

  const handleAddHero = useCallback(
    (hero) => {
      addHero(hero, heroType);
    },
    [addHero, heroType]
  );

  const handleRemoveHero = useCallback((hero, type) => {
    removeHero(hero, type);
  }, [removeHero]);

  const handleGetRecommendation = useCallback(async () => {
    if (!selectedPosition) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecommendations([]);

    try { 
      const enemyHeroIds = enemyHeroes.map(hero => hero.id);
      const allyHeroIds = allyHeroes.map(hero => hero.id);

      const response = await getHeroRecommendations({
        enemyHeroIds,
        allyHeroIds,
        position: selectedPosition,
        limit: 5
      });
      setRecommendations(response.recommendations || []);
    } catch (err) {
      setError(err.message || 'Failed to get recommendations');
      console.error('Error getting recommendations:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedPosition, enemyHeroes, allyHeroes]);

  const isRecommendationDisabled = !selectedPosition || (enemyHeroes.length === 0 && allyHeroes.length === 0);

  return (
    <div className="last-pick">
      <div className="last-pick-header">
        <h1 className="last-pick-title">Last Pick Helper</h1>
        <p className="last-pick-subtitle">
          Select your position, enter the heroes already picked, and get the best hero recommendation
        </p>
      </div>

      <PositionSelector
        selectedPosition={selectedPosition}
        onPositionSelect={setSelectedPosition}
      />

      <div className="hero-input-section">
        <HeroTypeToggle
          selectedType={heroType}
          onTypeChange={setHeroType}
        />
        <HeroInput
          onAddHero={handleAddHero}
          selectedHeroes={heroType === HERO_TYPES.ENEMY ? enemyHeroes : allyHeroes}
        />
      </div>

      <div className="heroes-display-section">
        <HeroesList
          heroes={enemyHeroes}
          type={HERO_TYPES.ENEMY}
          onRemoveHero={(hero) => handleRemoveHero(hero, HERO_TYPES.ENEMY)}
        />
        <HeroesList
          heroes={allyHeroes}
          type={HERO_TYPES.ALLY}
          onRemoveHero={(hero) => handleRemoveHero(hero, HERO_TYPES.ALLY)}
        />
      </div>

      <RecommendationButton
        onClick={handleGetRecommendation}
        disabled={isRecommendationDisabled}
        isLoading={isLoading}
      />

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {recommendations.length > 0 && (
        <RecommendationsList recommendations={recommendations} />
      )}
    </div>
  );
};

export default LastPick;
