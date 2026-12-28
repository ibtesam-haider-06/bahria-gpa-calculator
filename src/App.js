import React, { useEffect, useMemo, useState } from "react";

/* === GPA Calculator — colorful UI with branding ===
   - Left header: Connect Bahria + logo (bigger + theme text)
   - Center header: GPA Calculator
   - Right header: Theme picker + Cumulative GPA
   - Footer: Xtarc Agency Product
   - Uses your university grading scheme
*/

const STORAGE_KEY = "gpa-calculator-v3";

const THEMES = {
  blue: {
    grad: "from-sky-100 via-indigo-100 to-white",
    brandText: "text-indigo-700",
    ring: "focus:ring-indigo-600",
    btn: "border-indigo-300 hover:bg-indigo-50",
    chip: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  purple: {
    grad: "from-fuchsia-100 via-purple-100 to-white",
    brandText: "text-fuchsia-700",
    ring: "focus:ring-fuchsia-600",
    btn: "border-fuchsia-300 hover:bg-fuchsia-50",
    chip: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
  },
  emerald: {
    grad: "from-emerald-100 via-teal-100 to-white",
    brandText: "text-emerald-700",
    ring: "focus:ring-emerald-600",
    btn: "border-emerald-300 hover:bg-emerald-50",
    chip: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

const letterGrades = ["A","A-","B+","B","B-","C+","C","C-","D+","D","F","W"];

function clamp(n, min, max) { return Math.min(Math.max(n, min), max); }
function uid() { return Math.random().toString(36).slice(2, 10); }

function letterToPoints(letter) {
  const mapping = {
    A: 4.0, "A-": 3.67, "B+": 3.33, B: 3.0, "B-": 2.67,
    "C+": 2.33, C: 2.0, "C-": 1.67, "D+": 1.33, D: 1.0, F: 0.0, W: 0.0,
  };
  return mapping[letter] ?? 0;
}

function percentToPoints(pct) {
  const p = Number(pct);
  if (p >= 85) return 4.0;
  if (p >= 80) return 3.67;
  if (p >= 75) return 3.33;
  if (p >= 71) return 3.0;
  if (p >= 68) return 2.67;
  if (p >= 64) return 2.33;
  if (p >= 60) return 2.0;
  if (p >= 57) return 1.67;
  if (p >= 53) return 1.33;
  if (p >= 50) return 1.0;
  return 0.0;
}

function computeCoursePoints(course) {
  const cr = Number(course.credits) || 0;
  let gp = 0;
  if (course.mode === "letter") gp = letterToPoints(course.letter || "F");
  else if (course.mode === "points") gp = clamp(Number(course.points) || 0, 0, 4);
  else if (course.mode === "percent") gp = percentToPoints(course.percent || 0);
  return { gradePoints: gp, qualityPoints: gp * cr, credits: cr };
}

function computeSemesterGPA(sem) {
  const totals = sem.courses.reduce(
    (acc, c) => {
      const { qualityPoints, credits } = computeCoursePoints(c);
      acc.qp += qualityPoints;
      acc.cr += credits;
      return acc;
    },
    { qp: 0, cr: 0 }
  );
  const gpa = totals.cr > 0 ? totals.qp / totals.cr : 0;
  return { ...totals, gpa };
}

function pretty(num, digits = 3) {
  if (!Number.isFinite(num)) return "0.000";
  return num.toFixed(digits);
}

const EmptyCourse = () => ({
  id: uid(),
  name: "",
  credits: "3",
  mode: "letter",
  letter: "A",
  points: "3.5",
  percent: "90",
});

const EmptySemester = (n = 1) => ({
  id: uid(),
  name: `Semester ${n}`,
  courses: [EmptyCourse()],
});

export default function GPACalculatorApp() {
  const [semesters, setSemesters] = useState([EmptySemester(1)]);
  const [themeKey, setThemeKey] = useState("blue");

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.semesters)) setSemesters(parsed.semesters);
        if (parsed && parsed.themeKey) setThemeKey(parsed.themeKey);
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ semesters, themeKey }));
  }, [semesters, themeKey]);

  const theme = THEMES[themeKey];

  const cumulative = useMemo(() => {
    return semesters.reduce(
      (acc, s) => {
        const { qp, cr } = computeSemesterGPA(s);
        acc.qp += qp; acc.cr += cr;
        return acc;
      },
      { qp: 0, cr: 0 }
    );
  }, [semesters]);

  const cumulativeGPA = cumulative.cr > 0 ? cumulative.qp / cumulative.cr : 0;

  function addSemester() { setSemesters((p) => [...p, EmptySemester(p.length + 1)]); }
  function removeSemester(id) { setSemesters((p) => p.filter((s) => s.id !== id)); }
  function updateSemester(id, updater) { setSemesters((p) => p.map((s) => (s.id === id ? updater(s) : s))); }
  function addCourse(semId) { updateSemester(semId, (s) => ({ ...s, courses: [...s.courses, EmptyCourse()] })); }
  function removeCourse(semId, courseId) {
    updateSemester(semId, (s) => ({ ...s, courses: s.courses.filter((c) => c.id !== courseId) }));
  }

  return (
    <div className={`min-h-screen bg-gradient-to-b ${theme.grad} text-neutral-900`}>
      {/* ===== Header ===== */}
      <header className="sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-white/60 bg-white/80 border-b border-white/60">
        <div className="max-w-6xl mx-auto px-4 py-4 relative flex items-center justify-between">
          {/* Left: Connect Bahria + Logo (bigger + no crop) */}
          <div className="flex items-center gap-3">
            <img
              src="/Connectlogo.png" /* public/Connectlogo.png */
              alt="Connect Bahria"
              className="h-14 sm:h-16 w-auto object-contain drop-shadow-md transition-transform duration-300 hover:scale-105"
              loading="eager"
              decoding="async"
            />
            <span className={`text-lg sm:text-xl font-bold ${theme.brandText}`}>Connect Bahria</span>
          </div>

          {/* Center: GPA Calculator title */}
          <div className="absolute left-1/2 -translate-x-1/2">
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${theme.brandText}`}>
              GPA Calculator
            </h1>
          </div>

          {/* Right: Theme picker + Cumulative GPA */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-600 mr-1">Theme:</span>
            {Object.keys(THEMES).map((k) => (
              <button
                key={k}
                onClick={() => setThemeKey(k)}
                className={`text-xs rounded-full border px-3 py-1 transition ${
                  themeKey === k ? `${theme.chip} border` : "border-neutral-300 hover:bg-white"
                }`}
              >
                {k}
              </button>
            ))}
            <div className="ml-3 text-sm text-neutral-700">
              <span className="mr-2">Cumulative GPA</span>
              <span className="text-xl font-semibold tabular-nums">{pretty(cumulativeGPA, 3)}</span>
            </div>
          </div>
        </div>
      </header>

      {/* ===== Main ===== */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {semesters.map((sem) => {
          const stats = computeSemesterGPA(sem);
          return (
            <div key={sem.id} className="rounded-3xl border border-white/60 bg-white/70 shadow-xl shadow-black/5 ring-1 ring-black/5">
              <div className="flex items-center justify-between p-5">
                <input
                  className={`text-lg font-semibold bg-transparent focus:outline-none rounded-xl px-2 py-1 hover:bg-white/60 ${theme.ring}`}
                  value={sem.name}
                  onChange={(e) => updateSemester(sem.id, (s) => ({ ...s, name: e.target.value }))}
                />
                <div className="text-right">
                  <div className="text-xs text-neutral-600">Semester GPA</div>
                  <div className={`text-2xl font-semibold tabular-nums ${theme.brandText}`}>{pretty(stats.gpa, 3)}</div>
                </div>
              </div>

              <div className="px-5 pb-5">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-neutral-600 border-y border-white/70">
                        <th className="py-2 pr-2">Course</th>
                        <th className="py-2 pr-2">Credits</th>
                        <th className="py-2 pr-2">Mode</th>
                        <th className="py-2 pr-2">Value</th>
                        <th className="py-2 pr-2">Pts</th>
                        <th className="py-2 pr-2">Q.Pts</th>
                        <th className="py-2 pr-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sem.courses.map((c) => {
                        const { gradePoints, qualityPoints } = computeCoursePoints(c);
                        return (
                          <tr key={c.id} className="border-b border-white/70 hover:bg-white/70">
                            <td className="py-1.5 pr-2">
                              <input
                                className={`w-full rounded-xl border px-2 py-1 bg-white/80 border-neutral-200 ${theme.ring}`}
                                placeholder="Course name"
                                value={c.name}
                                onChange={(e) =>
                                  updateSemester(sem.id, (s) => ({
                                    ...s,
                                    courses: s.courses.map((x) =>
                                      x.id === c.id ? { ...x, name: e.target.value } : x
                                    ),
                                  }))
                                }
                              />
                            </td>
                            <td className="py-1.5 pr-2">
                              <input
                                type="number"
                                min={0}
                                className={`w-24 rounded-xl border px-2 py-1 bg-white/80 border-neutral-200 ${theme.ring}`}
                                value={c.credits}
                                onChange={(e) =>
                                  updateSemester(sem.id, (s) => ({
                                    ...s,
                                    courses: s.courses.map((x) =>
                                      x.id === c.id ? { ...x, credits: e.target.value } : x
                                    ),
                                  }))
                                }
                              />
                            </td>
                            <td className="py-1.5 pr-2">
                              <select
                                className={`rounded-xl border px-2 py-1 bg-white/80 border-neutral-200 ${theme.ring}`}
                                value={c.mode}
                                onChange={(e) =>
                                  updateSemester(sem.id, (s) => ({
                                    ...s,
                                    courses: s.courses.map((x) =>
                                      x.id === c.id ? { ...x, mode: e.target.value } : x
                                    ),
                                  }))
                                }
                              >
                                <option value="letter">Letter</option>
                                <option value="points">Points</option>
                                <option value="percent">%</option>
                              </select>
                            </td>
                            <td className="py-1.5 pr-2">
                              {c.mode === "letter" && (
                                <select
                                  className={`w-28 rounded-xl border px-2 py-1 bg-white/80 border-neutral-200 ${theme.ring}`}
                                  value={c.letter}
                                  onChange={(e) =>
                                    updateSemester(sem.id, (s) => ({
                                      ...s,
                                      courses: s.courses.map((x) =>
                                        x.id === c.id ? { ...x, letter: e.target.value } : x
                                      ),
                                    }))
                                  }
                                >
                                  {letterGrades.map((lg) => (
                                    <option key={lg} value={lg}>{lg}</option>
                                  ))}
                                </select>
                              )}
                              {c.mode === "points" && (
                                <input
                                  type="number"
                                  step={0.01}
                                  className={`w-28 rounded-xl border px-2 py-1 bg-white/80 border-neutral-200 ${theme.ring}`}
                                  value={c.points}
                                  onChange={(e) =>
                                    updateSemester(sem.id, (s) => ({
                                      ...s,
                                      courses: s.courses.map((x) =>
                                        x.id === c.id ? { ...x, points: e.target.value } : x
                                      ),
                                    }))
                                  }
                                />
                              )}
                              {c.mode === "percent" && (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    className={`w-24 rounded-xl border px-2 py-1 bg-white/80 border-neutral-200 ${theme.ring}`}
                                    value={c.percent}
                                    onChange={(e) =>
                                      updateSemester(sem.id, (s) => ({
                                        ...s,
                                        courses: s.courses.map((x) =>
                                          x.id === c.id ? { ...x, percent: e.target.value } : x
                                        ),
                                      }))
                                    }
                                  />
                                  <span className="text-neutral-500">%</span>
                                </div>
                              )}
                            </td>
                            <td className="py-1.5 pr-2 tabular-nums">{pretty(gradePoints)}</td>
                            <td className="py-1.5 pr-2 tabular-nums">{pretty(qualityPoints)}</td>
                            <td className="py-1.5 pr-2">
                              <button
                                className={`rounded-xl border px-2 py-1 text-xs transition ${theme.btn}`}
                                onClick={() => removeCourse(sem.id, c.id)}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white/60 p-3">
                  <div className="text-sm text-neutral-700">
                    <strong>Totals:</strong> Quality Points <span className="tabular-nums">{pretty(stats.qp)}</span> · Credits <span className="tabular-nums">{stats.cr}</span>
                  </div>
                  <div>
                    <span className="text-sm text-neutral-600 mr-2">Semester GPA</span>
                    <span className={`text-lg font-semibold tabular-nums ${theme.brandText}`}>{pretty(stats.gpa, 3)}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <button className={`rounded-2xl border px-4 py-2 text-sm transition ${theme.btn}`} onClick={() => addCourse(sem.id)}>
                    + Add course
                  </button>
                  <button className="rounded-2xl border px-4 py-2 text-sm text-red-600 border-red-300 hover:bg-red-50" onClick={() => removeSemester(sem.id)}>
                    Remove semester
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        <button className={`rounded-2xl border px-5 py-2.5 text-sm transition ${theme.btn}`} onClick={addSemester}>
          + Add semester
        </button>

        {/* ===== Footer ===== */}
        <footer className="py-10 text-center">
          <p className="text-sm mt-2 bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 bg-clip-text text-transparent font-semibold">
            Xtarc Agency Product
          </p>
        </footer>
      </main>
    </div>
  );
}
