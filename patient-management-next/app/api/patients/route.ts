import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB ?? "patient_management");
  const patients = await db.collection("patients").find().toArray();
  return NextResponse.json(patients);
}

export async function POST(request: Request) {
  const body = await request.json();
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB ?? "patient_management");
  const result = await db.collection("patients").insertOne({
    name: body.name,
    age: Number(body.age),
    problem: body.problem,
    createdAt: new Date()
  });
  return NextResponse.json({ insertedId: result.insertedId });
}
