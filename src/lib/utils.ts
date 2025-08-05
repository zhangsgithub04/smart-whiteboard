import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function calculateLayout(widgets: any[], roles: string[]) {
  const VERTICAL_SPACING = 150;
  const HORIZONTAL_SPACING = 300;
  const SWIMLANE_WIDTH = 400;
  const MARGIN = 80;
  const TOP_MARGIN = 80;
  
  // If only one role, use a simple tree layout
  if (roles.length <= 1) {
    return calculateTreeLayout(widgets);
  }
  
  // Multi-role swimlane layout
  const widgetMap = new Map(widgets.map(w => [w._id, w]));
  
  // Calculate flow levels using topological sorting
  const inDegree = new Map<string, number>();
  
  widgets.forEach(widget => {
    inDegree.set(widget._id, 0);
  });
  
  widgets.forEach(widget => {
    (widget.outgoing || []).forEach((targetId: string) => {
      if (inDegree.has(targetId)) {
        inDegree.set(targetId, (inDegree.get(targetId) || 0) + 1);
      }
    });
  });
  
  // Topological sort
  const levels: string[][] = [];
  const queue: string[] = [];
  
  widgets.forEach(widget => {
    if (inDegree.get(widget._id) === 0) {
      queue.push(widget._id);
    }
  });
  
  while (queue.length > 0) {
    const currentLevel: string[] = [...queue];
    levels.push(currentLevel);
    queue.length = 0;
    
    currentLevel.forEach(widgetId => {
      const widget = widgetMap.get(widgetId);
      if (widget && widget.outgoing) {
        widget.outgoing.forEach((targetId: string) => {
          const newInDegree = (inDegree.get(targetId) || 0) - 1;
          inDegree.set(targetId, newInDegree);
          if (newInDegree === 0) {
            queue.push(targetId);
          }
        });
      }
    });
  }
  
  // Handle remaining widgets
  const processedWidgets = new Set(levels.flat());
  const remainingWidgets = widgets.filter(w => !processedWidgets.has(w._id));
  if (remainingWidgets.length > 0) {
    levels.push(remainingWidgets.map(w => w._id));
  }
  
  // Calculate positions
  const rolePositions: { [key: string]: number } = {};
  roles.forEach((role, index) => {
    rolePositions[role] = index * SWIMLANE_WIDTH + MARGIN;
  });
  
  const widgetPositions = new Map<string, { x: number; y: number }>();
  
  levels.forEach((level, levelIndex) => {
    const levelY = TOP_MARGIN + levelIndex * VERTICAL_SPACING;
    
    // Distribute widgets across swimlanes with better spacing
    level.forEach((widgetId, widgetIndex) => {
      const widget = widgetMap.get(widgetId);
      if (widget) {
        const roleIndex = roles.indexOf(widget.role);
        const roleX = roleIndex >= 0 ? rolePositions[widget.role] : MARGIN;
        
        // Center widget in its swimlane
        const centerX = roleX + SWIMLANE_WIDTH / 2;
        
        widgetPositions.set(widgetId, {
          x: centerX - widget.width / 2,
          y: levelY
        });
      }
    });
  });
  
  return widgets.map(widget => {
    const position = widgetPositions.get(widget._id) || { x: MARGIN, y: TOP_MARGIN };
    return {
      ...widget,
      x: position.x,
      y: position.y
    };
  });
}

function calculateTreeLayout(widgets: any[]) {
  const VERTICAL_SPACING = 150;
  const HORIZONTAL_SPACING = 200;
  const MARGIN = 100;
  const TOP_MARGIN = 80;
  
  const widgetMap = new Map(widgets.map(w => [w._id, w]));
  const positioned = new Set<string>();
  const positions = new Map<string, { x: number; y: number }>();
  
  // Find root nodes (nodes with no incoming connections)
  const rootNodes = widgets.filter(widget => {
    return !widgets.some(w => (w.outgoing || []).includes(widget._id));
  });
  
  if (rootNodes.length === 0 && widgets.length > 0) {
    // Fallback: use first widget as root
    rootNodes.push(widgets[0]);
  }
  
  // Position widgets recursively
  const positionSubtree = (widgetId: string, x: number, y: number, depth: number): number => {
    if (positioned.has(widgetId)) return x;
    
    const widget = widgetMap.get(widgetId);
    if (!widget) return x;
    
    positioned.add(widgetId);
    
    // Position current widget
    positions.set(widgetId, { x: x - widget.width / 2, y });
    
    const children: string[] = widget.outgoing || [];
    if (children.length === 0) {
      return x + HORIZONTAL_SPACING;
    }
    
    // Calculate positions for children
    let currentX = x;
    const childY = y + VERTICAL_SPACING;
    
    if (children.length === 1) {
      // Single child - position directly below
      currentX = positionSubtree(children[0], x, childY, depth + 1);
    } else {
      // Multiple children - spread horizontally
      const totalWidth = (children.length - 1) * HORIZONTAL_SPACING;
      let startX = x - totalWidth / 2;
      
      for (let index = 0; index < children.length; index++) {
        const childId = children[index];
        const childX = startX + index * HORIZONTAL_SPACING;
        currentX = Math.max(currentX, positionSubtree(childId, childX, childY, depth + 1));
      }
    }
    
    return currentX;
  };
  
  // Position each root and its subtree
  let globalX = MARGIN + 200; // Start position
  rootNodes.forEach(root => {
    globalX = positionSubtree(root._id, globalX, TOP_MARGIN, 0);
    globalX += HORIZONTAL_SPACING;
  });
  
  // Handle any unpositioned widgets
  const unpositioned = widgets.filter(w => !positioned.has(w._id));
  unpositioned.forEach((widget, index) => {
    positions.set(widget._id, {
      x: MARGIN + index * HORIZONTAL_SPACING,
      y: TOP_MARGIN + 400
    });
  });
  
  return widgets.map(widget => {
    const position = positions.get(widget._id) || { x: MARGIN, y: TOP_MARGIN };
    return {
      ...widget,
      x: position.x,
      y: position.y
    };
  });
}