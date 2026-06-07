import { NextResponse } from 'next/server';

const sampleErrors = [
  "NullReferenceException: Object reference not set to an instance of an object at BillingService.ProcessPayment(CheckoutRequest req)",
  "TimeoutException: Database query timed out after 30000ms at DatabaseConnection.ExecuteReader(String query)",
  "HttpRequestException: Connection refused by target service http://localhost:5093/api/slack/notify",
  "OutOfMemoryException: Garbage collection limit exceeded - JVM memory utilization above 98%",
  "InvalidOperationException: Post-deployment validation failed: missing critical assembly dependencies."
];

export async function POST() {
  const randomIndex = Math.floor(Math.random() * sampleErrors.length);
  const randomError = sampleErrors[randomIndex];
  const timestamp = new Date().toISOString();
  
  // Log the error to standard error stream (captured by Docker logs)
  console.error(`[${timestamp}] [CRITICAL_ERROR] ${randomError}`);
  
  return NextResponse.json({ 
    message: "Application error triggered successfully.", 
    loggedError: randomError,
    timestamp: timestamp
  }, { status: 500 });
}
