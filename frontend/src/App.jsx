import React, { useState } from "react";
import { useAuth } from "./contexts/AuthContext.jsx";

import Header from "./components/Layout/Header.jsx";
import Navigation from "./components/Layout/Navigation.jsx";
import UserMenu from "./components/Layout/UserMenu.jsx";

import GameSelector from "./components/Dashboard/GameSelector.jsx";
import BugSmasher from "./components/Games/BugSmasher.jsx";
import Memory from "./components/Games/Memory.jsx";
import Sudoku from "./components/Games/Sudoku.jsx";
import TicTacToe from "./components/Games/TicTacToe.jsx";
import TypeRacer from "./components/Games/TypeRacer.jsx";
import MathSprint from "./components/Games/MathSprint.jsx";
import WordScramble from "./components/Games/WordScramble.jsx";
import Snake from "./components/Games/Snake.jsx";

import QAToolsHub from "./components/QATools/QAToolsHub.jsx";
import LoginGate from "./components/Auth/LoginGate.jsx";

import AuthModal from "./components/Auth/AuthModal.jsx";
import AuthLanding from "./components/Auth/AuthLanding.jsx";
import BackgroundAura from "./components/Layout/BackgroundAura.jsx";
import ChatWidget from "./components/Games/ChatWidget.jsx";
import ToastHost from "./components/UI/ToastHost.jsx";

function GamesSection({ selected, setSelected, openAuth }) {
  return (
    <div id="games" className="content-section active">
      <GameSelector selected={selected} onSelect={setSelected} openAuth={openAuth} />
      <div style={{ marginTop: 20 }}>
        {selected === "bugSmasher" && <BugSmasher />}
        {selected === "memory" && <Memory />}
        {selected === "sudoku" && <Sudoku />}
        {selected === "tictactoe" && <TicTacToe />}
        {selected === "typeRacer" && <TypeRacer />}
        {selected === "mathSprint" && <MathSprint />}
        {selected === "wordScram" && <WordScramble />}
  {selected === "snake" && <Snake />}
      </div>
    </div>
  );
}

export default function App() {
  const { user, justLoggedOut, clearJustLoggedOut } = useAuth(); // safe now because provider wraps App in index.jsx
  const [section, setSection] = useState("games");
  const [selectedGame, setSelectedGame] = useState(null);
  const [flashSeason, setFlashSeason] = useState(false);
  const FLASH_DURATION = 4000; // ms

  function handleSetSection(next){
    setSection(next);
    if (next === 'games') {
      setFlashSeason(true);
      setTimeout(() => setFlashSeason(false), FLASH_DURATION);
    }
  }

  const [authOpen, setAuthOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState("login");
  const openAuth = (tab = "login") => { setAuthDefaultTab(tab); setAuthOpen(true); };

  // If not logged in, show dedicated landing overlay (hides rest of app options)
  if (!user) {
    return (
      <>
        <AuthLanding openAuth={openAuth} justLoggedOutMessage={justLoggedOut? 'You have been logged out.' : null} />
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} defaultTab={authDefaultTab} />
        <ToastHost />
      </>
    );
  }

  return (
    <>
      <BackgroundAura />
      <div style={{position:'relative', zIndex:1}}>
        <Header flashBanner={flashSeason} />
        <Navigation section={section} setSection={handleSetSection} />
        <UserMenu openAuth={openAuth} />

      {section === "games" && (
        <GamesSection selected={selectedGame} setSelected={setSelectedGame} openAuth={openAuth} />
      )}

      {section === "tournament" && (
        <div id="tournament" className="content-section active">
          <h2 style={{ textAlign: "center", color: "#ffd700" }}>🏆 Weekly Tournament 🏆</h2>
        </div>
      )}

      {section === "season" && (
        <div id="season" className="content-section active">
          <h2 style={{ textAlign: "center" }}>📊 Season Statistics 📊</h2>
        </div>
      )}

      {section === "achievements" && (
        <div id="achievements" className="content-section active">
          <h2 style={{ textAlign: "center" }}>🌟 Achievements 🌟</h2>
        </div>
      )}

      {section === "qa" && (user ? <QAToolsHub /> : null)}

        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} defaultTab={authDefaultTab} />
        <ChatWidget />
        <ToastHost />
      </div>
    </>
  );
}
