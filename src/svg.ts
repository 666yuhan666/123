import { Config, Options, OpSet, ResolvedOptions, Drawable, SVGNS } from './core';
import { RoughGenerator } from './generator';
import { Point } from './geometry';

export class RoughSVG {
  private gen: RoughGenerator;
  private svg: SVGSVGElement;

  constructor(svg: SVGSVGElement, config?: Config) {
    this.svg = svg;
    this.gen = new RoughGenerator(config);
  }

  draw(drawable: Drawable): SVGGElement {
    const sets = drawable.sets || [];
    const o = drawable.options || this.getDefaultOptions();
    const scale = o.scale || 1;
    const doc = this.svg.ownerDocument || window.document;
    const g = doc.createElementNS(SVGNS, 'g');
    
    g.setAttribute('data-rough-shape', drawable.shape);
    if (drawable.x !== undefined) g.setAttribute('data-rough-x', drawable.x.toString());
    if (drawable.y !== undefined) g.setAttribute('data-rough-y', drawable.y.toString());
    if (drawable.width !== undefined) g.setAttribute('data-rough-width', drawable.width.toString());
    if (drawable.height !== undefined) g.setAttribute('data-rough-height', drawable.height.toString());
    
    g.setAttribute('data-rough-stroke', o.stroke);
    g.setAttribute('data-rough-stroke-width', o.strokeWidth.toString());
    g.setAttribute('data-rough-roughness', o.roughness.toString());
    g.setAttribute('data-rough-bowing', o.bowing.toString());
    if (o.fill) g.setAttribute('data-rough-fill', o.fill);
    g.setAttribute('data-rough-fill-style', o.fillStyle);
    g.setAttribute('data-rough-fill-weight', o.fillWeight.toString());
    g.setAttribute('data-rough-hachure-angle', o.hachureAngle.toString());
    g.setAttribute('data-rough-hachure-gap', o.hachureGap.toString());
    g.setAttribute('data-rough-curve-fitting', o.curveFitting.toString());
    g.setAttribute('data-rough-curve-tightness', o.curveTightness.toString());
    g.setAttribute('data-rough-curve-step-count', o.curveStepCount.toString());
    g.setAttribute('data-rough-max-randomness-offset', o.maxRandomnessOffset.toString());
    g.setAttribute('data-rough-seed', o.seed.toString());
    g.setAttribute('data-rough-disable-multi-stroke', o.disableMultiStroke.toString());
    g.setAttribute('data-rough-disable-multi-stroke-fill', o.disableMultiStrokeFill.toString());
    g.setAttribute('data-rough-preserve-vertices', o.preserveVertices.toString());
    g.setAttribute('data-rough-fill-shape-roughness-gain', o.fillShapeRoughnessGain.toString());
    g.setAttribute('data-rough-scale', scale.toString());
    
    if (o.strokeLineDash && o.strokeLineDash.length > 0) {
      g.setAttribute('data-rough-stroke-line-dash', o.strokeLineDash.join(' '));
    }
    if (o.strokeLineDashOffset !== undefined) {
      g.setAttribute('data-rough-stroke-line-dash-offset', o.strokeLineDashOffset.toString());
    }
    if (o.fillLineDash && o.fillLineDash.length > 0) {
      g.setAttribute('data-rough-fill-line-dash', o.fillLineDash.join(' '));
    }
    if (o.fillLineDashOffset !== undefined) {
      g.setAttribute('data-rough-fill-line-dash-offset', o.fillLineDashOffset.toString());
    }
    if (o.simplification !== undefined) {
      g.setAttribute('data-rough-simplification', o.simplification.toString());
    }
    if (o.fixedDecimalPlaceDigits !== undefined) {
      g.setAttribute('data-rough-fixed-decimal-place-digits', o.fixedDecimalPlaceDigits.toString());
    }
    g.setAttribute('data-rough-dash-offset', o.dashOffset.toString());
    g.setAttribute('data-rough-dash-gap', o.dashGap.toString());
    g.setAttribute('data-rough-zigzag-offset', o.zigzagOffset.toString());
    
    const precision = drawable.options.fixedDecimalPlaceDigits;
    for (const drawing of sets) {
      let path = null;
      switch (drawing.type) {
        case 'path': {
          path = doc.createElementNS(SVGNS, 'path');
          path.setAttribute('d', this.opsToPath(drawing, precision));
          path.setAttribute('stroke', o.stroke);
          path.setAttribute('stroke-width', (o.strokeWidth / scale) + '');
          path.setAttribute('fill', 'none');
          if (o.strokeLineDash) {
            path.setAttribute('stroke-dasharray', o.strokeLineDash.map(d => d / scale).join(' ').trim());
          }
          if (o.strokeLineDashOffset) {
            path.setAttribute('stroke-dashoffset', `${o.strokeLineDashOffset / scale}`);
          }
          break;
        }
        case 'fillPath': {
          path = doc.createElementNS(SVGNS, 'path');
          path.setAttribute('d', this.opsToPath(drawing, precision));
          path.setAttribute('stroke', 'none');
          path.setAttribute('stroke-width', '0');
          path.setAttribute('fill', o.fill || '');
          if (drawable.shape === 'curve' || drawable.shape === 'polygon') {
            path.setAttribute('fill-rule', 'evenodd');
          }
          break;
        }
        case 'fillSketch': {
          path = this.fillSketch(doc, drawing, o, scale);
          break;
        }
      }
      if (path) {
        g.appendChild(path);
      }
    }
    return g;
  }

