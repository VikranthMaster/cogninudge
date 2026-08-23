"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Profile } from "@/types/database";
import { submitIntakeForm } from "@/lib/actions/intake";
import { IntakeFormData } from "@/lib/risk-scoring";
import toast from "react-hot-toast";

const SECTIONS = [
  "Patient Information",
  "Family History",
  "Medical Conditions",
  "Lifestyle & Social Factors",
  "Environmental Factors",
  "Cognitive & Functional Status",
  "Medications",
];

export function IntakeWizard({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();

  const [formData, setFormData] = useState<IntakeFormData>({
    name: profile.full_name || "",
    age: profile.age || null,
    sex: profile.gender || "",
    education: "",
    occupation: profile.occupation || "",

    dementiaMother: "",
    dementiaFather: "",
    otherRelativesDementia: "",

    hypertension: "",
    hypertensionNotes: "",
    diabetes: "",
    diabetesNotes: "",
    depression: "",
    depressionNotes: "",
    tbi: "",
    tbiNotes: "",
    hearingImpairment: "",
    hearingImpairmentNotes: "",
    visionLoss: "",
    visionLossNotes: "",
    dentalHealth: "",
    dentalHealthNotes: "",
    otherNeuro: "",
    otherNeuroNotes: "",

    physicalActivity: "",
    physicalActivityNotes: "",
    smoking: "",
    smokingNotes: "",
    alcohol: "",
    alcoholNotes: "",
    socialEngagement: "",
    socialEngagementNotes: "",

    airPollution: "",
    airPollutionNotes: "",
    occupationalHazards: "",
    occupationalHazardsNotes: "",

    subjectiveCognitiveComplaints: "",
    adls: "",
    iadls: "",

    currentMedications: "",
    cognitiveMeds: "",
  });

  const updateField = (field: keyof IntakeFormData, value: string | number | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => setStep((s) => Math.min(SECTIONS.length - 1, s + 1));
  const handlePrev = () => setStep((s) => Math.max(0, s - 1));

  const handleSubmit = () => {
    startTransition(async () => {
      const result = await submitIntakeForm(formData);
      if (result.error) {
        toast.error("Failed to save intake form: " + result.error);
      } else {
        toast.success("Intake form completed!");
        router.push("/");
      }
    });
  };

  // Helper components for inputs
  const RadioGroup = ({ label, field, options }: { label: string, field: keyof IntakeFormData, options: string[] }) => (
    <div className="mb-4">
      <label className="block text-sm font-semibold mb-2">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <label key={opt} className="flex items-center gap-1.5 bg-faint border border-border px-3 py-1.5 rounded-lg cursor-pointer hover:bg-gray-100">
            <input
              type="radio"
              checked={formData[field] === opt}
              onChange={() => updateField(field, opt)}
              className="accent-brand"
            />
            <span className="text-sm">{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const ConditionRow = ({ label, field, notesField }: { label: string, field: keyof IntakeFormData, notesField: keyof IntakeFormData }) => (
    <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
      <RadioGroup label={label} field={field} options={["Yes", "No"]} />
      {formData[field] === "Yes" && (
        <div className="mt-2">
          <label className="block text-xs font-medium text-muted mb-1">Notes (age of onset, treatment, etc.)</label>
          <textarea
            className="w-full text-sm rounded-md border-border p-2 min-h-[60px]"
            value={formData[notesField] as string}
            onChange={(e) => updateField(notesField, e.target.value)}
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 pb-24">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Intake Assessment</h1>
        <div className="flex items-center justify-between text-sm text-muted">
          <span>Step {step + 1} of {SECTIONS.length}</span>
          <span className="font-medium text-brand">{SECTIONS[step]}</span>
        </div>
        <div className="w-full bg-border h-1.5 rounded-full mt-3 overflow-hidden">
          <div
            className="bg-brand h-full transition-all duration-300"
            style={{ width: `${((step + 1) / SECTIONS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border p-4 sm:p-6 min-h-[400px]">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold mb-4">Section A: Patient Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Name</label>
                <input className="w-full text-sm rounded-md border-border p-2 bg-gray-50 text-gray-500 cursor-not-allowed" readOnly value={formData.name} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Age</label>
                <input className="w-full text-sm rounded-md border-border p-2 bg-gray-50 text-gray-500 cursor-not-allowed" readOnly value={formData.age || ""} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Sex</label>
                <input className="w-full text-sm rounded-md border-border p-2 bg-gray-50 text-gray-500 cursor-not-allowed" readOnly value={formData.sex} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Occupation</label>
                <input className="w-full text-sm rounded-md border-border p-2 bg-gray-50 text-gray-500 cursor-not-allowed" readOnly value={formData.occupation} />
              </div>
            </div>
            <p className="text-xs text-muted mb-4">
              Basic information is pre-filled from your profile. <a href="/profile" className="text-brand underline">Edit profile</a> if incorrect.
            </p>
            <div className="border-t pt-4">
              <RadioGroup label="Education Level" field="education" options={["No college", "College or higher"]} />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-2">
            <h2 className="text-lg font-bold mb-4">Section B: Family History</h2>
            <RadioGroup label="Dementia in Mother" field="dementiaMother" options={["Yes", "No", "Unknown"]} />
            <RadioGroup label="Dementia in Father" field="dementiaFather" options={["Yes", "No", "Unknown"]} />
            <div>
              <label className="block text-sm font-semibold mb-1">Other relatives with dementia (notes)</label>
              <textarea
                className="w-full text-sm rounded-md border-border p-2 min-h-[80px]"
                value={formData.otherRelativesDementia}
                onChange={(e) => updateField("otherRelativesDementia", e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-1">
            <h2 className="text-lg font-bold mb-4">Section C: Medical Conditions</h2>
            <ConditionRow label="Hypertension" field="hypertension" notesField="hypertensionNotes" />
            <ConditionRow label="Diabetes" field="diabetes" notesField="diabetesNotes" />
            <ConditionRow label="Depression" field="depression" notesField="depressionNotes" />
            <ConditionRow label="Traumatic Brain Injury (TBI)" field="tbi" notesField="tbiNotes" />
            <p className="-mt-2 mb-4 ml-4 text-xs text-muted leading-relaxed max-w-lg">
              (A traumatic brain injury (TBI) happens when a sudden bump, blow, jolt, or
              piercing object damages the brain. Severity ranges from mild (concussions) to
              severe (prolonged unconsciousness or coma), impacting physical movement,
              cognitive processing, and emotional regulation.)
            </p>
            <ConditionRow label="Hearing Impairment" field="hearingImpairment" notesField="hearingImpairmentNotes" />
            <ConditionRow label="Vision Loss" field="visionLoss" notesField="visionLossNotes" />
            <ConditionRow label="Dental Health (gum disease, tooth loss, chronic oral infection)" field="dentalHealth" notesField="dentalHealthNotes" />
            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Other Neurological/Psychiatric Disorders" field="otherNeuro" options={["Yes", "No"]} />
              <div className="mt-2">
                <label className="block text-xs font-medium text-muted mb-1">Notes (specify condition, age of onset, treatment, etc.)</label>
                <textarea
                  className="w-full text-sm rounded-md border-border p-2 min-h-[60px]"
                  value={formData.otherNeuroNotes as string}
                  onChange={(e) => updateField("otherNeuroNotes", e.target.value)}
                  placeholder="Please describe any neurological or psychiatric conditions..."
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-1">
            <h2 className="text-lg font-bold mb-4">Section D: Lifestyle & Social Factors</h2>
            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Physical Activity" field="physicalActivity" options={["Regular", "Occasional", "None"]} />
              <label className="block text-xs font-medium text-muted mb-1 mt-2">Notes</label>
              <textarea className="w-full text-sm rounded-md border-border p-2 min-h-[60px]" value={formData.physicalActivityNotes} onChange={(e) => updateField("physicalActivityNotes", e.target.value)} />
            </div>

            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Smoking" field="smoking" options={["Current", "Former", "Never"]} />
              <label className="block text-xs font-medium text-muted mb-1 mt-2">Notes</label>
              <textarea className="w-full text-sm rounded-md border-border p-2 min-h-[60px]" value={formData.smokingNotes} onChange={(e) => updateField("smokingNotes", e.target.value)} />
            </div>

            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Alcohol Use" field="alcohol" options={["None", "Moderate", "Heavy"]} />
              <label className="block text-xs font-medium text-muted mb-1 mt-2">Notes</label>
              <textarea className="w-full text-sm rounded-md border-border p-2 min-h-[60px]" value={formData.alcoholNotes} onChange={(e) => updateField("alcoholNotes", e.target.value)} />
            </div>

            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Social Engagement" field="socialEngagement" options={["Strong", "Moderate", "Limited"]} />
              <label className="block text-xs font-medium text-muted mb-1 mt-2">Notes</label>
              <textarea className="w-full text-sm rounded-md border-border p-2 min-h-[60px]" value={formData.socialEngagementNotes} onChange={(e) => updateField("socialEngagementNotes", e.target.value)} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-1">
            <h2 className="text-lg font-bold mb-4">Section E: Environmental Factors</h2>
            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Air Pollution Exposure (PM2.5)" field="airPollution" options={["High", "Moderate", "Low"]} />
              <label className="block text-xs font-medium text-muted mb-1 mt-2">Notes</label>
              <textarea className="w-full text-sm rounded-md border-border p-2 min-h-[60px]" value={formData.airPollutionNotes} onChange={(e) => updateField("airPollutionNotes", e.target.value)} />
            </div>

            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Occupational Hazards" field="occupationalHazards" options={["Yes", "No"]} />
              <label className="block text-xs font-medium text-muted mb-1 mt-2">Notes</label>
              <textarea className="w-full text-sm rounded-md border-border p-2 min-h-[60px]" value={formData.occupationalHazardsNotes} onChange={(e) => updateField("occupationalHazardsNotes", e.target.value)} />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-1">
            <h2 className="text-lg font-bold mb-4">Section F: Cognitive & Functional Status</h2>
            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Subjective Cognitive Complaints" field="subjectiveCognitiveComplaints" options={["Yes", "No"]} />
            </div>
            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Activities of Daily Living (ADLs)" field="adls" options={["Independent", "Needs Assistance"]} />
            </div>
            <div className="mb-4 p-4 border border-border rounded-lg bg-faint">
              <RadioGroup label="Instrumental ADLs (finances, medications, transport)" field="iadls" options={["Independent", "Needs Assistance"]} />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold mb-4">Section G: Medications</h2>
            <div>
              <label className="block text-sm font-semibold mb-1">Current Medications (List all)</label>
              <textarea
                className="w-full text-sm rounded-md border-border p-2 min-h-[100px]"
                value={formData.currentMedications}
                onChange={(e) => updateField("currentMedications", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Cognitive/Psychiatric Medications</label>
              <textarea
                className="w-full text-sm rounded-md border-border p-2 min-h-[100px]"
                value={formData.cognitiveMeds}
                onChange={(e) => updateField("cognitiveMeds", e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-border flex justify-between items-center max-w-2xl mx-auto shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
        <Button variant="secondary" onClick={handlePrev} disabled={step === 0 || isPending}>
          Back
        </Button>
        {step < SECTIONS.length - 1 ? (
          <Button onClick={handleNext}>
            Next Section
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Submitting..." : "Submit Form"}
          </Button>
        )}
      </div>
    </div>
  );
}
