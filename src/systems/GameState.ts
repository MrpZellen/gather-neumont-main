/**
 * GameState - Global game state management with stubbed condition/action system
 *
 * Provides interfaces for quest, item, and flag systems. For MVP, quest and item
 * checks are stubbed (always return true), while the flag system is fully functional.
 * Future quest and inventory systems can hook into these interfaces without refactoring
 * the dialogue system.
 *
 * @example
 * ```typescript
 * const gameState = new GameState();
 *
 * // Flag system (works immediately)
 * gameState.setFlag('met_professor', true);
 * if (gameState.checkFlag('met_professor')) {
 *   // Show different dialogue
 * }
 *
 * // Quest system (stubbed for MVP)
 * if (gameState.checkQuest('intro_quest', 'completed')) {
 *   // This always returns true in MVP
 * }
 * ```
 */
export class GameState {
  /** Persistent game flags for dialogue branching */
  private flags: Map<string, boolean>;

  /** Track which NPCs have been visited */
  private visitedNPCs: Set<string>;

  constructor() {
    this.flags = new Map();
    this.visitedNPCs = new Set();
  }

  // ============================================================================
  // Flag System (Fully Functional)
  // ============================================================================

  /**
   * Check if a flag is set to true
   * @param flag - Flag name to check
   * @returns True if flag is set, false otherwise
   */
  public checkFlag(flag: string): boolean {
    return this.flags.get(flag) ?? false;
  }

  /**
   * Set a flag value
   * @param flag - Flag name to set
   * @param value - Value to set (default: true)
   */
  public setFlag(flag: string, value: boolean = true): void {
    this.flags.set(flag, value);
    // TODO: Persist to localStorage or database when implemented
  }

  /**
   * Clear a flag (remove it entirely)
   * @param flag - Flag name to clear
   */
  public clearFlag(flag: string): void {
    this.flags.delete(flag);
  }

  /**
   * Get all flags (for debugging or save/load)
   * @returns Map of all flags
   */
  public getAllFlags(): Map<string, boolean> {
    return new Map(this.flags);
  }

  // ============================================================================
  // Quest System (Stubbed for MVP)
  // ============================================================================

  /**
   * Check quest status (STUBBED - always returns true for MVP)
   * @param questId - Quest identifier
   * @param status - Expected status ('active', 'completed', etc.)
   * @returns Always true in MVP
   */
  public checkQuest(questId: string, status: string): boolean {
    console.warn(`[MVP Stub] Quest check: ${questId} === ${status} → returning true`);
    return true; // All quest checks pass in MVP
  }

  /**
   * Start a quest (STUBBED - logs only for MVP)
   * @param questId - Quest identifier
   * @param data - Quest initialization data
   */
  public startQuest(questId: string, data?: any): void {
    console.warn(`[MVP Stub] Start quest: ${questId}`, data);
    // TODO: Integrate with quest system when implemented
  }

  /**
   * Complete a quest (STUBBED - logs only for MVP)
   * @param questId - Quest identifier
   * @param data - Quest completion data
   */
  public completeQuest(questId: string, data?: any): void {
    console.warn(`[MVP Stub] Complete quest: ${questId}`, data);
    // TODO: Integrate with quest system when implemented
  }

  // ============================================================================
  // Item/Inventory System (Stubbed for MVP)
  // ============================================================================

  /**
   * Check if player has an item (STUBBED - always returns true for MVP)
   * @param itemId - Item identifier
   * @param quantity - Required quantity (default: 1)
   * @returns Always true in MVP
   */
  public checkItem(itemId: string, quantity: number = 1): boolean {
    console.warn(`[MVP Stub] Item check: ${itemId} x${quantity} → returning true`);
    return true; // All item checks pass in MVP
  }

  /**
   * Grant an item to the player (STUBBED - logs only for MVP)
   * @param itemId - Item identifier
   * @param quantity - Quantity to grant (default: 1)
   */
  public grantItem(itemId: string, quantity: number = 1): void {
    console.warn(`[MVP Stub] Grant item: ${itemId} x${quantity}`);
    // TODO: Integrate with inventory system when implemented
  }

  /**
   * Remove an item from the player (STUBBED - logs only for MVP)
   * @param itemId - Item identifier
   * @param quantity - Quantity to remove (default: 1)
   */
  public removeItem(itemId: string, quantity: number = 1): void {
    console.warn(`[MVP Stub] Remove item: ${itemId} x${quantity}`);
    // TODO: Integrate with inventory system when implemented
  }

  // ============================================================================
  // NPC Visit Tracking (Fully Functional)
  // ============================================================================

  /**
   * Check if player has talked to an NPC before
   * @param npcId - NPC identifier
   * @returns True if visited, false otherwise
   */
  public hasVisitedNPC(npcId: string): boolean {
    return this.visitedNPCs.has(npcId);
  }

  /**
   * Mark an NPC as visited
   * @param npcId - NPC identifier
   */
  public markNPCVisited(npcId: string): void {
    this.visitedNPCs.add(npcId);
  }

  /**
   * Get all visited NPC IDs (for save/load)
   * @returns Set of visited NPC IDs
   */
  public getVisitedNPCs(): Set<string> {
    return new Set(this.visitedNPCs);
  }

  // ============================================================================
  // Save/Load (For Future Persistence)
  // ============================================================================

  /**
   * Serialize game state to JSON (for save system)
   * @returns Serialized state object
   */
  public serialize(): any {
    return {
      flags: Array.from(this.flags.entries()),
      visitedNPCs: Array.from(this.visitedNPCs),
    };
  }

  /**
   * Load game state from JSON (for save system)
   * @param data - Serialized state object
   */
  public deserialize(data: any): void {
    if (data.flags) {
      this.flags = new Map(data.flags);
    }
    if (data.visitedNPCs) {
      this.visitedNPCs = new Set(data.visitedNPCs);
    }
  }
}
