export const RISK_WEIGHTS = {
  age50Plus: 3.0,
  hypertension: 1.5,
  physicalActivityRegular: -2.0,
  educationCollegeOrHigher: -1.8,
  depression: 1.5,
  diabetes: 1.5,
  tbi: 1.8,
  socialEngagementStrong: -1.5,
  smokingCurrent: 1.5,
  alcoholModerate: -0.5,
  alcoholHeavy: 1.5,
  hearingImpairment: 1.8,
  airPollutionHigh: 1.5,
  visionLoss: 1.0,
} as const;

export type IntakeFormData = {
  // Section A
  name: string;
  age: number | null;
  sex: string;
  education: string;
  occupation: string;

  // Section B
  dementiaMother: string;
  dementiaFather: string;
  otherRelativesDementia: string;

  // Section C
  hypertension: string;
  hypertensionNotes: string;
  diabetes: string;
  diabetesNotes: string;
  depression: string;
  depressionNotes: string;
  tbi: string;
  tbiNotes: string;
  hearingImpairment: string;
  hearingImpairmentNotes: string;
  visionLoss: string;
  visionLossNotes: string;
  dentalHealth: string;
  dentalHealthNotes: string;
  otherNeuro: string;
  otherNeuroNotes: string;

  // Section D
  physicalActivity: string;
  physicalActivityNotes: string;
  smoking: string;
  smokingNotes: string;
  alcohol: string;
  alcoholNotes: string;
  socialEngagement: string;
  socialEngagementNotes: string;

  // Section E
  airPollution: string;
  airPollutionNotes: string;
  occupationalHazards: string;
  occupationalHazardsNotes: string;

  // Section F
  subjectiveCognitiveComplaints: string;
  adls: string;
  iadls: string;

  // Section G
  currentMedications: string;
  cognitiveMeds: string;
};

export function calculateRiskScore(data: IntakeFormData) {
  let score = 0;
  const breakdown: Record<string, number> = {};

  const addFactor = (key: string, value: number) => {
    score += value;
    breakdown[key] = value;
  };

  if (data.age && data.age >= 50) {
    addFactor("age50Plus", RISK_WEIGHTS.age50Plus);
  }

  if (data.hypertension === "Yes") {
    addFactor("hypertension", RISK_WEIGHTS.hypertension);
  }

  if (data.physicalActivity === "Regular") {
    addFactor("physicalActivityRegular", RISK_WEIGHTS.physicalActivityRegular);
  }

  if (data.education === "College or higher") {
    addFactor("educationCollegeOrHigher", RISK_WEIGHTS.educationCollegeOrHigher);
  }

  if (data.depression === "Yes") {
    addFactor("depression", RISK_WEIGHTS.depression);
  }

  if (data.diabetes === "Yes") {
    addFactor("diabetes", RISK_WEIGHTS.diabetes);
  }

  if (data.tbi === "Yes") {
    addFactor("tbi", RISK_WEIGHTS.tbi);
  }

  if (data.socialEngagement === "Strong") {
    addFactor("socialEngagementStrong", RISK_WEIGHTS.socialEngagementStrong);
  }

  if (data.smoking === "Current") {
    addFactor("smokingCurrent", RISK_WEIGHTS.smokingCurrent);
  }

  if (data.alcohol === "Heavy") {
    addFactor("alcoholHeavy", RISK_WEIGHTS.alcoholHeavy);
  } else if (data.alcohol === "Moderate") {
    addFactor("alcoholModerate", RISK_WEIGHTS.alcoholModerate);
  }

  if (data.hearingImpairment === "Yes") {
    addFactor("hearingImpairment", RISK_WEIGHTS.hearingImpairment);
  }

  if (data.airPollution === "High") {
    addFactor("airPollutionHigh", RISK_WEIGHTS.airPollutionHigh);
  }

  if (data.visionLoss === "Yes") {
    addFactor("visionLoss", RISK_WEIGHTS.visionLoss);
  }

  return { totalScore: score, breakdown };
}
