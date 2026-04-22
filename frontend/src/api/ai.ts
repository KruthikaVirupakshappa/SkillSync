import api from "./axios";
import type { ApiResponse } from "../types/common";

// ── Parse profile ──────────────────────────────────────────────────────────
export interface ParsedProfile {
  member_id: number;
  skills: string[];
  years_of_experience: number;
  highest_education: string;
  parsed_summary: {
    headline: string;
    summary: string;
    experience_count: number;
    education_count: number;
  };
}

export async function parseProfile(payload: {
  member_id: number;
  headline: string;
  summary: string;
  experiences: string[];
  education: string[];
  skills: string[];
}): Promise<ParsedProfile> {
  const res = await api.post<ApiResponse<ParsedProfile>>("/ai/parse-profile", payload);
  return res.data.data;
}

// ── Job-candidate match ────────────────────────────────────────────────────
export interface MatchResult {
  candidate_id: number;
  job_id: number;
  match_score: number;
  decision: "strong_match" | "good_match" | "moderate_match" | "weak_match";
  matched_skills: string[];
  missing_skills: string[];
  rationale: string[];
}

export async function matchJobCandidate(payload: {
  candidate: {
    member_id: number;
    headline: string;
    skills: string[];
    location?: string;
  };
  job: {
    job_id: number;
    title: string;
    skills_required: string[];
    location?: string;
    seniority_level: string;
    description?: string;
  };
}): Promise<MatchResult> {
  const res = await api.post<ApiResponse<MatchResult>>("/ai/match", payload);
  return res.data.data;
}

// ── Outreach draft ─────────────────────────────────────────────────────────
export interface OutreachDraft {
  subject: string;
  message: string;
  tone: string;
  explanation: string[];
}

export async function generateOutreachDraft(payload: {
  recruiter_id: number;
  candidate: {
    member_id: number;
    headline: string;
    skills: string[];
    location?: string;
  };
  job: {
    job_id: number;
    title: string;
    skills_required: string[];
    location?: string;
    seniority_level: string;
    description?: string;
  };
  tone?: string;
}): Promise<OutreachDraft> {
  const res = await api.post<ApiResponse<OutreachDraft>>("/ai/outreach-draft", payload);
  return res.data.data;
}

// ── Agent workflow ─────────────────────────────────────────────────────────
export interface WorkflowStatus {
  trace_id: string;
  status: "queued" | "running" | "awaiting_approval" | "completed" | "rejected" | "failed";
  current_step: string;
  steps: { step_name: string; status: string; data?: object }[];
  final_result?: {
    parsed_profile?: ParsedProfile;
    match_result?: MatchResult;
    outreach_draft?: OutreachDraft;
  };
  approval_status?: string;
}

export async function submitAgentWorkflow(payload: {
  recruiter_id: number;
  workflow_type: string;
  candidate: {
    member_id: number;
    headline: string;
    skills: string[];
    location?: string;
    summary?: string;
    experiences?: string[];
    education?: string[];
  };
  job: {
    job_id: number;
    title: string;
    skills_required: string[];
    location?: string;
    seniority_level: string;
    description?: string;
  };
  require_human_approval?: boolean;
  idempotency_key?: string;
}): Promise<{ trace_id: string; status: string; message: string }> {
  const res = await api.post<ApiResponse<{ trace_id: string; status: string; message: string }>>(
    "/ai/agent/request",
    payload
  );
  return res.data.data;
}

export async function getAgentStatus(trace_id: string): Promise<WorkflowStatus> {
  const res = await api.get<ApiResponse<WorkflowStatus>>(`/ai/agent/status/${trace_id}`);
  return res.data.data;
}

export async function approveAgentOutput(payload: {
  trace_id: string;
  action: "approve" | "edit" | "reject";
  edited_message?: string;
}): Promise<{ trace_id: string; status: string; approval_status: string }> {
  const res = await api.post<ApiResponse<{ trace_id: string; status: string; approval_status: string }>>(
    "/ai/agent/approve",
    payload
  );
  return res.data.data;
}
