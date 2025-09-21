import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    console.log('Test API route called');
    
    const testWidgets = [
      {
        "_id": "test1",
        "type": "circle",
        "label": "Test Circle",
        "role": "Test",
        "x": 100,
        "y": 100,
        "width": 100,
        "height": 100,
        "outgoing": []
      }
    ];

    console.log('Returning test widgets:', testWidgets);

    return NextResponse.json({
      success: true,
      widgets: testWidgets,
    });
  } catch (error) {
    console.error('Test API error:', error);
    return NextResponse.json(
      { success: false, error: 'Test API error' },
      { status: 500 }
    );
  }
}
