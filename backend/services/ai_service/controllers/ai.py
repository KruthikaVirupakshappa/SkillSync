import os
import json
import re
from anthropic import AsyncAnthropic

MODEL = "claude-haiku-4-5-20251001"


def _get_client() -> AsyncAnthropic | None:
    key = os.getenv("ANTHROPIC_API_KEY", "").strip()
    return AsyncAnthropic(api_key=key) if key else None


def _extract_json(text: str) -> dict:
    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        raise ValueError("No JSON found in AI response")
    return json.loads(match.group())


# ── Applicant Screening ────────────────────────────────────────────────────────
# Returns candidates shaped to match the frontend AICandidate type:
#   id, name, headline, score, topSkills, missingSkills, reasoning, outreachDraft

async def screen_applicants(job: dict, applicants: list[dict]) -> dict:
    client = _get_client()
    if not client or not applicants:
        return _mock_screening(job, applicants)

    prompt = f"""You are an expert technical recruiter. Analyze these applicants for the job and produce a ranked shortlist.

JOB:
{json.dumps(job, indent=2)}

APPLICANTS:
{json.dumps(applicants, indent=2)}

Return ONLY a valid JSON object — no markdown, no explanation:
{{
  "candidates": [
    {{
      "id": "<member_id as string>",
      "name": "<candidate name or 'Candidate #<member_id>' if unknown>",
      "headline": "<their headline or a generated one based on their skills>",
      "score": <integer 0-100 fit score>,
      "topSkills": ["<matching skill>", "<matching skill>"],
      "missingSkills": ["<gap skill>"],
      "reasoning": "<2-3 sentence explanation of why they fit or don't fit>",
      "outreachDraft": "<a short 2-3 sentence personalised outreach message to send this candidate>"
    }}
  ],
  "overall_analysis": "<1-2 sentence summary of the candidate pool>"
}}

Rank candidates from best to worst fit. Include ALL applicants."""

    message = await client.messages.create(
        model=MODEL,
        max_tokens=2048,
        messages=[{"role": "user", "content": prompt}],
    )
    return _extract_json(message.content[0].text)


def _mock_screening(job: dict, applicants: list[dict]) -> dict:
    job_title = job.get("title", "this role")
    candidates = []
    for i, app in enumerate(applicants):
        mid = app.get("member_id", i + 1)
        name = app.get("name") or f"Candidate #{mid}"
        headline = app.get("headline") or "Software Engineer"
        score = max(90 - i * 12, 40)
        candidates.append({
            "id": str(mid),
            "name": name,
            "headline": headline,
            "score": score,
            "topSkills": app.get("skills", ["Python", "Communication"])[:3] or ["Python", "Communication"],
            "missingSkills": [] if i == 0 else ["Domain experience"],
            "reasoning": (
                f"{name} is a {'strong' if score >= 70 else 'potential'} match for {job_title}. "
                "Their background aligns with the core requirements. "
                + ("Top candidate in this pool." if i == 0 else "Some gaps to discuss in interview.")
            ),
            "outreachDraft": (
                f"Hi {name.split()[0]}, I came across your profile and think you'd be a great fit for our {job_title} role. "
                "Would you be open to a quick call to learn more? Looking forward to connecting!"
            ),
        })
    return {
        "candidates": candidates,
        "overall_analysis": (
            "Demo mode — configure ANTHROPIC_API_KEY for real AI-powered screening. "
            f"Showing {len(candidates)} applicants with illustrative rankings."
        ),
    }


# ── Job Matching ───────────────────────────────────────────────────────────────

async def match_jobs(profile: dict, jobs: list[dict]) -> dict:
    client = _get_client()
    if not client or not jobs:
        return _mock_job_match(profile, jobs)

    prompt = f"""You are a career advisor AI. Match this candidate's profile to the best open jobs.

CANDIDATE PROFILE:
{json.dumps(profile, indent=2)}

AVAILABLE JOBS (top 20):
{json.dumps(jobs[:20], indent=2)}

Return ONLY a JSON object — no markdown, no explanation:
{{
  "matched_jobs": [
    {{
      "job_id": <integer>,
      "score": <integer 0-100>,
      "match_level": "<excellent|good|fair>",
      "reason": "<1-2 sentences why this job fits the candidate>"
    }}
  ],
  "career_tip": "<1 actionable career tip based on this candidate's profile and the job market>"
}}

Include the top 5 matches sorted by score descending."""

    message = await client.messages.create(
        model=MODEL,
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )
    return _extract_json(message.content[0].text)


def _mock_job_match(profile: dict, jobs: list[dict]) -> dict:
    top = jobs[:5]
    return {
        "matched_jobs": [
            {
                "job_id": j.get("job_id", i + 1),
                "score": max(88 - i * 8, 50),
                "match_level": "excellent" if i == 0 else ("good" if i < 3 else "fair"),
                "reason": "Your skills and experience align well with the requirements of this position.",
            }
            for i, j in enumerate(top)
        ],
        "career_tip": "Configure ANTHROPIC_API_KEY for personalised AI career advice.",
    }


