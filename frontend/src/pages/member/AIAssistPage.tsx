import { Briefcase, CheckCircle, ClipboardCopy, Lightbulb, Sparkles, Star, User, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  generatePost,
  matchJobs,
  recommendConnections,
  reviewProfile,
  type ConnectionRecommendation,
  type JobMatch,
  type JobMatchResult,
  type PostGenerateResult,
  type ProfileReviewResult,
} from "../../api/ai";
import { requestConnection } from "../../api/connections";
import { searchJobs } from "../../api/jobs";
import { getMember, searchMembers } from "../../api/members";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { authStore } from "../../context/AuthContext";

// ── Helpers ───────────────────────────────────────────────────────────────────

function MatchLevelBadge({ level }: { level: JobMatch["match_level"] }) {
  const styles = { excellent: "bg-green-100 text-green-800", good: "bg-blue-100 text-blue-800", fair: "bg-yellow-100 text-yellow-800" } as const;
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${styles[level]}`}>{level}</span>;
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 80 ? "bg-green-500" : score >= 60 ? "bg-yellow-400" : "bg-red-400";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-hover">
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${score}%` }} />
    </div>
  );
}

// ── AI Job Match ──────────────────────────────────────────────────────────────

function JobMatchPanel() {
  const userId = authStore((state) => state.userId);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<JobMatchResult | null>(null);
  const [jobMap, setJobMap] = useState<Record<number, { title: string; company: string }>>({});

  async function run() {
    if (!userId) return;
    setLoading(true);
    try {
      const [profile, jobData] = await Promise.all([getMember(userId), searchJobs({ page: 1, limit: 20 })]);
      const jobs = jobData.jobs ?? [];
      const map: Record<number, { title: string; company: string }> = {};
      for (const j of jobs) map[j.job_id] = { title: j.title, company: j.company_name ?? "" };
      setJobMap(map);
      setResult(await matchJobs(profile, jobs));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Job match failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-brand" />
          <h2 className="text-lg font-bold">AI Job Match</h2>
        </div>
        <Button size="sm" onClick={() => void run()} disabled={loading}>
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          {loading ? "Analyzing…" : result ? "Refresh" : "Find matches"}
        </Button>
      </div>
      <p className="mt-1 text-sm text-text-secondary">AI reads your profile and recommends the best open jobs for you.</p>

      {result && (
        <div className="mt-4 space-y-3">
          {result.matched_jobs.length === 0 ? (
            <p className="text-sm text-text-secondary">No matches found. Try updating your profile with more skills.</p>
          ) : (
            result.matched_jobs.map((match) => {
              const info = jobMap[match.job_id];
              return (
                <div
                  key={match.job_id}
                  className="cursor-pointer rounded-card border p-4 transition-shadow hover:shadow-md"
                  onClick={() => navigate(`/jobs/${match.job_id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && navigate(`/jobs/${match.job_id}`)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-text-primary">{info?.title ?? `Job #${match.job_id}`}</p>
                      {info?.company && <p className="text-xs text-text-secondary">{info.company}</p>}
                    </div>
                    <div className="flex flex-shrink-0 flex-col items-end gap-1">
                      <MatchLevelBadge level={match.match_level} />
                      <span className="text-xs font-semibold text-text-secondary">{match.score}%</span>
                    </div>
                  </div>
                  <ScoreBar score={match.score} />
                  <p className="mt-2 text-sm text-text-secondary">{match.reason}</p>
                </div>
              );
            })
          )}
          {result.career_tip && (
            <div className="rounded-card border border-brand/20 bg-brand-light p-3">
              <p className="flex items-start gap-2 text-sm text-brand">
                <Lightbulb className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <span><span className="font-semibold">Career tip: </span>{result.career_tip}</span>
              </p>
            </div>
          )}
        </div>
      )}

      {!result && !loading && (
        <div className="mt-6 flex flex-col items-center py-6 text-center">
          <Star className="h-10 w-10 text-text-tertiary" />
          <p className="mt-2 text-sm text-text-secondary">Click "Find matches" for AI-powered job recommendations.</p>
        </div>
      )}
    </Card>
  );
}

// ── AI Profile Review ─────────────────────────────────────────────────────────

function ProfileReviewPanel() {
  const userId = authStore((state) => state.userId);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProfileReviewResult | null>(null);

  async function run() {
    if (!userId) return;
    setLoading(true);
    try {
      setResult(await reviewProfile(await getMember(userId)));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Profile review failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-brand" />
          <h2 className="text-lg font-bold">AI Profile Review</h2>
        </div>
        <Button size="sm" onClick={() => void run()} disabled={loading}>
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          {loading ? "Reviewing…" : result ? "Refresh" : "Review my profile"}
        </Button>
      </div>
      <p className="mt-1 text-sm text-text-secondary">AI suggests improvements to your headline, summary, and skills.</p>

      {result && (
        <div className="mt-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                <circle cx="28" cy="28" r="24" fill="none" stroke="#eef3f8" strokeWidth="5" />
                <circle cx="28" cy="28" r="24" fill="none"
                  stroke={result.overall_score >= 70 ? "#0a66c2" : result.overall_score >= 50 ? "#f59e0b" : "#ef4444"}
                  strokeWidth="5"
                  strokeDasharray={`${(result.overall_score / 100) * 150.8} 150.8`}
                />
              </svg>
              <span className="absolute text-sm font-bold">{result.overall_score}</span>
            </div>
            <div>
              <p className="font-semibold text-text-primary">Profile strength</p>
              <p className="text-xs text-text-secondary">
                {result.overall_score >= 80 ? "Strong — keep it updated!" : result.overall_score >= 60 ? "Good — a few tweaks will help" : "Needs work — follow the tips below"}
              </p>
            </div>
          </div>
          <div className="rounded-card bg-hover p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Suggested headline</p>
            <p className="mt-1 text-sm font-medium text-text-primary">{result.headline_suggestion}</p>
          </div>
          <div className="rounded-card bg-hover p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Suggested summary</p>
            <p className="mt-1 text-sm text-text-primary">{result.summary_suggestion}</p>
          </div>
          {result.skills_to_add.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Skills to add</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {result.skills_to_add.map((skill) => (
                  <span key={skill} className="rounded-full border border-brand/30 bg-brand-light px-3 py-1 text-xs font-medium text-brand">+ {skill}</span>
                ))}
              </div>
            </div>
          )}
          {result.tips.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Action tips</p>
              <ul className="mt-2 space-y-2">
                {result.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-text-primary">
                    <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!result && !loading && (
        <div className="mt-6 flex flex-col items-center py-6 text-center">
          <Sparkles className="h-10 w-10 text-text-tertiary" />
          <p className="mt-2 text-sm text-text-secondary">Click "Review my profile" for AI suggestions.</p>
        </div>
      )}
    </Card>
  );
}

// ── AI Connection Recommender ─────────────────────────────────────────────────

function ConnectionRecommenderPanel() {
  const userId = authStore((state) => state.userId);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<ConnectionRecommendation[]>([]);
  const [memberMap, setMemberMap] = useState<Record<number, { name: string; headline: string }>>({});
  const [sentIds, setSentIds] = useState<Set<number>>(new Set());

  async function run() {
    if (!userId) return;
    setLoading(true);
    try {
      const [profile, searchData] = await Promise.all([getMember(userId), searchMembers({ page: 1 })]);
      const others = (searchData.members ?? []).filter((m) => m.member_id !== userId);
      const map: Record<number, { name: string; headline: string }> = {};
      for (const m of others) map[m.member_id] = { name: `${m.first_name} ${m.last_name}`, headline: m.headline ?? "" };
      setMemberMap(map);
      const result = await recommendConnections(profile, others.map((m) => ({
        member_id: m.member_id,
        first_name: m.first_name,
        last_name: m.last_name,
        headline: m.headline,
        skills: m.skills,
        location_city: m.location_city,
        location_country: m.location_country,
      })));
      setRecommendations(result.recommendations);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Recommendation failed");
    } finally {
      setLoading(false);
    }
  }

  async function connect(memberId: number) {
    if (!userId) return;
    try {
      await requestConnection(userId, memberId);
      setSentIds((prev) => new Set(prev).add(memberId));
      toast.success("Connection request sent!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not send request");
    }
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-brand" />
          <h2 className="text-lg font-bold">AI Connection Recommender</h2>
        </div>
        <Button size="sm" onClick={() => void run()} disabled={loading}>
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          {loading ? "Finding…" : recommendations.length > 0 ? "Refresh" : "Find people"}
        </Button>
      </div>
      <p className="mt-1 text-sm text-text-secondary">AI suggests people to connect with based on your shared skills and industry.</p>

      {recommendations.length > 0 && (
        <div className="mt-4 space-y-3">
          {recommendations.map((rec) => {
            const info = memberMap[rec.member_id];
            const sent = sentIds.has(rec.member_id);
            return (
              <div key={rec.member_id} className="flex items-start gap-3 rounded-card border p-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                  {info?.name?.charAt(0) ?? "?"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-text-primary">{info?.name ?? `Member #${rec.member_id}`}</p>
                  {info?.headline && <p className="text-xs text-text-secondary">{info.headline}</p>}
                  <p className="mt-1 text-sm text-text-secondary">{rec.reason}</p>
                  {rec.shared_interests.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {rec.shared_interests.map((interest) => (
                        <span key={interest} className="rounded-full bg-hover px-2 py-0.5 text-xs text-text-secondary">{interest}</span>
                      ))}
                    </div>
                  )}
                </div>
                <Button
                  size="sm"
                  variant={sent ? "ghost" : "outline"}
                  disabled={sent}
                  onClick={() => void connect(rec.member_id)}
                  className="flex-shrink-0"
                >
                  <UserPlus className="mr-1 h-3.5 w-3.5" />
                  {sent ? "Sent" : "Connect"}
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {recommendations.length === 0 && !loading && (
        <div className="mt-6 flex flex-col items-center py-6 text-center">
          <Users className="h-10 w-10 text-text-tertiary" />
          <p className="mt-2 text-sm text-text-secondary">Click "Find people" to get AI-powered connection suggestions.</p>
        </div>
      )}
    </Card>
  );
}

// ── AI Post Generator ─────────────────────────────────────────────────────────

function PostGeneratorPanel() {
  const userId = authStore((state) => state.userId);
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PostGenerateResult | null>(null);
  const [postText, setPostText] = useState("");

  async function run() {
    if (!userId || !topic.trim()) return;
    setLoading(true);
    try {
      const profile = await getMember(userId);
      const res = await generatePost(topic.trim(), profile);
      setResult(res);
      setPostText(res.post);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Post generation failed");
    } finally {
      setLoading(false);
    }
  }

  function copyPost() {
    void navigator.clipboard.writeText(postText);
    toast.success("Post copied to clipboard!");
  }

  return (
    <Card>
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-brand" />
        <h2 className="text-lg font-bold">AI Post Generator</h2>
      </div>
      <p className="mt-1 text-sm text-text-secondary">Type a topic or experience and AI drafts a LinkedIn-style post for you.</p>

      <div className="mt-4 flex gap-2">
        <Input
          placeholder="e.g. lessons from my first internship, why I switched to backend..."
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void run()}
          className="flex-1"
        />
        <Button onClick={() => void run()} disabled={loading || !topic.trim()}>
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          {loading ? "Writing…" : "Generate"}
        </Button>
      </div>

      {result && (
        <div className="mt-4 space-y-3">
          {result.hook && (
            <div className="rounded-card bg-hover p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Alternative opening line</p>
              <p className="mt-1 text-sm italic text-text-primary">"{result.hook}"</p>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Your post draft</p>
            <textarea
              className="mt-2 min-h-[180px] w-full rounded-card border border-[#b8c0c7] p-3 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-brand"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
            />
          </div>
          <Button variant="secondary" className="flex items-center gap-2" onClick={copyPost}>
            <ClipboardCopy className="h-4 w-4" />
            Copy post
          </Button>
        </div>
      )}

      {!result && !loading && (
        <div className="mt-6 flex flex-col items-center py-6 text-center">
          <Sparkles className="h-10 w-10 text-text-tertiary" />
          <p className="mt-2 text-sm text-text-secondary">Enter a topic and click "Generate" to draft your post.</p>
        </div>
      )}
    </Card>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export function AIAssistPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Sparkles className="h-6 w-6 text-brand" />
          AI Assistant
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Powered by Claude — your personal career coach built into SkillSync.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <JobMatchPanel />
        <ProfileReviewPanel />
        <ConnectionRecommenderPanel />
        <PostGeneratorPanel />
      </div>
    </div>
  );
}
