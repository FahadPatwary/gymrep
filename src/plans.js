/* The plan library: ready workout plans to choose from.
   The plans are our own. They follow the public advice listed in SOURCES (sets, reps, days and rest between them);
   those organisations did not make or check them.
   One workout = [name, "exercise | sets x reps (or seconds, like 20s) | rest in seconds", ...]. The names must be in the app's list. */
const GymPlans = (() => {
  const SOURCES = {
    bhf: ["British Heart Foundation: strength exercises at home", "https://www.bhf.org.uk/informationsupport/heart-matters-magazine/activity/strength-exercises"],
    core: ["American Council on Exercise: beginner core exercises", "https://www.acefitness.org/resources/everyone/blog/5807/beginner-ab-core-exercises-to-increase-stability-and-mobility/"],
    total: ["American Council on Exercise: total-body workout for beginners", "https://www.acefitness.org/education-and-resources/professional/expert-articles/5248/total-body-workout-for-beginners/"],
    harvard: ["Harvard Health: the ACSM advice on strength training", "https://www.health.harvard.edu/staying-healthy/new-resistance-training-guidance-may-simplify-your-workout"],
  };
  const MOVE = ["Arm circles | 1 x 10 | 10", "Hip circles | 1 x 10 | 10", "Leg swings | 1 x 10 | 10"],
    WALK = ["Walking | 1 x 180s | 10", "Arm circles | 1 x 10 | 10"];
  const list = [
    {
      id: "freehand-start", name: "Freehand start", at: "home", level: "Beginner", days: "2 to 3", week: 2, pic: "Bodyweight squat", src: ["bhf", "total", "core"],
      text: "Your first plan at home. Each workout trains the whole body.",
      note: "Rest at least one day between two workouts.",
      warm: MOVE,
      w: [
        ["Full body A", "Bodyweight squat | 2 x 10 | 60", "Knee push-up | 2 x 8 | 60", "Glute bridge | 2 x 10 | 60", "Superman | 2 x 10 | 60", "Bird dog | 2 x 10 | 45"],
        ["Full body B", "Reverse lunge | 2 x 10 | 60", "Incline push-up | 2 x 8 | 60", "Standing calf raise | 2 x 12 | 45", "Dead bug | 2 x 10 | 45", "Side plank | 2 x 20s | 45"],
      ],
    },
    {
      id: "freehand-stronger", name: "Freehand stronger", at: "home", level: "Some experience", days: "3 to 4", week: 3, pic: "Push-up", src: ["bhf", "total", "harvard"],
      text: "For people who can do 10 good push-ups.",
      note: "Without equipment there is little pulling work for the back. If you have a bar, add pull-ups to workout 1.",
      warm: ["Jumping jacks | 1 x 20 | 10", ...MOVE.slice(0, 2)],
      w: [
        ["Upper body", "Push-up | 3 x 10 | 60", "Pike push-up | 3 x 8 | 60", "Diamond push-up | 3 x 8 | 60", "Superman | 3 x 12 | 45", "Plank | 3 x 30s | 45"],
        ["Lower body", "Bodyweight squat | 3 x 15 | 60", "Reverse lunge | 3 x 12 | 60", "Single-leg glute bridge | 3 x 12 | 45", "Standing calf raise | 3 x 15 | 45", "Wall sit | 3 x 30s | 60"],
        ["Full body", "Push-up | 3 x 10 | 60", "Bodyweight squat | 3 x 15 | 60", "Mountain climber | 3 x 20 | 45", "Bicycle crunch | 3 x 15 | 45", "Burpee | 3 x 8 | 60"],
      ],
    },
    {
      id: "abs", name: "Abs and core", at: "home", level: "Beginner", days: "2 to 3", week: 2, pic: "Crunch", src: ["core"], extra: true,
      text: "A small plan for your middle. Use it alone, or add it to the plan you have.",
      note: "Training abs makes them stronger. It does not remove fat only from the belly.",
      warm: ["Cat-cow stretch | 1 x 10 | 10"],
      w: [
        ["Core A", "Dead bug | 2 x 10 | 45", "Crunch | 2 x 12 | 45", "Plank | 2 x 20s | 45", "Heel taps | 2 x 12 | 45"],
        ["Core B", "Bird dog | 2 x 10 | 45", "Reverse crunch | 2 x 10 | 45", "Side plank | 2 x 20s | 45", "Bicycle crunch | 2 x 12 | 45"],
      ],
    },
    {
      id: "short", name: "Short on time", at: "home", level: "Beginner", days: "2 to 3", week: 3, pic: "Reverse lunge", src: ["bhf", "core"],
      text: "Four exercises and you are done. Better than no workout.",
      note: "When it gets easy, change 2 sets to 3 in Plan.",
      warm: ["Jumping jacks | 1 x 20 | 10"],
      w: [
        ["Quick A", "Bodyweight squat | 2 x 12 | 45", "Incline push-up | 2 x 10 | 45", "Superman | 2 x 10 | 45", "Plank | 2 x 20s | 45"],
        ["Quick B", "Reverse lunge | 2 x 12 | 45", "Pike push-up | 2 x 8 | 45", "Glute bridge | 2 x 12 | 45", "Dead bug | 2 x 10 | 45"],
      ],
    },
    {
      id: "dumbbells", name: "Dumbbells only", at: "dumb", level: "Some experience", days: "3", week: 3, pic: "Dumbbell row", src: ["harvard", "total"],
      text: "The whole body at home. You need only a pair of dumbbells.",
      note: "Choose a weight that makes the last 2 reps hard, but still clean.",
      warm: MOVE,
      w: [
        ["Full body A", "Goblet squat | 3 x 10 | 75", "Push-up | 3 x 10 | 60", "Dumbbell row | 3 x 10 | 60", "Dumbbell shoulder press | 3 x 10 | 60", "Dumbbell curl | 3 x 10 | 45"],
        ["Full body B", "Dumbbell Romanian deadlift | 3 x 10 | 75", "Arnold press | 3 x 10 | 60", "Dumbbell row | 3 x 10 | 60", "Lateral raise | 3 x 12 | 45", "Dumbbell hammer curl | 3 x 10 | 45"],
        ["Full body C", "Walking lunges | 3 x 10 | 75", "Push-up | 3 x 10 | 60", "Dumbbell row | 3 x 10 | 60", "Dumbbell overhead extension | 3 x 10 | 45", "Glute bridge | 3 x 12 | 45"],
      ],
    },
    {
      id: "full-body", name: "Full body for beginners", at: "gym", level: "Beginner", days: "2 to 3", week: 2, pic: "Lat pulldown", src: ["harvard", "total", "core"],
      text: "Your first plan in the gym, mostly on machines.",
      note: "Rest at least one day between two workouts. Start light and learn the movement first.",
      warm: WALK,
      w: [
        ["Full body A", "Leg press | 2 x 10 | 75", "Machine chest press | 2 x 10 | 75", "Lat pulldown | 2 x 10 | 75", "Seated leg curl | 2 x 10 | 60", "Plank | 2 x 20s | 45"],
        ["Full body B", "Goblet squat | 2 x 10 | 75", "Seated row | 2 x 10 | 75", "Machine shoulder press | 2 x 10 | 75", "Leg extension | 2 x 10 | 60", "Pallof press | 2 x 10 | 45"],
      ],
    },
    {
      id: "ppl", name: "Push, pull, legs", at: "gym", level: "Experienced", days: "5 to 6", week: 6, pic: "Bench press", src: ["harvard"],
      text: "One workout to push, one to pull, one for the legs.",
      note: "Do it 6 days a week to train each muscle twice. If you have only 2 or 3 days, a full body plan is the better choice.",
      warm: WALK,
      w: [
        ["Push", "Bench press | 3 x 8 | 120", "Incline dumbbell press | 3 x 10 | 90", "Overhead press | 3 x 8 | 90", "Lateral raise | 3 x 12 | 60", "Rope push-down | 3 x 10 | 60"],
        ["Pull", "Lat pulldown | 3 x 10 | 90", "Barbell row | 3 x 8 | 90", "Face pull | 3 x 12 | 60", "Barbell curl | 3 x 10 | 60", "Dumbbell hammer curl | 3 x 10 | 60"],
        ["Legs", "Squat | 3 x 8 | 120", "Romanian deadlift | 3 x 8 | 120", "Leg press | 3 x 10 | 90", "Seated leg curl | 3 x 10 | 60", "Standing calf raise | 3 x 12 | 60"],
      ],
    },
    {
      id: "upper-lower", name: "Upper and lower body", at: "gym", level: "Some experience", days: "4", week: 4, pic: "Barbell row", src: ["harvard"],
      text: "Upper body one day, legs and core the next. Each muscle twice a week.",
      note: "A good next step when the full body plan gets easy.",
      warm: WALK,
      w: [
        ["Upper body A", "Bench press | 3 x 8 | 120", "Barbell row | 3 x 8 | 90", "Dumbbell shoulder press | 3 x 10 | 90", "Dumbbell curl | 3 x 10 | 60", "Rope push-down | 3 x 10 | 60"],
        ["Lower body A", "Squat | 3 x 8 | 120", "Romanian deadlift | 3 x 8 | 120", "Leg press | 3 x 10 | 90", "Standing calf raise | 3 x 12 | 60", "Plank | 3 x 30s | 45"],
        ["Upper body B", "Incline dumbbell press | 3 x 10 | 90", "Lat pulldown | 3 x 10 | 90", "Lateral raise | 3 x 12 | 60", "Face pull | 3 x 12 | 60", "Cable overhead extension | 3 x 10 | 60"],
        ["Lower body B", "Hip thrust | 3 x 10 | 90", "Walking lunges | 3 x 10 | 90", "Seated leg curl | 3 x 10 | 60", "Seated calf raise | 3 x 12 | 60", "Hanging knee raise | 3 x 10 | 60"],
      ],
    },
  ];
  return { list, SOURCES, AT: { home: "No equipment", dumb: "Dumbbells", gym: "Gym" } };
})();
