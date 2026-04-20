from fastapi import APIRouter
from pydantic import BaseModel
import controllers.ai as ctrl

router = APIRouter()


# ── Schemas ────────────────────────────────────────────────────────────────────

class ScreeningRequest(BaseModel):
    job: dict
    applicants: list[dict]


class JobMatchRequest(BaseModel):
    profile: dict
    jobs: list[dict]


class ProfileReviewRequest(BaseModel):
    profile: dict


class ConnectionRecommendRequest(BaseModel):
    profile: dict
    candidates: list[dict]


class PostGenerateRequest(BaseModel):
    topic: str
    profile: dict


# ── Routes ─────────────────────────────────────────────────────────────────────

@router.post("/applicant-screening")
async def applicant_screening(body: ScreeningRequest):
    data = await ctrl.screen_applicants(body.job, body.applicants)
    return {"success": True, "data": data}


@router.post("/job-match")
async def job_match(body: JobMatchRequest):
    data = await ctrl.match_jobs(body.profile, body.jobs)
    return {"success": True, "data": data}


@router.post("/profile-review")
async def profile_review(body: ProfileReviewRequest):
    data = await ctrl.review_profile(body.profile)
    return {"success": True, "data": data}


@router.post("/connection-recommend")
async def connection_recommend(body: ConnectionRecommendRequest):
    data = await ctrl.recommend_connections(body.profile, body.candidates)
    return {"success": True, "data": data}


@router.post("/post-generate")
async def post_generate(body: PostGenerateRequest):
    data = await ctrl.generate_post(body.topic, body.profile)
    return {"success": True, "data": data}
