import { SEASON_LABEL } from '@/data/colleges';

/**
 * One sentence for the tier basis everywhere it's shown (directory, map note, prerender). The season itself still
 * comes from SEASON_LABEL, the single place it is stated.
 */
export const TIER_BASIS = "tiers based on recent seasons' results";
export const SEASON_LINE = `${SEASON_LABEL.split(' ·')[0]} · ${TIER_BASIS}`;
