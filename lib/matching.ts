import { ABUJA_ZONES } from "./constants/abuja";

export type Gender = "MALE" | "FEMALE" | "NON_BINARY" | "PREFER_NOT_TO_SAY";
export type GenderPreference = "ANY" | "MALE_ONLY" | "FEMALE_ONLY" | "SAME_GENDER";
export type OccupationType = "STUDENT" | "NYSC" | "NINE_TO_FIVE" | "REMOTE" | "SELF_EMPLOYED";
export type MoveInTimeline = "IMMEDIATE" | "WITHIN_1_MONTH" | "WITHIN_3_MONTHS" | "FLEXIBLE";
export type SleepSchedule = "EARLY_BIRD" | "BALANCED" | "NIGHT_OWL";
export type GuestPolicy = "NO_GUESTS" | "OCCASIONAL" | "FREQUENT" | "OVERNIGHT_OK";
export type SmokingHabit = "NON_SMOKER" | "OUTSIDE_ONLY" | "REGULAR";
export type DrinkingHabit = "NEVER" | "SOCIAL" | "REGULAR";
export type Religion = "ISLAM" | "CHRISTIANITY" | "TRADITIONAL" | "OTHER" | "PREFER_NOT_TO_SAY";
export type ReligiousPreference = "OPEN_TO_ALL" | "SAME_FAITH_ONLY" | "DO_NOT_MIND";

export interface MatchableProfile {
  id?: string;
  userId?: string;
  city: string;
  primaryDistrict: string;
  preferredDistricts?: string[];
  budgetMin: number; // in NGN
  budgetMax: number; // in NGN
  moveInTimeline: MoveInTimeline;
  age?: number | null;
  gender: Gender;
  genderPreference: GenderPreference;
  religion?: Religion;
  religiousPreference?: ReligiousPreference;
  occupation: OccupationType;
  cleanliness: number; // 1 to 5
  sleepSchedule: SleepSchedule;
  workFromHomeDays: number; // 0 to 5
  guestPolicy: GuestPolicy;
  smokingHabit: SmokingHabit;
  acceptsSmokers: boolean;
  drinkingHabit: DrinkingHabit;
  noiseTolerance: number; // 1 to 5
  hasPets: boolean;
  acceptsPets: boolean;
  hobbies: string[];
}

export interface CompatibilityResult {
  isCompatible: boolean;
  dealbreakerReason?: string;
  overallScore: number; // 0 to 100
  subScores: {
    budgetAlignment: number; // 0 to 100 (Weight: 35%)
    cleanlinessLifestyle: number; // 0 to 100 (Weight: 25%)
    scheduleAlignment: number; // 0 to 100 (Weight: 20%)
    socialHabits: number; // 0 to 100 (Weight: 20%)
  };
  sharedHobbies: string[];
  topReasons: string[];
  tradeoffs: string[];
}

const TIMELINE_MAP: Record<MoveInTimeline, number> = {
  IMMEDIATE: 0,
  WITHIN_1_MONTH: 1,
  WITHIN_3_MONTHS: 2,
  FLEXIBLE: -1
};

const SLEEP_MAP: Record<SleepSchedule, number> = {
  EARLY_BIRD: 0.0,
  BALANCED: 0.5,
  NIGHT_OWL: 1.0
};

const GUEST_MAP: Record<GuestPolicy, number> = {
  NO_GUESTS: 0,
  OCCASIONAL: 1,
  FREQUENT: 2,
  OVERNIGHT_OK: 3
};

const SMOKING_MAP: Record<SmokingHabit, number> = {
  NON_SMOKER: 0,
  OUTSIDE_ONLY: 1,
  REGULAR: 2
};

const DRINKING_MAP: Record<DrinkingHabit, number> = {
  NEVER: 0,
  SOCIAL: 1,
  REGULAR: 2
};

function acceptsGender(pref: GenderPreference, myGender: Gender, candidateGender: Gender): boolean {
  if (pref === "ANY") return true;
  if (pref === "MALE_ONLY") return candidateGender === "MALE";
  if (pref === "FEMALE_ONLY") return candidateGender === "FEMALE";
  if (pref === "SAME_GENDER") return myGender === candidateGender;
  return true;
}

