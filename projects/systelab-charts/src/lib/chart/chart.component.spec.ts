import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartComponent } from './chart.component';
import { ChartType } from './interfaces';

describe('ChartComponent title', () => {
    let fixture: ComponentFixture<ChartComponent>;
    let component: ChartComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({ declarations: [ChartComponent] });
        fixture = TestBed.createComponent(ChartComponent);
        component = fixture.componentInstance;
        component.config = {
            type: ChartType.bar,
            labels: { data: ['January'] },
            datasets: [{ label: 'Orders', data: [12] }],
            options: { responsive: false, animations: { duration: 0 } },
        };
    });

    afterEach(() => {
        component.chart?.destroy();
        fixture.destroy();
    });

    it('draws the chart title alongside the legend', () => {
        component.config.title = { display: true, text: 'Monthly totals' };
        const canvas: HTMLCanvasElement = fixture.nativeElement.querySelector('canvas');
        const drawText = spyOn(canvas.getContext('2d'), 'fillText').and.callThrough();

        fixture.detectChanges();

        const labels = drawText.calls.allArgs().map(args => args[0]);
        expect(labels).toContain('Monthly totals');
        expect(labels).toContain('Orders');
    });

    it('keeps the title hidden when display is false', () => {
        component.config.title = { display: false, text: 'Monthly totals' };
        fixture.detectChanges();

        expect(component.chart.options.plugins.title.text).toBe('Monthly totals');
        expect(component.chart.options.plugins.title.display).toBeFalse();
    });

    it('leaves the Chart.js title defaults in place when no title is supplied', () => {
        fixture.detectChanges();

        expect(component.chart.config.options.plugins.title).toBeUndefined();
    });
});
