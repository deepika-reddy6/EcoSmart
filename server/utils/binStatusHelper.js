/**
 * Reusable helper to determine Bin Status based on current fill level percentage
 * 
 * Rules:
 * 0 - 30%   = empty
 * 31 - 70%  = partial
 * 71 - 90%  = full
 * 91 - 100% = overflowing
 * 
 * @param {number} fillLevel - Percentage (0-100)
 * @returns {string} Status string ('empty' | 'partial' | 'full' | 'overflowing')
 */
export const calculateBinStatus = (fillLevel) => {
  const level = Number(fillLevel);

  if (isNaN(level) || level <= 30) {
    return 'empty';
  } else if (level <= 70) {
    return 'partial';
  } else if (level <= 90) {
    return 'full';
  } else {
    return 'overflowing';
  }
};
