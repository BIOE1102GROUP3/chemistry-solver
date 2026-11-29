import { useMemo } from 'react';
import { getBalancedReaction, type BalancedReaction } from '../chem/balance';
import { speciesList, type SpeciesRef } from '../chem/stoich';

export interface ReactionState {
  reaction: BalancedReaction | null;
  species: SpeciesRef[];
  error: unknown;
}

/** Parse + balance an equation as the user types, for populating dropdowns. */
export function useReaction(equation: string): ReactionState {
  return useMemo(() => {
    if (!equation.trim()) return { reaction: null, species: [], error: null };
    try {
      const reaction = getBalancedReaction(equation);
      return { reaction, species: speciesList(reaction), error: null };
    } catch (e) {
      return { reaction: null, species: [], error: e };
    }
  }, [equation]);
}
