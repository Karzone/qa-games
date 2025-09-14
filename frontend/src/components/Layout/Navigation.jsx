import React from "react";
import { useAuth } from "../../contexts/AuthContext.jsx";

export default function Navigation({ section, setSection }) {
  const { user } = useAuth();

  const tabs = [
    { id: "games",        label: "🎮 Games" },
    { id: "tournament",   label: "🏆 Tournament" },
    { id: "season",       label: "📊 Season Stats" },
    { id: "achievements", label: "🌟 Achievements" },
  ];
  if (user) tabs.push({ id: "qa", label: "🧪 QA Tools" }); // only when logged in

  return (
    <div className="nav-tabs">
      {tabs.map(t => (
        <div
          key={t.id}
          className={`nav-tab ${section === t.id ? "active" : ""}`}
          onClick={() => setSection(t.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && setSection(t.id)}
        >
          {t.label}
        </div>
      ))}
    </div>
  );
}
