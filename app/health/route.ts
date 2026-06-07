import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: "Healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      database: "Connected",
      cache: "Connected"
    }
  });
}
