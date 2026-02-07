import { useEffect, useRef } from "react";
import Phaser from "phaser";
import createGame from "./game.ts";
import DialogueUI from "./components/DialogueUI.tsx";
import QuestTracker from "./components/QuestTracker.tsx";
import { useQuestData, useSelectedQuest } from "./hooks/useQuestData.ts";

/**
 * TODO: Replace with actual authenticated player ID
 * For now, using a test player ID from Firebase
 * This should be replaced with Firebase Auth or user context
 */
const TEST_PLAYER_ID = "gPQ3bWdY6uhmtjZE1dnx"; // Example player from seed data

function GamePage() {
  const gameRef = useRef<Phaser.Game | null>(null);

  // Fetch quest data for the current player
  console.log(`[Game] Using player ID: ${TEST_PLAYER_ID}`);
  const { activeQuests, completedQuests, loading, error } = useQuestData(TEST_PLAYER_ID);

  // Manage selected quest for tracking
  const { selectedQuest, selectQuest } = useSelectedQuest(activeQuests);

  useEffect(() => {
    // Initialize Phaser game on mount
    if (!gameRef.current) {
      gameRef.current = createGame("game-container");
    }

    // Cleanup: destroy game on unmount to prevent memory leaks
    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  // Log quest data for debugging
  useEffect(() => {
    console.log(`[Game] Quest data state:`, {
      loading,
      error,
      activeQuestsCount: activeQuests.length,
      completedQuestsCount: completedQuests.length,
      selectedQuest: selectedQuest?.Title || 'None',
    });
  }, [loading, error, activeQuests, completedQuests, selectedQuest]);

  // Log errors to console for debugging
  useEffect(() => {
    if (error) {
      console.error("[Game] Quest data error:", error);
    }
  }, [error]);

  return (
    <div className="game-wrapper">
      <div id="game-container" />
      <DialogueUI />
      <QuestTracker
        selectedQuest={selectedQuest}
        activeQuests={activeQuests}
        completedQuests={completedQuests}
        onSelectQuest={selectQuest}
        loading={loading}
      />
    </div>
  );
}

export default GamePage;