function findAbujaZone(districtName: string): string | null {
  const norm = districtName.toLowerCase();
  for (const [zone, list] of Object.entries(ABUJA_ZONES)) {
    if (list.some((d) => norm.includes(d.toLowerCase()) || d.toLowerCase().includes(norm))) {
      return zone;
    }
  }
  return null;
}

export function evaluateHardConstraints(
  a: MatchableProfile,
  b: MatchableProfile
): { passed: boolean; reason?: string } {
  // 1. City constraint
  if (a.city.trim().toLowerCase() !== b.city.trim().toLowerCase()) {
    return { passed: false, reason: "Different search cities" };
  }

  // 2. Mutual Gender Preference
  if (!acceptsGender(a.genderPreference, a.gender, b.gender)) {
    return { passed: false, reason: "Does not meet candidate gender preference" };
  }
  if (!acceptsGender(b.genderPreference, b.gender, a.gender)) {
    return { passed: false, reason: "Candidate does not meet your gender preference" };
  }

  // 2b. Mutual Religious Preference Dealbreaker
  if (
    a.religiousPreference === "SAME_FAITH_ONLY" &&
    a.religion &&
    a.religion !== "PREFER_NOT_TO_SAY" &&
    b.religion &&
    b.religion !== a.religion
  ) {
    return { passed: false, reason: "Religious faith requirement mismatch" };
  }
  if (
    b.religiousPreference === "SAME_FAITH_ONLY" &&
    b.religion &&
    b.religion !== "PREFER_NOT_TO_SAY" &&
    a.religion &&
    a.religion !== b.religion
  ) {
    return { passed: false, reason: "Candidate requires flatmate of same religious faith" };
  }

  // 3. Smoking Dealbreaker
  if (!a.acceptsSmokers && b.smokingHabit !== "NON_SMOKER") {
    return { passed: false, reason: "Smoking preference mismatch" };
  }
  if (!b.acceptsSmokers && a.smokingHabit !== "NON_SMOKER") {
    return { passed: false, reason: "Smoking preference mismatch" };
  }

  // 4. Pets Dealbreaker
  if (a.hasPets && !b.acceptsPets) {
    return { passed: false, reason: "Pet policy mismatch" };
  }
  if (b.hasPets && !a.acceptsPets) {
    return { passed: false, reason: "Pet policy mismatch" };
  }

  // 5. Extreme Budget Gap Guard
  const overlap = Math.min(a.budgetMax, b.budgetMax) - Math.max(a.budgetMin, b.budgetMin);
  if (overlap < 0) {
    const gap = Math.max(a.budgetMin, b.budgetMin) - Math.min(a.budgetMax, b.budgetMax);
    const maxBudget = Math.max(a.budgetMax, b.budgetMax, 1);
    const gapRatio = gap / maxBudget;
    if (gapRatio > 0.35) {
      return { passed: false, reason: "Rent budget gap exceeds 35% with zero overlap" };
    }
  }

  return { passed: true };
}

