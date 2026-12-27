import { Injectable } from '@angular/core';
import {Axis, AxisWithFitHook, ChartConfiguration, FinalTickScale, SCALE_TYPE, TickItem} from '../interfaces';
import { LinearScale, LogarithmicScale, TimeScale } from 'chart.js';

const INITIAL_TICK_REPLACE_THRESHOLD = 0.08;

@Injectable({
    providedIn: 'root',
})
export class AxesService {

    public mapConfiguration(configuration: ChartConfiguration): (LinearScale | LogarithmicScale | TimeScale | undefined) {
        const { labels, axes } = configuration;
        // refresh() maps the same configuration again. Keep generated tick
        // callbacks and fit hooks on the chart instance only.
        const scales: Axis = {};
        for (const [id, axis] of Object.entries(axes?.dataAxes ?? {})) {
            scales[id] = { ...axis };
            if (axis?.ticks) {
                scales[id].ticks = { ...axis.ticks };
            }
        }

        if (scales && !('x' in scales)) {
            scales.x = {};
        }
        if (scales && !('ticks' in scales.x)) {
            scales.x.ticks = {};
        }
        if (scales && labels?.skipItems) {
            let count = 0;
            scales.x.ticks.callback = (value, index): string => {
                const skipItems = labels.skipItems ?? 0;
                const labelValue = configuration.labels.data[index] ? configuration.labels.data[index] : value;
                count = index % skipItems;
                return skipItems ? (count === 0) ? labelValue : null : labelValue;
            };
        }

        this.applyTickConfigurations(scales);

        return scales as unknown as (LinearScale | LogarithmicScale | TimeScale | undefined);
    }

    private applyTickConfigurations(scales: Axis): void {
        Object.keys(scales).forEach((axisId) => {
            const axis = scales[axisId] as AxisWithFitHook;
            const decimals = axis?.ticks?.decimals;
            const numeric = !axis?.type || axis.type === SCALE_TYPE.LINEAR || axis.type === SCALE_TYPE.LOGARITHMIC;
            const fixedDecimals = numeric && Number.isInteger(decimals) &&
                decimals >= 0 && decimals <= 100 && !axis.ticks.callback;
            if (fixedDecimals) {
                axis.ticks.callback = (value) => typeof value === 'number' ? value.toFixed(decimals) : String(value);
            }

            const initialTick: boolean = axis?.ticks?.initialTick === true;
            const finalTick: boolean = axis?.ticks?.finalTick === true;

            if (!initialTick && !finalTick) {
                return;
            }
            const labeledTicksLimit = axis?.ticks?.maxTicksLimit;
            const previousAfterFit = axis.afterFit;
            const previousBeforeBuildTicks = axis.beforeBuildTicks;

            axis.beforeBuildTicks = (scale: FinalTickScale) => {
                previousBeforeBuildTicks?.(scale);
                if (labeledTicksLimit != null && scale.options?.ticks) {
                    scale.options.ticks.maxTicksLimit = labeledTicksLimit;
                }
            };

            axis.afterFit = (scale: FinalTickScale) => {
                previousAfterFit?.(scale);
                if (initialTick) {
                    this.pinFirstTickToScaleMin(scale, fixedDecimals ? decimals : undefined);
                }

                if (finalTick) {
                    this.pinLastTickToScaleMax(scale);
                }

                if (
                    labeledTicksLimit != null &&
                    scale.options?.ticks &&
                    scale.ticks?.length
                ) {
                    scale.options.ticks.maxTicksLimit = scale.ticks.length;
                }
                scale._gridLineItems = undefined;
            };
        });
    }

    private pinFirstTickToScaleMin(scale: FinalTickScale, decimals?: number): void {
        const ticks = scale?.ticks;
        if (!ticks?.length) {
            return;
        }
        const reversed = scale.options?.reverse === true;
        const edgeIndex = reversed ? ticks.length - 1 : 0;
        const range = scale.max - scale.min;
        const gapToMin = Math.abs(ticks[edgeIndex].value - scale.min);
        const shouldReplace =
            ticks[edgeIndex].value === scale.min ||
            (range > 0 && gapToMin / range < INITIAL_TICK_REPLACE_THRESHOLD);

        let initialTickValue: number = scale.min;
        if (scale.type === SCALE_TYPE.TIME &&
            scale._unit &&
            typeof scale._adapter?.startOf === 'function') {
            initialTickValue = scale._adapter.startOf(scale.min, scale._unit);
        }

        const label = decimals == null
            ? this.formatInitialTickLabel(scale, initialTickValue)
            : initialTickValue.toFixed(decimals);
        if (shouldReplace) {
            ticks[edgeIndex].value = scale.min;
            ticks[edgeIndex].label = label;
            return;
        }

        const labeledTick: TickItem = {
            value: scale.min,
            label,
        };

        if (reversed) {
            ticks.push(labeledTick);
        } else {
            ticks.unshift(labeledTick);
        }
    }

    private formatInitialTickLabel(scale: FinalTickScale,value: number): string {
        const time = scale.options?.time;
        if (time) {
            const unit = scale._unit;
            if (unit && time.displayFormats?.[unit] && typeof scale._adapter?.format === 'function'
            ) {
                return scale._adapter.format(value, time.displayFormats[unit]);
            }
        }

        if (typeof scale.format === 'function') {
            return scale.format(value);
        }
        return String(value);
    }

    private pinLastTickToScaleMax(scale: FinalTickScale): void {
        const ticks = scale?.ticks;
        if (!ticks?.length) return;

        const reversed = scale.options?.reverse === true;
        const edgeIndex = reversed ? 0 : ticks.length - 1;

        if (ticks[edgeIndex].value === scale.max) return;

        const unlabeledTick: TickItem = {
            value: scale.max,
            label: '',
        };

        if (reversed) {
            ticks.unshift(unlabeledTick);
        } else {
            ticks.push(unlabeledTick);
        }
    }
}
