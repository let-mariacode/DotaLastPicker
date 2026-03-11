import React from 'react';
import PropTypes from 'prop-types';
import { HERO_TYPES } from '../../constants/heroTypes';
import { classNames } from '../../utils/classNames';
import HeroIcon from '../HeroIcon';
import './HeroesList.css';

const HeroesList = ({ heroes, type, onRemoveHero }) => {
  const isEnemy = type === HERO_TYPES.ENEMY;

  return (
    <div className={classNames('heroes-box', { 'enemy-box': isEnemy, 'ally-box': !isEnemy })}>
      <h3 className={classNames('heroes-box-title', { 'enemy-title': isEnemy, 'ally-title': !isEnemy })}>
        {isEnemy ? 'Enemy Heroes' : 'Ally Heroes'}
      </h3>
      <p className={classNames('heroes-count', { 'enemy-count': isEnemy, 'ally-count': !isEnemy })}>
        ({heroes.length})
      </p>
      {heroes.length === 0 ? (
        <p className={classNames('no-heroes', { 'enemy-text': isEnemy, 'ally-text': !isEnemy })}>
          No {isEnemy ? 'enemy' : 'ally'} heroes selected
        </p>
      ) : (
        <div className="heroes-list">
          {heroes.map((hero) => {
            const heroName = hero.localized_name || hero.name || 'Unknown';
            const heroId = hero.id || hero;
            
            return (
              <div
                key={heroId}
                className={classNames('hero-tag', { 'enemy-tag': isEnemy, 'ally-tag': !isEnemy })}
              >
                <div className="hero-tag-content">
                  <div className="hero-tag-icon-wrapper">
                    <HeroIcon hero={hero} alt={`${heroName} icon`} size={48} />
                  </div>
                  <span className="hero-tag-name">{heroName}</span>
                </div>
                <button
                  type="button"
                  className="remove-hero-btn"
                  onClick={() => onRemoveHero(hero)}
                  aria-label={`Remove ${heroName}`}
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

HeroesList.propTypes = {
  heroes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string,
      localized_name: PropTypes.string
    })
  ).isRequired,
  type: PropTypes.oneOf([HERO_TYPES.ENEMY, HERO_TYPES.ALLY]).isRequired,
  onRemoveHero: PropTypes.func.isRequired
};

export default HeroesList;
