// app/api/start-free-trial/route.ts

import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    const token = req.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
        return NextResponse.json({ detail: 'Authentication failed. No token provided.' }, { status: 401 });
    }

    try {
        const { plan_id } = await req.json();

        // 💡 This is the crucial part that was missing.
        // Make the API call to your Python backend.
        const backendResponse = await fetch(`${BACKEND_URL}/api/start-free-trial', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // Pass the user's token to the backend
            },
            body: JSON.stringify({ plan_id }), // Send the plan_id
        });

        // Check if the backend response was successful.
        if (!backendResponse.ok) {
            // If the backend returned an error, parse it and pass it back to the client.
            const errorData = await backendResponse.json();
            return NextResponse.json(errorData, { status: backendResponse.status });
        }

        // If the backend was successful, parse its response and send it back.
        const data = await backendResponse.json();
        return NextResponse.json(data);
    } catch (error: any) {
        console.error('Failed to start free trial:', error);
        return NextResponse.json({ detail: 'An error occurred while processing your request.' }, { status: 500 });
    }
}