// The three competition lifts, in the order they are shown (and lifted at a meet)
export const lifts = ["squat", "bench", "deadlift"] as const;

export type Lift = (typeof lifts)[number];

export const liftLabels: Record<Lift, string> = {
  squat: "Dřep",
  bench: "Benčpres",
  deadlift: "Mrtvý tah",
};

export type PersonalRecord = {
  lift: Lift;
  weight_kg: number;
  rpe: number;
};
