/**
 * useQuestData - Custom React hook for fetching quest data from Firebase
 * 
 * Fetches player data and resolves quest details for active and completed quests.
 * Handles loading states and errors gracefully.
 */

import { useState, useEffect } from 'react';
import type { Player, Quest } from '../types/firestore.types';
import FirestoreHelpers from '../lib/firestore-helpers';
import { COLLECTIONS } from '../lib/firebase';

export interface QuestData {
  activeQuests: Quest[];
  completedQuests: Quest[];
  player: Player | null;
  loading: boolean;
  error: string | null;
}

/**
 * Hook to fetch quest data for a specific player
 * @param playerId - The player document ID to fetch quests for
 * @returns Quest data with loading and error states
 */
export function useQuestData(playerId: string): QuestData {
  const [activeQuests, setActiveQuests] = useState<Quest[]>([]);
  const [completedQuests, setCompletedQuests] = useState<Quest[]>([]);
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchQuestData() {
      try {
        setLoading(true);
        setError(null);

        console.log(`[useQuestData] Fetching quest data for player: ${playerId}`);

        // Fetch player document
        const playerDoc = await FirestoreHelpers.getDocument(COLLECTIONS.PLAYER, playerId);

        if (!isMounted) return;

        if (!playerDoc) {
          const errorMsg = `Player not found: ${playerId}`;
          console.error(`[useQuestData] ${errorMsg}`);
          setError(errorMsg);
          setLoading(false);
          return;
        }

        console.log(`[useQuestData] Player found:`, {
          username: playerDoc.Username,
          activeQuestIds: playerDoc.ActiveQuests,
          completedQuestIds: playerDoc.CompletedQuests,
        });

        setPlayer(playerDoc);

        // Fetch all active quest details
        console.log(`[useQuestData] Fetching ${playerDoc.ActiveQuests.length} active quests...`);
        const activeQuestPromises = playerDoc.ActiveQuests.map(async (questId) => {
          const quest = await FirestoreHelpers.getQuest(questId);
          if (!quest) {
            console.warn(`[useQuestData] Active quest not found: ${questId}`);
          }
          return quest;
        });
        const activeQuestResults = await Promise.all(activeQuestPromises);
        const activeQuestsFiltered = activeQuestResults.filter((q): q is Quest => q !== null);
        console.log(`[useQuestData] Loaded ${activeQuestsFiltered.length} active quests`);

        // Fetch all completed quest details
        console.log(`[useQuestData] Fetching ${playerDoc.CompletedQuests.length} completed quests...`);
        const completedQuestPromises = playerDoc.CompletedQuests.map(async (questId) => {
          const quest = await FirestoreHelpers.getQuest(questId);
          if (!quest) {
            console.warn(`[useQuestData] Completed quest not found: ${questId}`);
          }
          return quest;
        });
        const completedQuestResults = await Promise.all(completedQuestPromises);
        const completedQuestsFiltered = completedQuestResults.filter((q): q is Quest => q !== null);
        console.log(`[useQuestData] Loaded ${completedQuestsFiltered.length} completed quests`);

        if (!isMounted) return;

        setActiveQuests(activeQuestsFiltered);
        setCompletedQuests(completedQuestsFiltered);
        setLoading(false);

        console.log(`[useQuestData] Quest data loaded successfully`, {
          activeQuests: activeQuestsFiltered.length,
          completedQuests: completedQuestsFiltered.length,
        });

      } catch (err) {
        if (!isMounted) return;

        console.error('[useQuestData] Error fetching quest data:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch quest data';
        setError(errorMessage);
        setLoading(false);
      }
    }

    if (playerId) {
      console.log(`[useQuestData] Starting fetch for player ID: ${playerId}`);
      fetchQuestData();
    } else {
      console.warn('[useQuestData] No player ID provided');
      setLoading(false);
      setError('No player ID provided');
    }

    return () => {
      isMounted = false;
    };
  }, [playerId]);

  return {
    activeQuests,
    completedQuests,
    player,
    loading,
    error,
  };
}

/**
 * Hook to manage selected quest tracking
 * Persists selection to localStorage
 */
export function useSelectedQuest(activeQuests: Quest[]) {
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);

  // Initialize from localStorage or default to first active quest
  useEffect(() => {
    const stored = localStorage.getItem('selectedQuestId');
    if (stored && activeQuests.some(q => q.id === stored)) {
      setSelectedQuestId(stored);
    } else if (activeQuests.length > 0) {
      setSelectedQuestId(activeQuests[0].id);
    } else {
      setSelectedQuestId(null);
    }
  }, [activeQuests]);

  // Persist to localStorage when changed
  const selectQuest = (questId: string) => {
    setSelectedQuestId(questId);
    localStorage.setItem('selectedQuestId', questId);
  };

  const selectedQuest = activeQuests.find(q => q.id === selectedQuestId) || null;

  return {
    selectedQuest,
    selectedQuestId,
    selectQuest,
  };
}

