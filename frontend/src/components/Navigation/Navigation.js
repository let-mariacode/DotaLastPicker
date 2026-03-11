import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import { classNames } from '../../utils/classNames';
import './Navigation.css';
import { ReactComponent as LastIcon } from '../../icons/Last.svg';
import { ReactComponent as PuzzleIcon } from '../../icons/Puzzle.svg';
import { ReactComponent as BestIcon } from '../../icons/Best.svg';
import { ROUTES } from '../../constants/routes';

const NAV_ITEMS = [
  { id: ROUTES.LAST_PICK, label: 'Last Pick', Icon: LastIcon },
  { id: ROUTES.MACRO_PUZZLE, label: 'Macro Puzzle', Icon: PuzzleIcon },
  { id: ROUTES.BEST_EXAMPLES, label: 'Best Examples', Icon: BestIcon }
];

const Navigation = ({ activeTab, setActiveTab }) => {
  const handleKeyDown = useCallback(
    (e, tabId) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActiveTab(tabId);
      }
    },
    [setActiveTab]
  );

  return (
    <nav className="navigation">
      <div className="nav-content">
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <div
            key={id}
            className={classNames('nav-item', { active: activeTab === id })}
            onClick={() => setActiveTab(id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => handleKeyDown(e, id)}
            aria-label={`Navigate to ${label}`}
          >
            <Icon className="nav-icon" />
            <span className="nav-label">{label}</span>
            {activeTab === id && <div className="nav-indicator" />}
          </div>
        ))}
      </div>
    </nav>
  );
};

Navigation.propTypes = {
  activeTab: PropTypes.string.isRequired,
  setActiveTab: PropTypes.func.isRequired
};

export default Navigation;
