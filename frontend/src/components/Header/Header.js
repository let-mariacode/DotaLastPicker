import React from 'react';
import { ReactComponent as DotaIcon } from '../../icons/Dota.svg';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-logo">
          <DotaIcon className="logo-icon" />
          <span className="header-title">Dota Last Picker</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
