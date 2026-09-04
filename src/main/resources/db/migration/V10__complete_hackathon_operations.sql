ALTER TABLE hackathon_configs ADD COLUMN results_published_at TIMESTAMPTZ;
ALTER TABLE hackathon_projects ADD COLUMN mentor_staff_id UUID REFERENCES competition_staff(id);
CREATE INDEX idx_hackathon_projects_mentor ON hackathon_projects(mentor_staff_id);
