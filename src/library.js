/* Exercises to pick from, on top of the ones in the starting plan.
   Each line: "name | kind | word for the lift | picture | other names". Kinds: up, down, one (steady), still and go (timers, with seconds).
   The words Lift, Pull, Push up, Press, Curl, Extend, Squeeze, Crunch, Kick and Push are the ones the voices can say. */
const GymLib = (() => {
  const TEXT = {
    "Warm-up": `
Jumping jacks | one | | circles | star jumps
High knees | one | | tread |
Leg swings | one | | hips |
Cat-cow stretch | one | | kick | cat cow
Light jog | go 300 | | tread | jogging
Band pull-apart | up | Pull | lateral | band pull aparts
Butt kicks | one | | | heel kicks
Arm swings | one | | |
Chest opener | up | Squeeze | circles | standing chest opener
Torso twists | one | | | trunk twists
Inchworm | one | | | walkout, walkouts
World's greatest stretch | one | | |
Glute kickback | up | Kick | | donkey kick, quadruped kickback
Standing hamstring stretch | still 30 | | | toe touch stretch, hamstring stretch
Seated hamstring stretch | still 30 | | | seated forward fold
Quad stretch | still 30 | | | standing quad stretch
Calf stretch | still 30 | | | wall calf stretch
Hip flexor stretch | still 30 | | | kneeling hip flexor stretch
Butterfly stretch | still 30 | | | groin stretch
Doorway chest stretch | still 30 | | | chest stretch
Cross-body shoulder stretch | still 30 | | | shoulder stretch
Overhead triceps stretch | still 30 | | | triceps stretch
Neck stretch | still 30 | | |
Child's pose | still 30 | | | childs pose
Cobra stretch | still 30 | | | cobra pose`,
    Cardio: `
Treadmill | go 600 | | tread | treadmill walk, treadmill run
Rowing machine | go 600 | | row | rower, rowing
Stair climber | go 600 | | tread | stairmaster, stairs
Skipping rope | go 300 | | circles | jump rope, skipping
Running | go 1200 | | tread | run, outdoor run
Recumbent bike | go 600 | | |
Air bike | go 300 | | | assault bike, fan bike
Walking | go 900 | | | walk, outdoor walk, brisk walk
Incline walk | go 900 | | | incline treadmill walk
Ski machine | go 300 | | | skierg, ski erg
Burpee | one | | | burpees
Battle ropes | go 30 | | | battling ropes
Box jump | one | | | box jumps
Sled push | go 30 | | | prowler push
Shadow boxing | go 120 | | |
Swimming | go 1200 | | | swim`,
    Abs: `
Crunch | up | Crunch | crunch | crunches, floor crunch
Sit-up | up | Crunch | crunch |
Side plank | still 30 | | plank |
Bicycle crunch | one | | twist | bicycles
Hanging leg raise | up | Lift | chinup | toes to bar
Cable crunch | up | Crunch | pushdown | kneeling cable crunch
Ab wheel rollout | down | Pull | pushup | ab wheel, ab rollout
Dead bug | one | | legraise |
Heel taps | one | | crunch | heel touches
Hanging knee raise | up | Lift | |
Captain's chair knee raise | up | Lift | | captains chair, knee raise, vertical knee raise
Reverse crunch | up | Crunch | |
Machine crunch | up | Crunch | | ab crunch machine, crunch machine
Decline sit-up | up | Crunch | | decline crunch
V-up | up | Crunch | | jackknife sit-up
Toe touches | up | Crunch | | lying toe touches
Flutter kicks | one | | |
Bird dog | one | | |
Hollow hold | still 30 | | | hollow body hold
Cable wood chop | up | Pull | | wood chop, woodchopper
Pallof press | up | Press | | anti-rotation press
Side bend | up | Lift | | dumbbell side bend`,
    Back: `
Pull-up | up | Pull | chinup | wide grip pull-up
Deadlift | up | Lift | squat | barbell deadlift, conventional deadlift
Barbell row | up | Pull | row | bent over row, bent over barbell row
Dumbbell row | up | Pull | row | one arm dumbbell row, single arm row, one arm row
T-bar row | up | Pull | row |
Face pull | up | Pull | pulldown | rope face pull
Straight-arm pulldown | up | Pull | pushdown | lat pullover
Back extension | up | Lift | kick | hyperextension
Inverted row | up | Pull | chinup | body row
Assisted pull-up | up | Pull | | assisted pull-up machine, assisted chin-up
Close-grip pulldown | up | Pull | | close grip lat pulldown, v-bar pulldown, neutral grip pulldown
Underhand pulldown | up | Pull | | reverse grip pulldown, reverse grip lat pulldown
Machine row | up | Pull | | chest supported machine row, hammer strength row, iso row
Chest-supported row | up | Pull | | incline dumbbell row, incline row
Rack pull | up | Lift | |
Trap bar deadlift | up | Lift | | hex bar deadlift
Superman | up | Lift | | supermans`,
    Biceps: `
Dumbbell curl | up | Curl | curl | biceps curl, bicep curl, curl
Barbell curl | up | Curl | curl | standing barbell curl
Cable curl | up | Curl | curl | cable biceps curl
Concentration curl | up | Curl | preacher |
Incline dumbbell curl | up | Curl | curl | incline curl
EZ-bar curl | up | Curl | | ez curl
Seated dumbbell curl | up | Curl | | seated curl
Alternating dumbbell curl | up | Curl | | alternate dumbbell curl
Rope hammer curl | up | Curl | | cable hammer curl
Cross-body hammer curl | up | Curl | |
Spider curl | up | Curl | |
Zottman curl | up | Curl | |
Bayesian curl | up | Curl | | bayesian cable curl, behind the back cable curl
High cable curl | up | Curl | | overhead cable curl`,
    Legs: `
Squat | down | Push up | squat | barbell squat, back squat
Front squat | down | Push up | squat |
Goblet squat | down | Push up | squat | dumbbell squat
Bodyweight squat | down | Push up | squat | air squat
Hack squat | down | Push up | squat |
Leg press | down | Push | legext | machine leg press
Romanian deadlift | down | Lift | shrug | rdl, stiff leg deadlift
Hip thrust | up | Push | legraise | barbell hip thrust
Glute bridge | up | Push | legraise |
Bulgarian split squat | down | Push up | lunge | rear foot elevated split squat
Walking lunges | down | Push up | lunge | dumbbell lunge
Step-up | up | Push up | lunge |
Seated leg curl | up | Curl | legext | leg curl, hamstring curl
Standing calf raise | up | Lift | calf | calf raise
Seated calf raise | up | Lift | calf |
Hip abduction machine | up | Push | legext | hip abduction, abductor
Hip adduction machine | up | Squeeze | legext | hip adduction, adductor
Smith machine squat | down | Push up | | smith squat
Box squat | down | Push up | |
Sumo squat | down | Push up | | plie squat
Jump squat | down | Push up | | squat jump
Wall sit | still 30 | | | wall squat hold
Split squat | down | Push up | | static lunge
Reverse lunge | down | Push up | | rear lunge
Side lunge | down | Push up | | lateral lunge
Thruster | down | Press | | dumbbell thruster
Sumo deadlift | up | Lift | |
Dumbbell Romanian deadlift | down | Lift | | dumbbell rdl
Single-leg Romanian deadlift | down | Lift | | single leg rdl, one leg deadlift
Good morning | down | Lift | |
Kettlebell swing | up | Push | | kb swing
Nordic curl | down | Pull | | nordic hamstring curl
Standing leg curl | up | Curl | |
Cable pull-through | up | Push | | pull through
Cable glute kickback | up | Kick | | cable kickback
Cable hip abduction | up | Lift | |
Side-lying leg raise | up | Lift | | side leg raise
Single-leg glute bridge | up | Push | | one leg glute bridge
Calf press | up | Push | | leg press calf raise
Single-leg calf raise | up | Lift | | one leg calf raise
Tibialis raise | up | Lift | | tib raise, toe raise`,
    Shoulders: `
Overhead press | up | Press | frontpress | ohp, military press, barbell shoulder press
Dumbbell shoulder press | up | Press | press | shoulder press, seated dumbbell press
Arnold press | up | Press | press |
Lateral raise | up | Lift | lateral | dumbbell lateral raise, side raise, side lateral raise
Front raise | up | Lift | lateral | dumbbell front raise, plate front raise
Rear delt fly | up | Squeeze | fly | reverse fly, rear delt raise
Upright row | up | Pull | shrug |
Barbell shrug | up | Lift | shrug | shrug
Seated barbell press | up | Press | | seated barbell shoulder press, seated military press
Smith machine shoulder press | up | Press | | smith shoulder press
Push press | up | Press | |
Landmine press | up | Press | |
Cable lateral raise | up | Lift | |
Cable front raise | up | Lift | |
Reverse pec deck | up | Squeeze | | rear delt machine, reverse fly machine
Cable rear delt fly | up | Squeeze | | cable reverse fly
Cable external rotation | up | Pull | | external rotation
Pike push-up | down | Push up | |`,
    Chest: `
Bench press | down | Press | decline | barbell bench press, flat bench press, bench, chest press
Incline bench press | down | Press | incline | incline barbell press, incline press
Dumbbell bench press | down | Press | decline | dumbbell press, dumbbell chest press, flat dumbbell press
Incline dumbbell press | down | Press | incline | incline dumbbell bench press
Machine chest press | up | Press | decline | chest press machine
Push-up | down | Push up | pushup | press-up
Dumbbell fly | down | Squeeze | fly | chest fly, flys, flyes
Cable crossover | up | Squeeze | fly | cable fly
Decline bench press | down | Press | | decline barbell press, decline press
Decline dumbbell press | down | Press | | decline dumbbell bench press
Smith machine bench press | down | Press | | smith bench press
Smith machine incline press | down | Press | | smith incline press
Cable chest press | up | Press | |
Incline dumbbell fly | down | Squeeze | | incline fly
Dumbbell pullover | down | Pull | | pullover
Chest dips | down | Push up | | chest dip
Incline push-up | down | Push up | |
Decline push-up | down | Push up | | feet elevated push-up
Knee push-up | down | Push up | | kneeling push-up`,
    Triceps: `
Rope push-down | up | Push | pushdown | triceps pushdown, tricep pushdown, rope pushdown
Skull crusher | down | Extend | decline | lying triceps extension
Close-grip bench press | down | Press | decline |
Cable overhead extension | up | Extend | overhead | overhead triceps extension, triceps extension
Triceps kickback | up | Extend | kick | tricep kickback
Bench dips | down | Push up | dips |
Dumbbell skull crusher | down | Extend | | lying dumbbell triceps extension
One-arm cable push-down | up | Push | | single arm pushdown
Reverse-grip push-down | up | Push | | underhand pushdown
Machine triceps extension | up | Extend | | triceps extension machine
Machine dip | up | Push | | dip machine, seated dip machine
Diamond push-up | down | Push up | | close grip push-up`,
    Forearms: `
Reverse wrist curl | up | Curl | wrist |
Reverse curl | up | Curl | curl |
Farmer walk | go 60 | | tread | farmers walk, farmer carry
Dead hang | still 30 | | chinup | bar hang
Behind-the-back wrist curl | up | Curl | |
Wrist roller | one | | |
Plate pinch | still 30 | | |`,
  };
  /* other names for exercises in the starting plan */
  const MORE = {
    "Cross trainer": "elliptical",
    Cycling: "cycle, exercise bike, stationary bike, spin bike, bike",
    "Mountain climber": "mountain climbers",
    "Leg raise": "lying leg raise",
    "Lat pulldown": "pulldown, lat pull down",
    "Seated row": "seated row machine, cable row, seated cable row, low row",
    "Dumbbell hammer curl": "hammer curl",
    "Leg extension": "quad extension",
    "Prone leg curl": "lying leg curl",
    "Machine calf raise": "calf machine",
    "Dumbbell overhead extension": "dumbbell triceps extension",
    "Cable push-down": "cable triceps pushdown",
    Lunges: "lunge",
    "Pec deck": "pec deck fly, machine fly",
    "Dumbbell shrug": "dumbbell shrugs",
  };
  const list = Object.entries(TEXT).flatMap(([g, t]) =>
    t
      .trim()
      .split("\n")
      .map((l) => {
        const [name, kind, v, pose, also] = l.split("|").map((x) => x.trim()),
          [first, hold] = kind.split(" ");
        GymArt.pics[name] = pose;
        return { name, g, first, v: v || "Lift", hold: +hold || 0, also: also ? also.split(", ") : [] };
      }),
  );
  /* names one person made up for their own plan: they stay in that plan, but nobody else is offered them */
  const PRIVATE = ["Normal walking", "Kickback"];
  /* The usual seconds for one rep: [lower, hold, lift]. There is no fixed world standard for each exercise. These follow
     the ACSM advice for most lifters (1 to 2 seconds up, 1 to 2 seconds down; Med Sci Sports Exerc 2009) and the review by
     Wilk et al. (Sports Med 2021), which favours lowering more slowly than lifting. The first line that fits the name counts. */
  const SPEEDS = [
    [/swing|jump squat/, [1, 0, 1]] /* fast on purpose */,
    [/push press|thruster/, [2, 0, 1]],
    [/nordic/, [3, 0, 1]],
    [/romanian|\brdl\b|good morning/, [3, 1, 1]],
    [/deadlift|rack pull/, [2, 1, 2]] /* heavy, from the floor */,
    [/calf|hip thrust|bridge|tibialis|superman|back extension/, [2, 2, 1]] /* short way: squeeze at the top */,
    [/hanging|captain|crunch|sit.?up|\bleg raise/, [2, 1, 1]],
    [/curl|extension|raise|fly|flye|pec deck|kickback|crusher|push.?down|abduction|adduction|rotation|pullover|straight.arm|crossover|shrug/, [3, 1, 1]] /* one joint, light weight */,
  ];
  const speed = (name) => (SPEEDS.find((s) => s[0].test(String(name).toLowerCase())) || [0, [2, 1, 1]])[1];
  return { list, more: MORE, own: PRIVATE, speed };
})();
