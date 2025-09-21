'use client';

import type { Widget } from '@/types/widget';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface WidgetListProps {
  widgets: Widget[];
}

const getWidgetTypeIcon = (type: Widget['type']) => {
  switch (type) {
    case 'circle':
      return <div className="w-4 h-4 rounded-full bg-blue-200 border-2 border-blue-600"></div>;
    case 'rectangle':
      return <div className="w-4 h-4 bg-purple-200 border-2 border-purple-600"></div>;
    case 'diamond':
      return <div className="w-4 h-4 bg-orange-200 border-2 border-orange-600 rotate-45"></div>;
    case 'sticky_note':
      return <div className="w-4 h-4 bg-yellow-200 border-2 border-yellow-600"></div>;
    case 'text':
      return <div className="w-4 h-4 bg-green-200 border-2 border-green-600"></div>;
    case 'image':
      return <div className="w-4 h-4 bg-pink-200 border-2 border-pink-600"></div>;
    default:
      return <div className="w-4 h-4 bg-gray-200 border-2 border-gray-600"></div>;
  }
};

export default function WidgetList({ widgets }: WidgetListProps) {
  const groupedWidgets = (widgets || []).reduce((acc, widget) => {
    if (!acc[widget.role]) {
      acc[widget.role] = [];
    }
    acc[widget.role].push(widget);
    return acc;
  }, {} as Record<string, Widget[]>);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Widget List</CardTitle>
        <CardDescription>
          {widgets?.length || 0} widgets across {Object.keys(groupedWidgets).length} roles
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
        {Object.entries(groupedWidgets).map(([role, roleWidgets]) => (
          <div key={role} className="space-y-2">
            <h3 className="font-semibold text-sm text-gray-700 bg-gray-100 px-2 py-1 rounded">
              {role} ({roleWidgets.length})
            </h3>
            <div className="space-y-2">
              {roleWidgets.map((widget) => (
                <div
                  key={widget._id}
                  className="flex items-start gap-3 p-2 bg-white border rounded hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-shrink-0 mt-1">
                    {getWidgetTypeIcon(widget.type)}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm text-gray-900 truncate">
                        {widget.label}
                      </h4>
                      <span className="text-xs text-gray-500 capitalize">
                        {widget.type}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      ID: {widget._id}
                    </div>
                    <div className="text-xs text-gray-500">
                      Position: ({widget.x}, {widget.y}) • Size: {widget.width}×{widget.height}
                    </div>
                    {(widget.incoming && widget.incoming.length > 0) && (
                      <div className="text-xs text-blue-600 mt-1">
                        ← From: {widget.incoming.join(', ')}
                      </div>
                    )}
                    {(widget.outgoing && widget.outgoing.length > 0) && (
                      <div className="text-xs text-green-600 mt-1">
                        → To: {widget.outgoing.join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}