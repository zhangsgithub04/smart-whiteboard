'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import type { Widget } from '@/types/widget';

interface DiagramInputProps {
  onGenerate: (widgets: Widget[]) => void;
}

export default function DiagramInput({ onGenerate }: DiagramInputProps) {
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [provider, setProvider] = useState<'openai' | 'gemini'>('openai');
  const [systemPrompt, setSystemPrompt] = useState(`Create a whiteboard diagram based on this description: "{description}"

Rules:
1. Return a JSON array of widgets only, no additional text
2. Each widget must have these exact properties:
   - _id: unique string identifier
   - type: one of "circle", "rectangle", "diamond", "sticky_note", "text", "image"
   - label: descriptive text for the widget
   - role: the role/department this widget belongs to (e.g., "HR", "IT", "Manager", "Employee")
   - x: horizontal position (will be calculated based on role)
   - y: vertical position (will be calculated based on flow)
   - width: width in pixels (100-200)
   - height: height in pixels (50-100)
   - incoming: array of widget IDs that connect TO this widget (optional)
   - outgoing: array of widget IDs that connect FROM this widget (optional)

3. Widget type guidelines:
   - "circle": for start/end points
   - "rectangle": for process steps
   - "diamond": for decision points
   - "sticky_note": for notes or comments
   - "text": for labels or descriptions
   - "image": for visual elements

4. Create a logical flow with proper connections between widgets
5. For decision branches (diamonds), create separate paths for different outcomes
6. Use consistent roles - limit to 1-3 roles max to avoid cluttering
7. For single-role processes, focus on clear sequential flow with proper branching
8. Ensure all widgets have meaningful labels
9. Decision points should have 2-3 outgoing connections maximum
10. Avoid overlapping widget positions by ensuring proper flow hierarchy

Example format:
[
  {
    "_id": "widget1",
    "type": "circle",
    "label": "Start",
    "role": "Employee",
    "x": 0,
    "y": 0,
    "width": 100,
    "height": 50,
    "outgoing": ["widget2"]
  },
  {
    "_id": "widget2",
    "type": "rectangle",
    "label": "Submit Application",
    "role": "Employee",
    "x": 0,
    "y": 0,
    "width": 150,
    "height": 60,
    "incoming": ["widget1"],
    "outgoing": ["widget3"]
  }
]`);

  const handleGenerate = async () => {
    if (!description.trim()) return;

    setIsLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      // Use test endpoint temporarily for debugging
      const response = await fetch('/api/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ description, provider, systemPrompt }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      console.log('Response from API:', data);
      
      if (data.success) {
        console.log('Widgets received:', data.widgets);
        onGenerate(data.widgets);
      } else {
        console.error('Generation failed:', data.error);
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error generating diagram:', error);
      alert(`Error generating diagram: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>AI Smart Whiteboard Generator</CardTitle>
        <CardDescription>
          Describe your process or diagram in natural language, and AI will generate an interactive whiteboard for you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="provider" className="text-sm font-medium">
            AI Provider
          </label>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={provider === 'openai' ? 'default' : 'outline'}
              onClick={() => setProvider('openai')}
              className="flex-1"
            >
              OpenAI GPT-3.5
            </Button>
            <Button
              type="button"
              variant={provider === 'gemini' ? 'default' : 'outline'}
              onClick={() => setProvider('gemini')}
              className="flex-1"
            >
              Google Gemini 2.0
            </Button>
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="systemPrompt" className="text-sm font-medium">
            System Prompt
          </label>
          <Textarea
            id="systemPrompt"
            placeholder="Edit the system prompt that will be sent to the AI..."
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={10}
            className="resize-y font-mono text-xs"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">
            Diagram Description
          </label>
          <Textarea
            id="description"
            placeholder="e.g., employee onboarding process with HR, IT, and Manager roles"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="resize-none"
          />
        </div>
        <Button 
          onClick={handleGenerate}
          disabled={!description.trim() || isLoading}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            'Generate Whiteboard'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}