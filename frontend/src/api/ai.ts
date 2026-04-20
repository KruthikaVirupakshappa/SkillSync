import api from "./axios";
import type { ApiResponse } from "../types/common";
import type { AICandidate } from "../types/ai";

// ── Applicant Screening ────────────────────────────────────────────────────────

export interface ScreeningResult {
  candidates: AICandidate[];
  overall_analysis: string;
}

export async function screenApplicants(job: object, applicants: object[]): Promise<ScreeningResult> {
  const res = await api.post<ApiResponse<ScreeningResult>>("/ai/applicant-screening", { job, applicants });
  // Ensure every candidate has the required state field for the UI
  const data = res.data.data;
  return {
    ...data,
    candidates: data.candidates.map((c) => ({ ...c, state: "pending" as const })),
  };
}

// ── Job Matching ───────────────────────────────────────────────────────────────

export interface JobMatch {
  job_id: number;
  score: number;
  match_level: "excellent" | "good" | "fair";
  reason: string;
}

export interface JobMatchResult {
  matched_jobs: JobMatch[];
  career_tip: string;
}

export async function matchJobs(profile: object, jobs: object[]): Promise<JobMatchResult> {
  const res = await api.post<ApiResponse<JobMatchResult>>("/ai/job-match", { profile, jobs });
  return res.data.data;
}

// ── Profile Review ─────────────────────────────────────────────────────────────

export interface ProfileReviewResult {
  headline_suggestion: string;
  summary_suggestion: string;
  skills_to_add: string[];
  overall_score: number;
  tips: string[];
}

export async function reviewProfile(profile: object): Promise<ProfileReviewResult> {
  const res = await api.post<ApiResponse<ProfileReviewResult>>("/ai/profile-review", { profile });
  return res.data.data;
}

// ── Connection Recommender ─────────────────────────────────────────────────────

export interface ConnectionRecommendation {
  member_id: number;
  reason: string;
  shared_interests: string[];
}

export interface ConnectionRecommendResult {
  recommendations: ConnectionRecommendation[];
}

export async function recommendConnections(profile: object, candidates: object[]): Promise<ConnectionRecommendResult> {
  const res = await api.post<ApiResponse<ConnectionRecommendResult>>("/ai/connection-recommend", { profile, candidates });
  return res.data.data;
}

// ── Post Generator ─────────────────────────────────────────────────────────────

export interface PostGenerateResult {
  post: string;
  hook: string;
}

export async function generatePost(topic: string, profile: object): Promise<PostGenerateResult> {
  const res = await api.post<ApiResponse<PostGenerateResult>>("/ai/post-generate", { topic, profile });
  return res.data.data;
}
