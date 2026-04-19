import { ArrowLeft, Download, Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { addApplicationNote, getApplication, getApplicationsByJob, updateApplicationStatus } from "../../api/applications";
import { getJob } from "../../api/jobs";
import { getMember } from "../../api/members";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Textarea } from "../../components/ui/Input";
import { CardSkeleton } from "../../components/ui/Skeleton";
import type { Application, ApplicationStatus } from "../../types/application";
import type { Job } from "../../types/job";
import type { MemberProfile } from "../../types/member";
import { getStatusColor } from "../../utils/getStatusColor";

const statuses: ApplicationStatus[] = ["submitted", "reviewing", "interview", "offer", "rejected", "withdrawn"];

export function ApplicantReviewPage() {
  const { job_id } = useParams();
  const [job, setJob] = useState<Job | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [selected, setSelected] = useState<Application | null>(null);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!job_id) return;
    void Promise.all([getJob(Number(job_id)), getApplicationsByJob(Number(job_id))]).then(([jobData, appData]) => {
      setJob(jobData);
      setApplications(appData.applications);
      setSelected(appData.applications[0] ?? null);
    });
  }, [job_id]);

  useEffect(() => {
    if (!selected) return;
    void Promise.all([getApplication(selected.application_id), getMember(selected.member_id)]).then(([detail, member]) => {
      setSelected(detail);
      setProfile(member);
    });
  }, [selected?.application_id]);

  if (!job) {
    return (
      <div className="space-y-3">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  const filtered = applications.filter((application) =>
    `${application.member_id} ${application.job_title}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="space-y-4">
      <Link to="/recruiter/jobs" className="inline-flex items-center gap-2 text-sm">
        <ArrowLeft className="h-4 w-4" />
        Back to My Jobs
      </Link>
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{job.title}</h1>
            <p className="text-sm text-text-secondary">{applications.length} applicants</p>
          </div>
          <Badge className={getStatusColor(job.status ?? "open")}>{job.status ?? "open"}</Badge>
        </div>
      </Card>
      <div className="grid gap-0 overflow-hidden rounded-card border bg-white lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="border-r p-4">
          <Input value={search} onChange={(event) => setSearch(event.target.value)} className="border-0 bg-[#eef3f8]" placeholder="Search applicants" />
          <div className="mt-4 flex flex-wrap gap-2">
            {statuses.map((status) => (
              <Badge key={status} className="bg-hover text-text-secondary">
                {status}
              </Badge>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {filtered.map((application) => (
              <button
                key={application.application_id}
                onClick={() => setSelected(application)}
                className={`w-full rounded-card border-l-4 px-3 py-3 text-left hover:bg-hover ${
                  selected?.application_id === application.application_id ? "border-l-brand bg-brand-light" : "border-l-transparent"
                }`}
              >
                <p className="font-semibold">Member #{application.member_id}</p>
                <p className="text-sm text-text-secondary">{application.status}</p>
              </button>
            ))}
          </div>
        </div>
        <div className="p-6">
          {!selected || !profile ? (
            <div className="flex min-h-[360px] items-center justify-center text-text-secondary">Select an applicant</div>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">
                  {profile.first_name} {profile.last_name}
                </h2>
                <p className="text-sm text-text-secondary">{profile.headline}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {selected.member_id}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {profile.phone || "No phone"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-sm font-semibold">Application status:</label>
                <select
                  className="linkedin-input w-52"
                  value={selected.status}
                  onChange={(event) => {
                    const next = event.target.value as ApplicationStatus;
                    void updateApplicationStatus(selected.application_id, next).then(() => {
                      toast.success("Application status updated");
                      setSelected((current) => (current ? { ...current, status: next } : current));
                    });
                  }}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Resume</h3>
                  <a href={selected.resume_url ?? "#"} className="inline-flex items-center gap-1 text-sm">
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                </div>
                <div className="mt-3 max-h-[300px] overflow-y-auto rounded-input border bg-hover p-4 font-mono text-sm">
                  {selected.resume_url || "Resume URL not provided in this application."}
                </div>
              </Card>
              <div>
                <h3 className="mb-3 font-semibold">Recruiter notes</h3>
                <div className="space-y-2">
                  {(selected.notes ?? []).map((item) => (
                    <Card key={item.id} className="p-4">
                      <p className="text-sm text-text-secondary">{item.note_text}</p>
                    </Card>
                  ))}
                </div>
                <div className="mt-3 flex gap-3">
                  <Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add note" />
                  <Button
                    onClick={() =>
                      void addApplicationNote(selected.application_id, job.recruiter_id ?? 0, note).then(() => {
                        toast.success("Note added");
                        setNote("");
                      })
                    }
                  >
                    Add note
                  </Button>
                </div>
              </div>
              <Button variant="secondary">Run AI Analysis for this job</Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
