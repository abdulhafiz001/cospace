import { calculateCompatibility, evaluateHardConstraints, MatchableProfile } from "./matching";

function runTests() {
  console.log("🧪 Running Compatibility Engine Unit Tests...\n");

  const kemiProfile: MatchableProfile = {
    userId: "kemi-1",
    city: "Abuja",
    primaryDistrict: "Wuse II",
    preferredDistricts: ["Wuse II", "Maitama"],
    budgetMin: 1800000,
    budgetMax: 2600000,
    moveInTimeline: "WITHIN_1_MONTH",
    age: 27,
    gender: "FEMALE",
    genderPreference: "ANY",
    occupation: "NINE_TO_FIVE",
    cleanliness: 5,
    sleepSchedule: "EARLY_BIRD",
    workFromHomeDays: 3,
    guestPolicy: "OCCASIONAL",
    smokingHabit: "NON_SMOKER",
    acceptsSmokers: false,
    drinkingHabit: "SOCIAL",
    noiseTolerance: 2,
    hasPets: false,
    acceptsPets: false,
    hobbies: ["Tech & Coding", "Cooking & Meal Prep", "Reading & Literature"],
  };

  const tundeProfile: MatchableProfile = {
    userId: "tunde-2",
    city: "Abuja",
    primaryDistrict: "Wuse II",
    preferredDistricts: ["Wuse II", "Jabi"],
    budgetMin: 1600000,
    budgetMax: 2500000,
    moveInTimeline: "WITHIN_1_MONTH",
    age: 29,
    gender: "MALE",
    genderPreference: "ANY",
    occupation: "REMOTE",
    cleanliness: 4,
    sleepSchedule: "BALANCED",
    workFromHomeDays: 4,
    guestPolicy: "OCCASIONAL",
    smokingHabit: "NON_SMOKER",
    acceptsSmokers: false,
    drinkingHabit: "SOCIAL",
    noiseTolerance: 2,
    hasPets: false,
    acceptsPets: true,
    hobbies: ["Tech & Coding", "Photography & Content", "Music & Afrobeat"],
  };

  // Test 1: Symmetry check
  const resAB = calculateCompatibility(kemiProfile, tundeProfile);
  const resBA = calculateCompatibility(tundeProfile, kemiProfile);
  if (resAB.overallScore === resBA.overallScore) {
    console.log(`✓ Test 1 Passed: Algorithm is perfectly symmetric (Score: ${resAB.overallScore}%)`);
  } else {
    throw new Error(`Test 1 Failed: Asymmetric scores ${resAB.overallScore} vs ${resBA.overallScore}`);
  }

  // Test 2: High Match verification (>75% platform threshold)
  if (resAB.overallScore >= 75) {
    console.log(`✓ Test 2 Passed: Highly aligned Wuse II flatmates score in High Match tier >= 75% (${resAB.overallScore}%)`);
  } else {
    throw new Error(`Test 2 Failed: Expected score >= 75%, got ${resAB.overallScore}%`);
  }

  // Test 2b: Exceptional Match (synchronized sleep + shared hobbies => >= 90%)
  const perfectMatchProfile: MatchableProfile = {
    ...tundeProfile,
    cleanliness: 5,
    sleepSchedule: "EARLY_BIRD",
    workFromHomeDays: 3,
    hobbies: ["Tech & Coding", "Cooking & Meal Prep", "Reading & Literature"],
  };
  const resPerfect = calculateCompatibility(kemiProfile, perfectMatchProfile);
  if (resPerfect.overallScore >= 90) {
    console.log(`✓ Test 2b Passed: Identical sleep & shared hobbies score in Exceptional tier >= 90% (${resPerfect.overallScore}%)`);
  } else {
    throw new Error(`Test 2b Failed: Expected score >= 90%, got ${resPerfect.overallScore}%`);
  }

  // Test 3: Hard Dealbreaker - Smoking Mismatch
  const smokerProfile: MatchableProfile = {
    ...tundeProfile,
    smokingHabit: "REGULAR",
  };
  const smokerCheck = evaluateHardConstraints(kemiProfile, smokerProfile);
  if (!smokerCheck.passed) {
    console.log(`✓ Test 3 Passed: Smoking dealbreaker correctly rejected non-smoker with smoker`);
  } else {
    throw new Error("Test 3 Failed: Smoker dealbreaker should have failed");
  }

  // Test 4: Hard Dealbreaker - Gender Preference Mismatch
  const femaleOnlyProfile: MatchableProfile = {
    ...kemiProfile,
    genderPreference: "FEMALE_ONLY",
  };
  const genderCheck = evaluateHardConstraints(femaleOnlyProfile, tundeProfile);
  if (!genderCheck.passed) {
    console.log(`✓ Test 4 Passed: Female-only preference correctly rejects male candidate`);
  } else {
    throw new Error("Test 4 Failed: Gender preference should have failed");
  }

  // Test 5: Hard Dealbreaker - Extreme Budget Mismatch (>35% gap with 0 overlap)
  const lowBudgetLugbe: MatchableProfile = {
    ...tundeProfile,
    primaryDistrict: "Lugbe",
    budgetMin: 400000,
    budgetMax: 700000,
  };
  const budgetCheck = evaluateHardConstraints(kemiProfile, lowBudgetLugbe);
  if (!budgetCheck.passed) {
    console.log(`✓ Test 5 Passed: Extreme budget gap correctly filtered out before weighted scoring`);
  } else {
    throw new Error("Test 5 Failed: Extreme budget mismatch should have failed");
  }

  // Test 6: Sub-scores bounded [0, 100]
  const { budgetAlignment, cleanlinessLifestyle, scheduleAlignment, socialHabits } = resAB.subScores;
  const inBounds = [budgetAlignment, cleanlinessLifestyle, scheduleAlignment, socialHabits].every(
    (s) => s >= 0 && s <= 100
  );
  if (inBounds) {
    console.log(
      `✓ Test 6 Passed: Sub-scores properly bounded [0, 100] (Budget: ${budgetAlignment}%, Clean: ${cleanlinessLifestyle}%, Sched: ${scheduleAlignment}%, Social: ${socialHabits}%)`
    );
  } else {
    throw new Error("Test 6 Failed: Sub-scores out of bounds");
  }

  console.log("\n🎉 All 7 Compatibility Engine Unit Tests Passed Successfully!");
}

runTests();
