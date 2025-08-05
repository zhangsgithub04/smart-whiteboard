import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Widget } from '@/types/widget';
import { generateId } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const { description, provider = 'openai', systemPrompt } = await request.json();

    if (!description || typeof description !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Description is required' },
        { status: 400 }
      );
    }

    // Check for API keys based on provider
    const openaiApiKey = process.env.OPENAI_API_KEY;
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (provider === 'openai' && !openaiApiKey) {
      return NextResponse.json(
        { success: false, error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    if (provider === 'gemini' && !geminiApiKey) {
      return NextResponse.json(
        { success: false, error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }

    if (!openaiApiKey && !geminiApiKey) {
      return NextResponse.json(
        { success: false, error: 'No AI provider API key configured. Please set OPENAI_API_KEY or GEMINI_API_KEY' },
        { status: 500 }
      );
    }

    const prompt = systemPrompt ? systemPrompt.replace('{description}', description) : `
Create a whiteboard diagram based on this description: "${description}"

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
]







`;

    let generatedContent: string;

    if (provider === 'gemini' && geminiApiKey) {
      // Use Gemini API
      const genAI = new GoogleGenerativeAI(geminiApiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
      
      const systemPrompt = `You are a diagram generation assistant. You must return ONLY a valid JSON array of widgets, with no additional text, explanations, or code blocks. Start your response with [ and end with ]. Do not include any markdown formatting or explanations.`;
      const fullPrompt = `${systemPrompt}\n\n${prompt}`;
      
      try {
        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        generatedContent = response.text();
        console.log('Gemini raw response:', generatedContent);
      } catch (error) {
        console.error('Gemini API error:', error);
        return NextResponse.json(
          { success: false, error: `Gemini API error: ${error instanceof Error ? error.message : 'Unknown error'}` },
          { status: 500 }
        );
      }
    } else {
      // Use OpenAI API (default)
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a diagram generation assistant. Return only valid JSON arrays of widgets, no other text.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 2000,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return NextResponse.json(
          { success: false, error: `OpenAI API error: ${errorData.error?.message || 'Unknown error'}` },
          { status: 500 }
        );
      }

      const data = await response.json();
      generatedContent = data.choices[0]?.message?.content;
    }

    if (!generatedContent) {
      return NextResponse.json(
        { success: false, error: 'No content generated' },
        { status: 500 }
      );
    }

    let widgets: Widget[];
    try {
      // Clean up the generated content to extract JSON
      let cleanedContent = generatedContent.trim();
      
      // Remove markdown code blocks if present
      cleanedContent = cleanedContent.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      // Find JSON array in the content
      const jsonMatch = cleanedContent.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        cleanedContent = jsonMatch[0];
      }
      
      // Additional cleanup for common issues
      cleanedContent = cleanedContent
        .replace(/^\s*[^[\{]*/, '') // Remove any text before the first [ or {
        .replace(/[^}\]]*$/, '') // Remove any text after the last } or ]
        .trim();

      console.log('Attempting to parse:', cleanedContent.substring(0, 200) + '...');
      
      widgets = JSON.parse(cleanedContent);
      
      // Validate and ensure proper structure
      if (!Array.isArray(widgets)) {
        throw new Error('Generated content is not an array');
      }

      // Ensure each widget has required properties and generate IDs if missing
      widgets = widgets.map((widget, index) => ({
        _id: widget._id || generateId(),
        type: widget.type || 'rectangle',
        label: widget.label || `Widget ${index + 1}`,
        role: widget.role || 'General',
        x: widget.x || 0,
        y: widget.y || 0,
        width: widget.width || 150,
        height: widget.height || 60,
        incoming: widget.incoming || [],
        outgoing: widget.outgoing || [],
      }));

    } catch (parseError) {
      console.error('Parse error:', parseError);
      console.error('Content that failed to parse:', generatedContent);
      return NextResponse.json(
        { success: false, error: `Failed to parse generated diagram data: ${parseError instanceof Error ? parseError.message : 'Unknown error'}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      widgets,
    });

  } catch (error) {
    console.error('Error generating diagram:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}