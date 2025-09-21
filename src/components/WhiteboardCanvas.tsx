'use client';

import { useEffect, useRef, useState } from 'react';
import type { Widget } from '@/types/widget';
import { calculateLayout } from '@/lib/utils';

interface WhiteboardCanvasProps {
  widgets: Widget[];
}

export default function WhiteboardCanvas({ widgets }: WhiteboardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });

  useEffect(() => {
    const handleResize = () => {
      const container = canvasRef.current?.parentElement;
      if (container) {
        setDimensions({
          width: Math.max(1200, container.clientWidth),
          height: Math.max(800, container.clientHeight)
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!widgets || !widgets.length) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Calculate layout with swimlanes
    const roles = Array.from(new Set(widgets.map(w => w.role)));
    const layoutWidgets = calculateLayout(widgets, roles);

    // Draw swimlanes
    drawSwimlanes(ctx, roles, dimensions);

    // Draw widgets
    layoutWidgets.forEach(widget => {
      drawWidget(ctx, widget);
    });

    // Draw connections
    drawConnections(ctx, layoutWidgets);

  }, [widgets, dimensions]);

  const drawSwimlanes = (ctx: CanvasRenderingContext2D, roles: string[], dimensions: { width: number; height: number }) => {
    if (roles.length <= 1) return; // Skip swimlanes for single role
    const swimlaneWidth = dimensions.width / roles.length;
    
    roles.forEach((role, index) => {
      const x = index * swimlaneWidth;
      
      // Draw swimlane background
      ctx.fillStyle = index % 2 === 0 ? '#f8f9fa' : '#ffffff';
      ctx.fillRect(x, 0, swimlaneWidth, dimensions.height);
      
      // Draw swimlane border
      ctx.strokeStyle = '#e9ecef';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, dimensions.height);
      ctx.stroke();
      
      // Draw role label
      ctx.fillStyle = '#495057';
      ctx.font = 'bold 16px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(role, x + swimlaneWidth / 2, 25);
    });
  };

  const drawWidget = (ctx: CanvasRenderingContext2D, widget: Widget) => {
    const { x, y, width, height, type, label } = widget;

    ctx.save();

    switch (type) {
      case 'circle':
        drawCircle(ctx, x, y, width, height, label);
        break;
      case 'rectangle':
        drawRectangle(ctx, x, y, width, height, label);
        break;
      case 'diamond':
        drawDiamond(ctx, x, y, width, height, label);
        break;
      case 'sticky_note':
        drawStickyNote(ctx, x, y, width, height, label);
        break;
      case 'text':
        drawText(ctx, x, y, width, height, label);
        break;
      case 'image':
        drawImagePlaceholder(ctx, x, y, width, height, label);
        break;
      default:
        drawRectangle(ctx, x, y, width, height, label);
    }

    ctx.restore();
  };

  const drawCircle = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, label: string) => {
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    const radius = Math.min(width, height) / 2;

    ctx.fillStyle = '#e3f2fd';
    ctx.strokeStyle = '#1976d2';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    drawTextInShape(ctx, label, centerX, centerY, width * 0.8);
  };

  const drawRectangle = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, label: string) => {
    ctx.fillStyle = '#f3e5f5';
    ctx.strokeStyle = '#7b1fa2';
    ctx.lineWidth = 2;

    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);

    drawTextInShape(ctx, label, x + width / 2, y + height / 2, width * 0.9);
  };

  const drawDiamond = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, label: string) => {
    const centerX = x + width / 2;
    const centerY = y + height / 2;

    ctx.fillStyle = '#fff3e0';
    ctx.strokeStyle = '#f57c00';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(centerX, y);
    ctx.lineTo(x + width, centerY);
    ctx.lineTo(centerX, y + height);
    ctx.lineTo(x, centerY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawTextInShape(ctx, label, centerX, centerY, width * 0.7);
  };

  const drawStickyNote = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, label: string) => {
    ctx.fillStyle = '#fff8e1';
    ctx.strokeStyle = '#fbc02d';
    ctx.lineWidth = 2;

    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);

    // Draw folded corner
    const cornerSize = 10;
    ctx.fillStyle = '#f9a825';
    ctx.beginPath();
    ctx.moveTo(x + width - cornerSize, y);
    ctx.lineTo(x + width, y);
    ctx.lineTo(x + width, y + cornerSize);
    ctx.closePath();
    ctx.fill();

    drawTextInShape(ctx, label, x + width / 2, y + height / 2, width * 0.9);
  };

  const drawText = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, label: string) => {
    ctx.fillStyle = '#212529';
    ctx.font = '14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + width / 2, y + height / 2);
  };

  const drawImagePlaceholder = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, label: string) => {
    ctx.fillStyle = '#e8f5e8';
    ctx.strokeStyle = '#4caf50';
    ctx.lineWidth = 2;

    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);

    // Draw image icon
    ctx.strokeStyle = '#4caf50';
    ctx.lineWidth = 2;
    const iconSize = Math.min(width, height) * 0.4;
    const iconX = x + width / 2 - iconSize / 2;
    const iconY = y + height / 2 - iconSize / 2;
    
    ctx.strokeRect(iconX, iconY, iconSize, iconSize);
    ctx.beginPath();
    ctx.arc(iconX + iconSize * 0.3, iconY + iconSize * 0.3, iconSize * 0.1, 0, 2 * Math.PI);
    ctx.stroke();

    drawTextInShape(ctx, label, x + width / 2, y + height - 15, width * 0.9);
  };

  const drawTextInShape = (ctx: CanvasRenderingContext2D, text: string, centerX: number, centerY: number, maxWidth: number) => {
    ctx.fillStyle = '#212529';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    words.forEach(word => {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const metrics = ctx.measureText(testLine);
      
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    });
    
    if (currentLine) {
      lines.push(currentLine);
    }

    const lineHeight = 14;
    const startY = centerY - (lines.length - 1) * lineHeight / 2;

    lines.forEach((line, index) => {
      ctx.fillText(line, centerX, startY + index * lineHeight);
    });
  };

  const drawConnections = (ctx: CanvasRenderingContext2D, widgets: Widget[]) => {
    const widgetMap = new Map(widgets.map(w => [w._id, w]));

    widgets.forEach(widget => {
      if (widget.outgoing) {
        widget.outgoing.forEach(targetId => {
          const target = widgetMap.get(targetId);
          if (target) {
            drawConnection(ctx, widget, target);
          }
        });
      }
    });
  };

  const drawConnection = (ctx: CanvasRenderingContext2D, from: Widget, to: Widget) => {
    // Calculate connection points more intelligently
    const fromCenterX = from.x + from.width / 2;
    const fromCenterY = from.y + from.height / 2;
    const toCenterX = to.x + to.width / 2;
    const toCenterY = to.y + to.height / 2;

    let startX: number, startY: number, endX: number, endY: number;

    // Determine the best connection points based on relative positions
    if (Math.abs(toCenterX - fromCenterX) > Math.abs(toCenterY - fromCenterY)) {
      // Widgets are more horizontally aligned - connect left/right sides
      if (toCenterX > fromCenterX) {
        // Connect right to left
        startX = from.x + from.width;
        startY = fromCenterY;
        endX = to.x;
        endY = toCenterY;
      } else {
        // Connect left to right
        startX = from.x;
        startY = fromCenterY;
        endX = to.x + to.width;
        endY = toCenterY;
      }
    } else {
      // Widgets are more vertically aligned - connect top/bottom
      if (toCenterY > fromCenterY) {
        // Connect bottom to top
        startX = fromCenterX;
        startY = from.y + from.height;
        endX = toCenterX;
        endY = to.y;
      } else {
        // Connect top to bottom
        startX = fromCenterX;
        startY = from.y;
        endX = toCenterX;
        endY = to.y + to.height;
      }
    }

    ctx.strokeStyle = '#6c757d';
    ctx.lineWidth = 2;

    // Draw connection with smoother curves for better flow
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    
    // Use quadratic curve for smoother connections
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    
    // Add control point for curved line
    if (Math.abs(endX - startX) > 50) {
      // Horizontal curve
      const controlX = midX;
      const controlY = startY + (endY - startY) * 0.3;
      ctx.quadraticCurveTo(controlX, controlY, endX, endY);
    } else {
      // Vertical or close connection - use straight line
      ctx.lineTo(endX, endY);
    }
    
    ctx.stroke();

    // Draw arrowhead
    const angle = Math.atan2(endY - startY, endX - startX);
    const arrowLength = 10;
    const arrowAngle = Math.PI / 6;

    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - arrowLength * Math.cos(angle - arrowAngle),
      endY - arrowLength * Math.sin(angle - arrowAngle)
    );
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - arrowLength * Math.cos(angle + arrowAngle),
      endY - arrowLength * Math.sin(angle + arrowAngle)
    );
    ctx.stroke();
  };

  return (
    <div className="w-full h-full min-h-[800px] bg-white border rounded-lg overflow-auto">
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="block"
      />
    </div>
  );
}