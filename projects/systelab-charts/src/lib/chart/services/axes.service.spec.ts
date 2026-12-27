import { Axis, AxisWithFitHook, ChartType, FinalTickScale } from '../interfaces';
import { AxesService } from './axes.service';

describe('AxesService decimal places', () => {
    function map(dataAxes: Axis): Axis {
        return new AxesService().mapConfiguration({
            type: ChartType.line,
            datasets: [],
            axes: { dataAxes },
        }) as unknown as Axis;
    }

    it('formats numeric ticks independently, including zero decimal places', () => {
        const axes = map({
            x: { type: 'linear', ticks: { decimals: 0 } },
            y: { ticks: { decimals: 2 } },
        });
        expect(axes.x.ticks.callback(2.75, 0)).toBe('3');
        expect(axes.y.ticks.callback(0, 0)).toBe('0.00');
        expect(axes.y.ticks.callback(-2.756, 1)).toBe('-2.76');
    });

    it('preserves custom callbacks, non-numeric scales and default formatting', () => {
        const callback = () => 'custom';
        const axes = map({
            x: { type: 'category', ticks: { decimals: 1 } },
            y: { ticks: { decimals: 2, callback } },
            y2: { type: 'time', ticks: { decimals: 2 } },
            y3: { ticks: {} },
            y4: { ticks: { decimals: -1 } },
        });
        expect(axes.y.ticks.callback).toBe(callback);
        for (const id of ['x', 'y2', 'y3', 'y4']) {
            expect(axes[id].ticks.callback).toBeUndefined();
        }
    });

    it('refreshes ordinary and pinned labels without changing the input', () => {
        const y: AxisWithFitHook = { ticks: { initialTick: true, decimals: 2 } };
        const dataAxes = { y };
        for (const decimals of [2, 2, 0]) {
            y.ticks.decimals = decimals;
            const mapped = map(dataAxes).y as AxisWithFitHook;
            const scale: FinalTickScale = { type: 'linear', ticks: [{ value: 1 }], min: 1, max: 5 };
            mapped.afterFit(scale);
            expect(scale.ticks[0].label).toBe(decimals === 2 ? '1.00' : '1');
            expect(mapped.ticks.callback(2, 1)).toBe(decimals === 2 ? '2.00' : '2');
        }
        expect(y.ticks.callback).toBeUndefined();
        expect(y.afterFit).toBeUndefined();
    });
});
