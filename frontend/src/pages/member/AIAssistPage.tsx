import { useState } from "react";
import toast from "react-hot-toast";
import { Sparkles, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";
import { Card } from "../../components/ui/Card";
import { authStore } from "../../context/AuthContext";
import { parseProfile, matchJobCandidate } from "../../api/ai";
import type { ParsedProfile, MatchResult } from "../../api/ai";

// ── Profile Parser Panel ───────────────────────────────────────────────────
function ProfileParserPanel() {
  const userId = authStore((s) => s.userId);
  const [headline, setHeadline] = useState("");
  const [summary, setSummary] = useState("");
  const [skills, setSkills] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ParsedProfile | null>(null);

  async function handleParse() {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await parseProfile({
        member_id: userId,
        headline,
        summary,
        experiences: [],
        education: [],
        skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setResult(data);
    } catch {
      toast.error("Could not parse profile. Make sure the AI service is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="text-lg font-bold">Resume Parser</h2>
      <p className="mt-1 text-sm text-text-secondary">
        Let AI extract your key skills and experience level from your profile.
      </p>
      <div className="mt-4 space-y-3">
        <input
          className="linkedin-input w-full"
          placeholder="Your headline (e.g. Senior Software Engineer)"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
        />
        <textarea
          className="linkedin-textarea w-full"
          rows={3}
          placeholder="Brief summary about yourself..."
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
        <input
          className="linkedin-input w-full"
          placeholder="Your skills (comma-separated: Python, React, Docker...)"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
        />
        <button
          className="inline-flex items-center gap-2 rounded-pill border-2 border-brand bg-brand px-4 py-2 font-semibold text-white disabled:opacity-50"
          onClick={handleParse}
          disabled={loading || !headline}
        >
          <Sparkles className="h-4 w-4" />
          {loading ? "Analyzing..." : "Parse My Profile"}
        </button>
      </div>

      {result && (
        <div className="mt-4 space-y-3 rounded-card border bg-hover p-4">
          <div className="flex items-center gap-2 font-semibold text-brand">
            <CheckCircle className="h-4 w-4" />
            Analysis Complete
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-text-secondary">Years of Experience</p>
<<<<<<< Updated upstream
              <p className="font-bold text-xl">{result.years_of_experience}</p>
=======
              <p className="text-xl font-bold">{result.years_of_experience}</p>
>>>>>>> Stashed changes
            </div>
            <div>
              <p className="text-text-secondary">Highest Education</p>
              <p className="font-bold">{result.highest_education}</p>
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm text-text-secondary">Extracted Skills</p>
            <div className="flex flex-wrap gap-2">
              {result.skills.map((skill) => (
                <span key={skill} className="rounded-badge bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

// ── Job Match Panel ────────────────────────────────────────────────────────
const MATCH_COLORS: Record<string, string> = {
  strong_match: "text-green-600",
  good_match: "text-brand",
  moderate_match: "text-yellow-600",
  weak_match: "text-red-500",
};

const MATCH_LABELS: Record<string, string> = {
  strong_match: "Strong Match",
  good_match: "Good Match",
  moderate_match: "Moderate Match",
  weak_match: "Weak Match",
};

function JobMatchPanel() {
  const userId = authStore((s) => s.userId);
  const [mySkills, setMySkills] = useState("");
  const [myHeadline, setMyHeadline] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobSkills, setJobSkills] = useState("");
  const [seniority, setSeniority] = useState("mid-level");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MatchResult | null>(null);

  async function handleMatch() {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await matchJobCandidate({
        candidate: {
          member_id: userId,
          headline: myHeadline,
          skills: mySkills.split(",").map((s) => s.trim()).filter(Boolean),
        },
        job: {
          job_id: 0,
          title: jobTitle,
          skills_required: jobSkills.split(",").map((s) => s.trim()).filter(Boolean),
          seniority_level: seniority,
        },
      });
      setResult(data);
    } catch {
      toast.error("Could not compute match. Make sure the AI service is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="text-lg font-bold">Job Match Score</h2>
      <p className="mt-1 text-sm text-text-secondary">
        See how well your profile fits a job before you apply.
      </p>
      <div className="mt-4 space-y-3">
        <p className="text-sm font-semibold text-text-secondary">Your Profile</p>
        <input
          className="linkedin-input w-full"
          placeholder="Your headline"
          value={myHeadline}
          onChange={(e) => setMyHeadline(e.target.value)}
        />
        <input
          className="linkedin-input w-full"
          placeholder="Your skills (comma-separated)"
          value={mySkills}
          onChange={(e) => setMySkills(e.target.value)}
        />
        <p className="text-sm font-semibold text-text-secondary">Target Job</p>
        <input
          className="linkedin-input w-full"
          placeholder="Job title"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
        />
        <input
          className="linkedin-input w-full"
          placeholder="Required skills (comma-separated)"
          value={jobSkills}
          onChange={(e) => setJobSkills(e.target.value)}
        />
        <select
          className="linkedin-input w-full"
          value={seniority}
          onChange={(e) => setSeniority(e.target.value)}
        >
          <option value="entry-level">Entry Level</option>
          <option value="mid-level">Mid Level</option>
          <option value="senior">Senior</option>
          <option value="lead">Lead</option>
        </select>
        <button
          className="inline-flex items-center gap-2 rounded-pill border-2 border-brand bg-brand px-4 py-2 font-semibold text-white disabled:opacity-50"
          onClick={handleMatch}
          disabled={loading || !jobTitle || !mySkills}
        >
          <TrendingUp className="h-4 w-4" />
          {loading ? "Calculating..." : "Calculate Match"}
        </button>
      </div>

      {result && (
        <div className="mt-4 space-y-3 rounded-card border bg-hover p-4">
          <div className="flex items-center justify-between">
            <span className={`text-2xl font-bold ${MATCH_COLORS[result.decision]}`}>
              {result.match_score}%
            </span>
            <span className={`text-sm font-semibold ${MATCH_COLORS[result.decision]}`}>
              {MATCH_LABELS[result.decision]}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-border">
            <div
              className="h-2 rounded-full bg-brand transition-all"
              style={{ width: `${result.match_score}%` }}
            />
          </div>
          {result.matched_skills.length > 0 && (
            <div>
              <p className="mb-1 text-xs text-text-secondary">Matched skills</p>
              <div className="flex flex-wrap gap-1">
                {result.matched_skills.map((s) => (
                  <span key={s} className="rounded-badge bg-green-100 px-2 py-0.5 text-xs text-green-700">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          {result.missing_skills.length > 0 && (
            <div>
              <p className="mb-1 text-xs text-text-secondary">Skills to add</p>
              <div className="flex flex-wrap gap-1">
                {result.missing_skills.map((s) => (
                  <span key={s} className="rounded-badge bg-red-100 px-2 py-0.5 text-xs text-red-600">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-1">
            {result.rationale.map((line, i) => (
              <p key={i} className="flex items-start gap-1 text-xs text-text-secondary">
                <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                {line}
              </p>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────
export function AIAssistPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Sparkles className="h-6 w-6 text-brand" />
        <div>
          <h1 className="text-2xl font-bold">AI Assistant</h1>
          <p className="text-sm text-text-secondary">
            AI-powered tools to help you find the right job and stand out.
          </p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileParserPanel />
        <JobMatchPanel />
      </div>
    </div>
  );
}
