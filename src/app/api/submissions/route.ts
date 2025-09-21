import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getUserFromToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // Get user from auth token
    const authHeader = request.headers.get('authorization');
    const user = getUserFromToken(authHeader);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const skip = parseInt(searchParams.get('skip') || '0');
    const userId = searchParams.get('userId');

    // Connect to database
    const { db } = await connectToDatabase();
    const collection = db.collection('smartboardpromptsubmission');

    // Build query
    const query: any = {};
    if (userId) {
      query.userId = userId;
    }

    // Get submissions with pagination
    const submissions = await collection
      .find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    // Get total count
    const total = await collection.countDocuments(query);

    // Get user stats
    const stats = await collection.aggregate([
      {
        $group: {
          _id: null,
          totalSubmissions: { $sum: 1 },
          successfulSubmissions: { 
            $sum: { $cond: [{ $eq: ['$success', true] }, 1, 0] } 
          },
          failedSubmissions: { 
            $sum: { $cond: [{ $eq: ['$success', false] }, 1, 0] } 
          },
          uniqueUsers: { $addToSet: '$userId' }
        }
      },
      {
        $project: {
          totalSubmissions: 1,
          successfulSubmissions: 1,
          failedSubmissions: 1,
          uniqueUsersCount: { $size: '$uniqueUsers' }
        }
      }
    ]).toArray();

    return NextResponse.json({
      success: true,
      data: {
        submissions,
        pagination: {
          total,
          limit,
          skip,
          hasMore: skip + limit < total
        },
        stats: stats[0] || {
          totalSubmissions: 0,
          successfulSubmissions: 0,
          failedSubmissions: 0,
          uniqueUsersCount: 0
        }
      }
    });

  } catch (error) {
    console.error('Error fetching submissions:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
