import { ChartType } from '../interfaces';
import { DatasetService } from './dataset.service';

describe('DatasetService background colors', () => {
    const service = new DatasetService();
    const context = document.createElement('canvas').getContext('2d')!;

    for (const type of [ChartType.pie, ChartType.doughnut, ChartType.polarArea]) {
        it(`maps RGB colors and fills the remaining ${type} slices from the palette`, () => {
            const colors = [[119, 136, 153]];
            const [dataset] = service.mapDatasets({
                type,
                datasets: [{ data: Array(13).fill(1), backgroundColor: colors }]
            }, context);

            expect(dataset.backgroundColor.length).toBe(13);
            expect(dataset.backgroundColor[0]).toBe('rgba(119,136,153,1)');
            expect(dataset.backgroundColor[1]).toBe('rgba(54,162,235,1)');
            expect(dataset.backgroundColor[12]).toBe('rgba(255,99,132,1)');
            expect(colors).toEqual([[119, 136, 153]]);
        });
    }

    it('keeps an explicit alpha, including zero', () => {
        const [dataset] = service.mapDatasets({
            type: ChartType.pie,
            datasets: [{ data: [1, 2], backgroundColor: [[10, 20, 30, 0], [40, 50, 60, 0.5]] }]
        }, context);

        expect(dataset.backgroundColor).toEqual(['rgba(10,20,30,0)', 'rgba(40,50,60,0.5)']);
    });

    it('keeps a single CSS color for all slices', () => {
        const [dataset] = service.mapDatasets({
            type: ChartType.pie,
            datasets: [{ data: [1, 2], backgroundColor: '#778899' }]
        }, context);

        expect(dataset.backgroundColor).toBe('#778899');
    });

    it('preserves an explicit background on a non-radial chart', () => {
        const [dataset] = service.mapDatasets({
            type: ChartType.bar,
            datasets: [{ data: [1], backgroundColor: '#778899', isGradient: true }]
        }, context);

        expect(dataset.backgroundColor).toBe('#778899');
    });
});
