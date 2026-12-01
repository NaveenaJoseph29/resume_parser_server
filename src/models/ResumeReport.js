import mongoose from "mongoose";

const { Schema } = mongoose;

// A score from 0 to 100, as the parser clamps it.
const score = { type: Number, min: 0, max: 100, required: true };

// What is stored for each analysis.
//
// Deliberately NOT stored: the resume text and the job description. They are the
// candidate's personal data and the employer's content, and the analysis is fully
// captured by the scores and the findings below. Keeping them out also keeps the
// database small and avoids holding personal data nobody asked us to keep.
const resumeReportSchema = new Schema(
  {
    overall: score,

    scores: {
      Keywords: score,
      Skills: score,
      Experience: score,
      Sections: score,
      Format: score,
    },

    // Skills and terms from the job description that the resume shows.
    matched: { type: [String], default: [] },

    // Skills and terms the job asks for that the resume does not show.
    missing: { type: [String], default: [] },

    // Skills on the resume that the job does not ask for.
    extraSkills: { type: [String], default: [] },

    // Where the resume is already strong for this job.
    strengths: { type: [String], default: [] },

    // Immediate changes the candidate should make.
    weaknesses: { type: [String], default: [] },

    // Word count of the resume. A number only, not the text.
    words: { type: Number, min: 0, required: true },
  },
  {
    // Adds createdAt and updatedAt automatically.
    timestamps: true,
  }
);

// Lists are usually shown newest first.
resumeReportSchema.index({ createdAt: -1 });

export const ResumeReport = mongoose.model("ResumeReport", resumeReportSchema);
