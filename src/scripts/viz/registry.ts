import type { VizCleanup, VizConfig, VizRenderer } from './shared';
import { renderFiniteField, renderGroupExplorer } from './algebra';
import {
  renderContinuedFraction,
  renderCRT,
  renderEuclid,
  renderModularClock,
  renderQuadraticResidues,
  renderSieve,
} from './number-theory';
import { renderFunctionPlot } from './calculus';
import {
  renderConvexityAsymptotes,
  renderDiscontinuities,
  renderImproperIntegral,
  renderLagrangeMultipliers,
  renderMVT,
  renderSeriesConvergence,
  renderUniformConvergence,
  renderVectorFieldLine,
} from './calculus-extra';
import { renderLinearTransform } from './linalg';
import {
  renderComplexRoots,
  renderGaussElim,
  renderGramSchmidt,
  renderSvdPolar,
} from './linalg-extra';
import { renderPhasePortrait, renderSlopeField } from './ode';
import {
  renderEllipticCurve,
  renderGraphAlgo,
  renderMlViz,
  renderProbDist,
} from './crypto-prob-ml';

const REGISTRY: Record<string, VizRenderer> = {
  'group-explorer': renderGroupExplorer,
  'finite-field': renderFiniteField,
  euclid: renderEuclid,
  crt: renderCRT,
  'modular-clock': renderModularClock,
  'quadratic-residues': renderQuadraticResidues,
  'continued-fraction': renderContinuedFraction,
  sieve: renderSieve,
  'function-plot': renderFunctionPlot,
  discontinuities: renderDiscontinuities,
  mvt: renderMVT,
  'convexity-asymptotes': renderConvexityAsymptotes,
  'improper-integral': renderImproperIntegral,
  'series-convergence': renderSeriesConvergence,
  'uniform-convergence': renderUniformConvergence,
  'lagrange-multipliers': renderLagrangeMultipliers,
  'vector-field-line': renderVectorFieldLine,
  'linear-transform': renderLinearTransform,
  'gauss-elim': renderGaussElim,
  'complex-roots': renderComplexRoots,
  'gram-schmidt': renderGramSchmidt,
  'svd-polar': renderSvdPolar,
  'slope-field': renderSlopeField,
  'phase-portrait': renderPhasePortrait,
  'elliptic-curve': renderEllipticCurve,
  'prob-dist': renderProbDist,
  'ml-viz': renderMlViz,
  'graph-algo': renderGraphAlgo,
};

export function renderVizWidget(host: HTMLElement, config: VizConfig): VizCleanup | void {
  const renderer = REGISTRY[config.type];
  if (!renderer) {
    host.innerHTML = `<div class="wiki-viz-error">Неизвестный тип визуализации: "${String(config.type)}"</div>`;
    return;
  }
  return renderer(host, config);
}
