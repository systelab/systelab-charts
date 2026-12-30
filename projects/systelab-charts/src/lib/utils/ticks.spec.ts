import { Ticks } from './ticks';

describe('Ticks.removeInitialAndFinalTick', () => {
  it('leaves the middle label visible and hides the two endpoints', () => {
    const labels = ['low', 'middle', 'high'];
    expect(labels.map(Ticks.removeInitialAndFinalTick)).toEqual(['', 'middle', '']);
  });
});
