"use client";

import { useEffect, useState } from "react";

type Patient = {
  _id: string;
  name: string;
  age: number;
  problem: string;
};

export default function Home() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadPatients() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/patients");
      const data = await response.json();
      setPatients(data);
    } catch (err) {
      setError("Unable to load patients.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPatients();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name || !age || !problem) {
      setError("Please fill all fields.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, age, problem })
      });

      if (!response.ok) {
        throw new Error("Failed to save patient");
      }

      setName("");
      setAge("");
      setProblem("");
      await loadPatients();
    } catch (err) {
      setError("Unable to save patient.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-10 rounded-3xl bg-white p-8 shadow-lg">
        <h1 className="text-4xl font-semibold text-slate-900">Patient Management</h1>
        <p className="mt-2 text-slate-600">Create and view patients using Next.js, Tailwind, and MongoDB.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl bg-white p-8 shadow-lg">
          <h2 className="text-2xl font-semibold text-slate-900">Patient List</h2>
          {loading ? (
            <p className="mt-4 text-slate-600">Loading patients…</p>
          ) : error ? (
            <p className="mt-4 text-red-600">{error}</p>
          ) : patients.length === 0 ? (
            <p className="mt-4 text-slate-600">No patients found.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {patients.map((patient) => (
                <div key={patient._id} className="rounded-3xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold text-slate-900">{patient.name}</h3>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">Age {patient.age}</span>
                  </div>
                  <p className="mt-3 text-slate-700">{patient.problem}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-white p-8 shadow-lg">
          <h2 className="text-2xl font-semibold text-slate-900">Add Patient</h2>
          <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Name</label>
              <input
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Age</label>
              <input
                type="number"
                min="0"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="35"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Problem</label>
              <textarea
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="Describe the patient problem"
                rows={4}
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-6 py-3 text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={loading}
            >
              {loading ? "Saving…" : "Save Patient"}
            </button>

            {error && <p className="text-sm text-red-600">{error}</p>}
          </form>
        </section>
      </div>
    </main>
  );
}