# ── Profile Review ─────────────────────────────────────────────────────────────

async def review_profile(profile: dict) -> dict:
    client = _get_client()
    if not client:
        return _mock_profile_review(profile)

    prompt = f"""You are a LinkedIn profile optimization expert. Review this profile and give specific, actionable suggestions.

PROFILE:
{json.dumps(profile, indent=2)}

Return ONLY a JSON object — no markdown, no explanation:
{{
  "headline_suggestion": "<improved headline, max 120 chars>",
  "summary_suggestion": "<improved 3-4 sentence summary>",
  "skills_to_add": ["<skill1>", "<skill2>", "<skill3>"],
  "overall_score": <integer 0-100>,
  "tips": ["<tip1>", "<tip2>", "<tip3>"]
}}"""

    message = await client.messages.create(
        model=MODEL,
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )
    return _extract_json(message.content[0].text)


def _mock_profile_review(profile: dict) -> dict:
    name = f"{profile.get('first_name', '')} {profile.get('last_name', '')}".strip()
    return {
        "headline_suggestion": f"{name} | Software Engineer | Building scalable distributed systems",
        "summary_suggestion": (
            "Passionate software engineer with experience building reliable, scalable systems. "
            "Skilled in backend development, cloud infrastructure, and cross-functional collaboration."
        ),
        "skills_to_add": ["Docker", "Kubernetes", "System Design"],
        "overall_score": 62,
        "tips": [
            "Add quantified achievements to your experience entries (e.g. 'reduced latency by 40%')",
            "Include 5–10 relevant skills to improve visibility in recruiter searches",
            "Write a compelling summary that highlights your unique value proposition",
        ],
    }


# ── Connection Recommender ─────────────────────────────────────────────────────

async def recommend_connections(profile: dict, candidates: list[dict]) -> dict:
    client = _get_client()
    if not client or not candidates:
        return _mock_connection_recommend(profile, candidates)

    prompt = f"""You are a professional networking advisor. Suggest the best people for this user to connect with.

USER PROFILE:
{json.dumps(profile, indent=2)}

POTENTIAL CONNECTIONS (up to 20):
{json.dumps(candidates[:20], indent=2)}

Return ONLY a valid JSON object — no markdown, no explanation:
{{
  "recommendations": [
    {{
      "member_id": <integer>,
      "reason": "<1-2 sentences explaining why they should connect>",
      "shared_interests": ["<shared skill or interest>"]
    }}
  ]
}}

Return the top 5 most relevant people to connect with, sorted by relevance."""

    message = await client.messages.create(
        model=MODEL,
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )
    return _extract_json(message.content[0].text)


def _mock_connection_recommend(profile: dict, candidates: list[dict]) -> dict:
    top = candidates[:5]
    return {
        "recommendations": [
            {
                "member_id": c.get("member_id", i + 1),
                "reason": "You share similar skills and work in the same industry. Connecting could open up collaboration opportunities.",
                "shared_interests": c.get("skills", ["Software Engineering"])[:2],
            }
            for i, c in enumerate(top)
        ]
    }


# ── Post Generator ─────────────────────────────────────────────────────────────

async def generate_post(topic: str, profile: dict) -> dict:
    client = _get_client()
    if not client:
        return _mock_post_generate(topic)

    prompt = f"""You are a professional LinkedIn content writer. Write an engaging LinkedIn post for this user.

USER PROFILE (for context and personalisation):
Name: {profile.get('first_name', '')} {profile.get('last_name', '')}
Headline: {profile.get('headline', '')}
Skills: {', '.join((profile.get('skills') or [])[:8])}

POST TOPIC: {topic}

Write a professional, engaging LinkedIn post. Guidelines:
- 150-250 words
- Conversational but professional tone
- Include 1-2 relevant emojis naturally
- End with a question or call to action to drive engagement
- Do NOT use hashtags

Return ONLY a JSON object — no markdown:
{{
  "post": "<the full post text>",
  "hook": "<a 1-sentence alternative opening line the user could swap in>"
}}"""

    message = await client.messages.create(
        model=MODEL,
        max_tokens=512,
        messages=[{"role": "user", "content": prompt}],
    )
    return _extract_json(message.content[0].text)


def _mock_post_generate(topic: str) -> dict:
    return {
        "post": (
            f"I've been thinking a lot about {topic} lately, and I wanted to share some thoughts. 💡\n\n"
            "In today's fast-paced industry, staying ahead means continuously learning and adapting. "
            "Over the past few months, I've seen firsthand how the right mindset and the right tools "
            "can make all the difference — not just for individual contributors, but for entire teams.\n\n"
            "The biggest lesson? Consistency beats intensity every time. Small, deliberate improvements "
            "compound into massive results over time.\n\n"
            "What's one thing you've changed recently that made a big impact on your work? I'd love to hear."
        ),
        "hook": f"Here's what {topic} taught me that no one talks about.",
    }
