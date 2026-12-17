"use client";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import content from "@/data/content.json";
export default function OpportunityRibbon() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="opportunity-ribbon" data-paused={paused}>
      <div className="ribbon-window" aria-hidden="true">
        <div className="ribbon-track">
          {[0, 1].map((k) => (
            <div key={k}>
              {content.opportunities.map((word) => (
                <span key={word}>
                  {word}
                  <i>✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button
        aria-label={
          paused ? "Reprendre le défilement" : "Suspendre le défilement"
        }
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </div>
  );
}