export function calculateCompatibility(
  a: MatchableProfile,
  b: MatchableProfile
): CompatibilityResult {
  const hardCheck = evaluateHardConstraints(a, b);
  if (!hardCheck.passed) {
    return {
      isCompatible: false,
      dealbreakerReason: hardCheck.reason,
      overallScore: 0,
      subScores: {
        budgetAlignment: 0,
        cleanlinessLifestyle: 0,
        scheduleAlignment: 0,
        socialHabits: 0
      },
      sharedHobbies: [],
      topReasons: [],
      tradeoffs: [hardCheck.reason ?? "Dealbreaker constraint failed"]
    };
  }

  // ==========================================
  // Category 1: Budget & District Alignment (35%)
  // ==========================================
  // A. Budget overlap (Jaccard) & Midpoint proximity
  const aMin = Math.min(a.budgetMin, a.budgetMax);
  const aMax = Math.max(a.budgetMin, a.budgetMax);
  const bMin = Math.min(b.budgetMin, b.budgetMax);
  const bMax = Math.max(b.budgetMin, b.budgetMax);

  const overlapSpan = Math.max(0, Math.min(aMax, bMax) - Math.max(aMin, bMin));
  const unionSpan = Math.max(1, Math.max(aMax, bMax) - Math.min(aMin, bMin));
  const budgetJaccard = overlapSpan / unionSpan;

  const muA = (aMin + aMax) / 2;
  const muB = (bMin + bMax) / 2;
  const midDiff = Math.abs(muA - muB);
  const midBase = Math.max(muA, muB, 1);
  const budgetMidProximity = Math.max(0, 1 - midDiff / midBase);

  const bScore = 0.60 * budgetJaccard + 0.40 * budgetMidProximity;

  // B. District Alignment
  let dScore = 0.20;
  const aPref = (a.preferredDistricts || []).map((d) => d.toLowerCase());
  const bPref = (b.preferredDistricts || []).map((d) => d.toLowerCase());
  const aPri = a.primaryDistrict.toLowerCase();
  const bPri = b.primaryDistrict.toLowerCase();

  if (aPri === bPri) {
    dScore = 1.0;
  } else if (aPref.includes(bPri) || bPref.includes(aPri)) {
    dScore = 0.85;
  } else if (aPref.some((d) => bPref.includes(d))) {
    dScore = 0.65;
  } else {
    const zoneA = findAbujaZone(a.primaryDistrict);
    const zoneB = findAbujaZone(b.primaryDistrict);
    if (zoneA && zoneB && zoneA === zoneB) {
      dScore = 0.50;
    }
  }

  // C. Move-in Timeline
  let tScore = 0.70;
  if (a.moveInTimeline === "FLEXIBLE" || b.moveInTimeline === "FLEXIBLE") {
    tScore = 0.85;
  } else {
    const diff = Math.abs(TIMELINE_MAP[a.moveInTimeline] - TIMELINE_MAP[b.moveInTimeline]);
    tScore = Math.max(0, 1 - diff / 2);
  }

  const sBudget = Math.min(1, Math.max(0, 0.60 * bScore + 0.25 * dScore + 0.15 * tScore));

  // ==========================================
  // Category 2: Cleanliness & Lifestyle (25%)
  // ==========================================
  const dCleanliness = Math.abs(a.cleanliness - b.cleanliness) / 4;
  const dSmoking = Math.abs(SMOKING_MAP[a.smokingHabit] - SMOKING_MAP[b.smokingHabit]) / 2;
  const dDrinking = Math.abs(DRINKING_MAP[a.drinkingHabit] - DRINKING_MAP[b.drinkingHabit]) / 2;

  const lifestyleDistance = Math.sqrt(
    0.60 * Math.pow(dCleanliness, 2) +
    0.25 * Math.pow(dSmoking, 2) +
    0.15 * Math.pow(dDrinking, 2)
  );
  const sClean = Math.min(1, Math.max(0, 1 - lifestyleDistance));

  // ==========================================
  // Category 3: Work & Sleep Schedule (20%)
  // ==========================================
  const sSleep = Math.max(0, 1 - Math.abs(SLEEP_MAP[a.sleepSchedule] - SLEEP_MAP[b.sleepSchedule]));
  const sWfh = Math.max(0, 1 - Math.abs(a.workFromHomeDays - b.workFromHomeDays) / 5);

  let sOcc = 0.60;
  if (a.occupation === b.occupation) {
    sOcc = 1.0;
  } else if (
    (a.occupation === "STUDENT" && b.occupation === "NYSC") ||
    (a.occupation === "NYSC" && b.occupation === "STUDENT")
  ) {
    sOcc = 0.85;
  } else if (
    (a.occupation === "REMOTE" && b.occupation === "SELF_EMPLOYED") ||
    (a.occupation === "SELF_EMPLOYED" && b.occupation === "REMOTE")
  ) {
    sOcc = 0.85;
  } else if (
    (a.occupation === "NINE_TO_FIVE" && b.occupation === "NYSC") ||
    (a.occupation === "NYSC" && b.occupation === "NINE_TO_FIVE")
  ) {
    sOcc = 0.75;
  }

  const sSched = Math.min(1, Math.max(0, 0.55 * sSleep + 0.25 * sWfh + 0.20 * sOcc));

  // ==========================================
  // Category 4: Social Habits, Guest Policy & Hobbies (20%)
  // ==========================================
  const sGuest = Math.max(0, 1 - Math.abs(GUEST_MAP[a.guestPolicy] - GUEST_MAP[b.guestPolicy]) / 3);
  const sNoise = Math.max(0, 1 - Math.abs(a.noiseTolerance - b.noiseTolerance) / 4);

  // Hobbies Jaccard / Cosine
  const setA = new Set((a.hobbies || []).map((h) => h.trim().toLowerCase()));
  const setB = new Set((b.hobbies || []).map((h) => h.trim().toLowerCase()));
  const shared: string[] = [];
  setA.forEach((h) => {
    if (setB.has(h)) shared.push(h);
  });

  let sHobbies = 0.5;
  if (setA.size > 0 && setB.size > 0) {
    sHobbies = shared.length / Math.sqrt(setA.size * setB.size);
  }

  const sSocial = Math.min(1, Math.max(0, 0.40 * sGuest + 0.35 * sNoise + 0.25 * sHobbies));

  // ==========================================
  // Weighted Overall Composite (0–100%)
  // ==========================================
  const rawScore = 0.35 * sBudget + 0.25 * sClean + 0.20 * sSched + 0.20 * sSocial;
  const overallScore = Math.min(100, Math.max(0, Math.round(rawScore * 100)));

  const budgetPct = Math.round(sBudget * 100);
  const cleanPct = Math.round(sClean * 100);
  const schedPct = Math.round(sSched * 100);
  const socialPct = Math.round(sSocial * 100);

  // Explanatory Highlights & Tradeoffs
  const topReasons: string[] = [];
  const tradeoffs: string[] = [];

  if (dScore >= 0.85) {
    topReasons.push(`Strong district alignment in ${a.primaryDistrict}`);
  }
  if (budgetPct >= 75) {
    topReasons.push("Closely matching annual rent budget ranges");
  }
  if (cleanPct >= 80) {
    topReasons.push("Highly aligned living cleanliness & hygiene standards");
  }
  if (sSleep >= 0.9) {
    topReasons.push(`Synchronized sleep rhythms (${a.sleepSchedule.replace("_", " ").toLowerCase()})`);
  }
  if (
    a.religion &&
    b.religion &&
    a.religion === b.religion &&
    a.religion !== "PREFER_NOT_TO_SAY"
  ) {
    topReasons.push(`Shared faith background (${a.religion.toLowerCase()})`);
  }
  if (shared.length > 0) {
    topReasons.push(`${shared.length} shared interest${shared.length > 1 ? "s" : ""}: ${shared.slice(0, 3).join(", ")}`);
  }

  if (Math.abs(a.cleanliness - b.cleanliness) >= 2) {
    tradeoffs.push("Noticeable difference in cleanliness expectations; agree on cleaning schedules");
  }
  if (Math.abs(SLEEP_MAP[a.sleepSchedule] - SLEEP_MAP[b.sleepSchedule]) >= 0.5) {
    tradeoffs.push("Opposite sleep schedules (Early Bird vs. Night Owl); confirm quiet hours");
  }
  if (Math.abs(GUEST_MAP[a.guestPolicy] - GUEST_MAP[b.guestPolicy]) >= 2) {
    tradeoffs.push("Different guest preferences; establish visitor rules in advance");
  }
  if (dScore <= 0.50 && aPri !== bPri) {
    tradeoffs.push(`Different primary districts (${a.primaryDistrict} vs. ${b.primaryDistrict})`);
  }

  return {
    isCompatible: true,
    overallScore,
    subScores: {
      budgetAlignment: budgetPct,
      cleanlinessLifestyle: cleanPct,
      scheduleAlignment: schedPct,
      socialHabits: socialPct
    },
    sharedHobbies: shared,
    topReasons: topReasons.slice(0, 4),
    tradeoffs: tradeoffs.slice(0, 3)
  };
}
