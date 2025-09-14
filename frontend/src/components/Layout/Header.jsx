import React from "react";

export default function Header({ flashBanner }) {
  return (
    <div className="main-header">
      <h1 className="app-title">
        <span className="title-icon" aria-hidden>🎮</span>
        <span className="title-text">QA Break Room Ultimate</span>
        <span className="title-icon" aria-hidden>🎮</span>
      </h1>
      {/* Season banner moved to transient flash container controlled by parent */}
      {flashBanner && (
        <div className="season-flash" role="status" aria-live="polite">
          <strong>🏆 Season 1 - Week 1 🏆</strong>
          <div style={{fontSize:"0.8em", opacity:.85}}>Compete, Play, Win Tournaments!</div>
        </div>
      )}
    </div>
  );
}
