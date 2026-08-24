import React from 'react';
import anjaneya from '../assets/anjaneya.png';
import './TopBar.css';

function LemonArt({ side }) {
  return (
    <div className={`lemon-art lemon-art-${side}`} aria-hidden="true">
      <span className="lemon lemon-main" />
      <span className="lemon lemon-small" />
      <span className="lemon-leaf" />
    </div>
  );
}

function AlcLogo() {
  return (
    <div className="alc-brand" aria-label="ALC Lemon Company">
      <div className="alc-brand-ring">
        <div className="alc-brand-text">ALC</div>
        <div className="alc-brand-sub">LEMON COMPANY</div>
      </div>
      <span className="alc-brand-dot" aria-hidden="true" />
    </div>
  );
}

export default function TopBar() {
  return (
    <header className="top-bar">
      <div className="top-bar-content">
        <LemonArt side="left" />

        <div className="anjaneya-frame" aria-hidden="true">
          <img src={anjaneya} alt="" className="anjaneya-image" />
        </div>

        <div className="business-copy">
          <div className="company-name">శ్రీ ఆంజనేయస్వామి లెమన్ కంపెనీ</div>
          <div className="company-line">నిమ్మకాయలు, పండ్లు కమీషన్ ఏజెంట్</div>
        </div>

        <AlcLogo />
        <LemonArt side="right" />
      </div>
    </header>
  );
}
