'use client';

import { useState } from 'react';
import DiagramInput from '@/components/DiagramInput';
import WhiteboardCanvas from '@/components/WhiteboardCanvas';
import WidgetList from '@/components/WidgetList';
import type { Widget } from '@/types/widget';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';

export default function Home() {
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [showCanvas, setShowCanvas] = useState(false);

  const handleGenerate = (generatedWidgets: Widget[]) => {
    setWidgets(generatedWidgets);
    setShowCanvas(true);
  };

  const handleReset = () => {
    setWidgets([]);
    setShowCanvas(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            AI Smart Whiteboard Generator
          </h1>
          <p className="text-lg text-gray-600">
            Transform your ideas into interactive whiteboard diagrams using AI
          </p>
        </div>

        {!showCanvas ? (
          <div className="flex justify-center">
            <DiagramInput onGenerate={handleGenerate} />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-gray-900">
                Generated Whiteboard
              </h2>
              <Button
                onClick={handleReset}
                variant="outline"
                className="flex items-center gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Generate New
              </Button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Canvas - Takes up 2/3 of the width on large screens */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-lg p-4">
                  <div className="w-full h-[600px] md:h-[700px] lg:h-[800px]">
                    <WhiteboardCanvas widgets={widgets} />
                  </div>
                </div>
              </div>

              {/* Widget List - Takes up 1/3 of the width on large screens */}
              <div className="lg:col-span-1">
                <WidgetList widgets={widgets} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Widget Types</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-blue-200 border-2 border-blue-600"></div>
                    <span>Circle: Start/End points</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-purple-200 border-2 border-purple-600"></div>
                    <span>Rectangle: Process steps</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-200 border-2 border-orange-600 rotate-45"></div>
                    <span>Diamond: Decisions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-200 border-2 border-yellow-600"></div>
                    <span>Sticky Note: Comments</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Features</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• Automatic swimlane organization</li>
                  <li>• Role-based widget grouping</li>
                  <li>• Smart connector routing</li>
                  <li>• Responsive canvas design</li>
                </ul>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Statistics</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <div>Total Widgets: {widgets.length}</div>
                  <div>Roles: {Array.from(new Set(widgets.map(w => w.role))).length}</div>
                  <div>Connections: {widgets.reduce((acc, w) => acc + (w.outgoing?.length || 0), 0)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}