  private fillSketch(doc: Document, drawing: OpSet, o: ResolvedOptions, scale: number = 1): SVGPathElement {
    let fweight = o.fillWeight;
    if (fweight < 0) {
      fweight = o.strokeWidth / 2;
    }
    const path = doc.createElementNS(SVGNS, 'path');
    path.setAttribute('d', this.opsToPath(drawing, o.fixedDecimalPlaceDigits));
    path.setAttribute('stroke', o.fill || '');
    path.setAttribute('stroke-width', (fweight / scale) + '');
    path.setAttribute('fill', 'none');
    if (o.fillLineDash) {
      path.setAttribute('stroke-dasharray', o.fillLineDash.map(d => d / scale).join(' ').trim());
    }
    if (o.fillLineDashOffset) {
      path.setAttribute('stroke-dashoffset', `${o.fillLineDashOffset / scale}`);
    }
    return path;
  }

  get generator(): RoughGenerator {
    return this.gen;
  }

  getDefaultOptions(): ResolvedOptions {
    return this.gen.defaultOptions;
  }

  opsToPath(drawing: OpSet, fixedDecimalPlaceDigits?: number): string {
    return this.gen.opsToPath(drawing, fixedDecimalPlaceDigits);
  }

  line(x1: number, y1: number, x2: number, y2: number, options?: Options): SVGGElement {
    const d = this.gen.line(x1, y1, x2, y2, options);
    return this.draw(d);
  }

  rectangle(x: number, y: number, width: number, height: number, options?: Options): SVGGElement {
    const d = this.gen.rectangle(x, y, width, height, options);
    return this.draw(d);
  }

  ellipse(x: number, y: number, width: number, height: number, options?: Options): SVGGElement {
    const d = this.gen.ellipse(x, y, width, height, options);
    return this.draw(d);
  }

  circle(x: number, y: number, diameter: number, options?: Options): SVGGElement {
    const d = this.gen.circle(x, y, diameter, options);
    return this.draw(d);
  }

  linearPath(points: Point[], options?: Options): SVGGElement {
    const d = this.gen.linearPath(points, options);
    return this.draw(d);
  }

  polygon(points: Point[], options?: Options): SVGGElement {
    const d = this.gen.polygon(points, options);
    return this.draw(d);
  }

  arc(x: number, y: number, width: number, height: number, start: number, stop: number, closed: boolean = false, options?: Options): SVGGElement {
    const d = this.gen.arc(x, y, width, height, start, stop, closed, options);
    return this.draw(d);
  }

  curve(points: Point[] | Point[][], options?: Options): SVGGElement {
    const d = this.gen.curve(points, options);
    return this.draw(d);
  }

  path(d: string, options?: Options): SVGGElement {
    const drawing = this.gen.path(d, options);
    return this.draw(drawing);
  }
}
