-- Built-in exercise library: user_id = NULL marks platform-provided exercises.
-- Inserted once at migration time; idempotent via WHERE NOT EXISTS.

DO $$
BEGIN

-- ── Glutes ───────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Barbell Squat',       'Glutes', ARRAY['Quadriceps','Hamstrings'], 'Intermediate', 4, 8,  120, 'Barbell'),
  ('Hip Thrust',          'Glutes', ARRAY['Hamstrings'],              'Intermediate', 4, 12,  90, 'Barbell'),
  ('Romanian Deadlift',   'Glutes', ARRAY['Hamstrings','Back'],       'Intermediate', 3, 10,  90, 'Barbell'),
  ('Bulgarian Split Squat','Glutes',ARRAY['Quadriceps'],              'Intermediate', 3, 10,  90, 'Dumbbells'),
  ('Cable Kickback',      'Glutes', ARRAY[]::text[],                  'Beginner',     3, 15,  60, 'Cable machine'),
  ('Glute Bridge',        'Glutes', ARRAY['Hamstrings'],              'Beginner',     3, 15,  60, 'Bodyweight'),
  ('Sumo Squat',          'Glutes', ARRAY['Quadriceps','Adductors'], 'Beginner',     3, 12,  60, 'Dumbbell')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Quadriceps ────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Leg Press',       'Quadriceps', ARRAY['Glutes'],          'Beginner',     4, 12,  90, 'Machine'),
  ('Lunges',          'Quadriceps', ARRAY['Glutes','Calves'], 'Beginner',     3, 12,  60, 'Bodyweight'),
  ('Leg Extension',   'Quadriceps', ARRAY[]::text[],          'Beginner',     3, 15,  60, 'Machine'),
  ('Front Squat',     'Quadriceps', ARRAY['Glutes'],          'Advanced',     4,  8, 120, 'Barbell'),
  ('Step-ups',        'Quadriceps', ARRAY['Glutes','Calves'], 'Beginner',     3, 12,  60, 'Bench'),
  ('Hack Squat',      'Quadriceps', ARRAY['Glutes'],          'Intermediate', 4, 10,  90, 'Machine'),
  ('Wall Sit',        'Quadriceps', ARRAY[]::text[],          'Beginner',     3, 45,  60, 'Bodyweight')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Hamstrings ────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Lying Leg Curl',          'Hamstrings', ARRAY[]::text[],       'Beginner',     3, 12,  60, 'Machine'),
  ('Seated Leg Curl',         'Hamstrings', ARRAY[]::text[],       'Beginner',     3, 12,  60, 'Machine'),
  ('Deadlift',                'Hamstrings', ARRAY['Back','Glutes'],'Intermediate', 4,  8, 120, 'Barbell'),
  ('Nordic Hamstring Curl',   'Hamstrings', ARRAY[]::text[],       'Advanced',     3,  6, 120, 'Bodyweight'),
  ('Good Morning',            'Hamstrings', ARRAY['Back','Glutes'],'Intermediate', 3, 10,  90, 'Barbell'),
  ('Stiff-Leg Deadlift',      'Hamstrings', ARRAY['Glutes','Back'],'Intermediate', 3, 10,  90, 'Barbell'),
  ('Swiss Ball Leg Curl',     'Hamstrings', ARRAY['Glutes'],       'Intermediate', 3, 12,  60, 'Swiss ball')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Calves ────────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Standing Calf Raise',      'Calves', ARRAY[]::text[], 'Beginner',     4, 15, 60, 'Machine'),
  ('Seated Calf Raise',        'Calves', ARRAY[]::text[], 'Beginner',     4, 15, 60, 'Machine'),
  ('Single-Leg Calf Raise',    'Calves', ARRAY[]::text[], 'Intermediate', 3, 15, 60, 'Bodyweight'),
  ('Donkey Calf Raise',        'Calves', ARRAY[]::text[], 'Intermediate', 4, 15, 60, 'Machine'),
  ('Jump Calf Raise',          'Calves', ARRAY[]::text[], 'Beginner',     3, 20, 45, 'Bodyweight')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Back ──────────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Pull-up',                 'Back', ARRAY['Biceps'],         'Intermediate', 4,  8, 90, 'Pull-up bar'),
  ('Lat Pulldown',            'Back', ARRAY['Biceps'],         'Beginner',     4, 12, 75, 'Cable machine'),
  ('Bent-over Row',           'Back', ARRAY['Biceps'],         'Intermediate', 4, 10, 90, 'Barbell'),
  ('Seated Cable Row',        'Back', ARRAY['Biceps'],         'Beginner',     3, 12, 75, 'Cable machine'),
  ('Single-arm Dumbbell Row', 'Back', ARRAY['Biceps'],         'Beginner',     3, 12, 60, 'Dumbbell'),
  ('T-bar Row',               'Back', ARRAY['Biceps'],         'Intermediate', 4, 10, 90, 'T-bar'),
  ('Face Pull',               'Back', ARRAY['Shoulders'],      'Beginner',     3, 15, 60, 'Cable machine'),
  ('Hyperextension',          'Back', ARRAY['Hamstrings','Glutes'], 'Beginner', 3, 15, 60, 'Machine'),
  ('Chin-up',                 'Back', ARRAY['Biceps'],         'Intermediate', 4,  8, 90, 'Pull-up bar'),
  ('Inverted Row',            'Back', ARRAY['Biceps'],         'Beginner',     3, 12, 60, 'Barbell/TRX')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Chest ─────────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Bench Press',              'Chest', ARRAY['Shoulders','Triceps'], 'Intermediate', 4,  8, 120, 'Barbell'),
  ('Push-up',                  'Chest', ARRAY['Shoulders','Triceps'], 'Beginner',     3, 15,  60, 'Bodyweight'),
  ('Incline Dumbbell Press',   'Chest', ARRAY['Shoulders','Triceps'], 'Intermediate', 4, 10,  90, 'Dumbbells'),
  ('Decline Bench Press',      'Chest', ARRAY['Triceps'],             'Intermediate', 3, 10,  90, 'Barbell'),
  ('Cable Fly',                'Chest', ARRAY[]::text[],              'Beginner',     3, 15,  60, 'Cable machine'),
  ('Dumbbell Fly',             'Chest', ARRAY[]::text[],              'Beginner',     3, 12,  60, 'Dumbbells'),
  ('Dips',                     'Chest', ARRAY['Triceps','Shoulders'], 'Intermediate', 3, 10,  90, 'Parallel bars'),
  ('Pec Deck',                 'Chest', ARRAY[]::text[],              'Beginner',     3, 15,  60, 'Machine')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Shoulders ─────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Overhead Press',         'Shoulders', ARRAY['Triceps'],         'Intermediate', 4,  8, 120, 'Barbell'),
  ('Lateral Raise',          'Shoulders', ARRAY[]::text[],          'Beginner',     3, 15,  60, 'Dumbbells'),
  ('Front Raise',            'Shoulders', ARRAY[]::text[],          'Beginner',     3, 12,  60, 'Dumbbells'),
  ('Rear Delt Fly',          'Shoulders', ARRAY[]::text[],          'Beginner',     3, 15,  60, 'Dumbbells'),
  ('Arnold Press',           'Shoulders', ARRAY['Triceps'],         'Intermediate', 3, 10,  75, 'Dumbbells'),
  ('Upright Row',            'Shoulders', ARRAY['Biceps','Traps'],  'Intermediate', 3, 12,  75, 'Barbell'),
  ('Machine Shoulder Press', 'Shoulders', ARRAY['Triceps'],         'Beginner',     3, 12,  75, 'Machine'),
  ('Cable Lateral Raise',    'Shoulders', ARRAY[]::text[],          'Beginner',     3, 15,  60, 'Cable machine')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Biceps ────────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Barbell Curl',         'Biceps', ARRAY[]::text[], 'Beginner',     4, 10, 75, 'Barbell'),
  ('Hammer Curl',          'Biceps', ARRAY[]::text[], 'Beginner',     3, 12, 60, 'Dumbbells'),
  ('Incline Dumbbell Curl','Biceps', ARRAY[]::text[], 'Beginner',     3, 10, 60, 'Dumbbells'),
  ('Cable Curl',           'Biceps', ARRAY[]::text[], 'Beginner',     3, 15, 60, 'Cable machine'),
  ('Preacher Curl',        'Biceps', ARRAY[]::text[], 'Intermediate', 3, 10, 75, 'Barbell/Machine'),
  ('Concentration Curl',   'Biceps', ARRAY[]::text[], 'Beginner',     3, 12, 60, 'Dumbbell'),
  ('Spider Curl',          'Biceps', ARRAY[]::text[], 'Intermediate', 3, 10, 60, 'Barbell/Dumbbells'),
  ('EZ-bar Curl',          'Biceps', ARRAY[]::text[], 'Beginner',     3, 12, 60, 'EZ-bar')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Triceps ───────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Tricep Dip',                  'Triceps', ARRAY['Chest','Shoulders'], 'Intermediate', 3, 10, 75, 'Parallel bars'),
  ('Skull Crusher',               'Triceps', ARRAY[]::text[],            'Intermediate', 3, 12, 75, 'EZ-bar'),
  ('Cable Tricep Pushdown',       'Triceps', ARRAY[]::text[],            'Beginner',     3, 15, 60, 'Cable machine'),
  ('Close-grip Bench Press',      'Triceps', ARRAY['Chest'],             'Intermediate', 4, 10, 90, 'Barbell'),
  ('Tricep Kickback',             'Triceps', ARRAY[]::text[],            'Beginner',     3, 15, 60, 'Dumbbell'),
  ('Overhead Tricep Extension',   'Triceps', ARRAY[]::text[],            'Beginner',     3, 12, 60, 'Dumbbell'),
  ('Rope Pushdown',               'Triceps', ARRAY[]::text[],            'Beginner',     3, 15, 60, 'Cable machine'),
  ('Diamond Push-up',             'Triceps', ARRAY['Chest'],             'Intermediate', 3, 12, 60, 'Bodyweight')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Abs ───────────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Crunch',            'Abs', ARRAY[]::text[],      'Beginner',     3, 20, 45, 'Bodyweight'),
  ('Plank',             'Abs', ARRAY[]::text[],      'Beginner',     3, 45, 45, 'Bodyweight'),
  ('Leg Raise',         'Abs', ARRAY[]::text[],      'Beginner',     3, 15, 60, 'Bench'),
  ('Russian Twist',     'Abs', ARRAY[]::text[],      'Beginner',     3, 20, 45, 'Bodyweight'),
  ('Ab Rollout',        'Abs', ARRAY[]::text[],      'Intermediate', 3, 10, 60, 'Ab wheel'),
  ('Cable Crunch',      'Abs', ARRAY[]::text[],      'Beginner',     3, 15, 60, 'Cable machine'),
  ('Mountain Climber',  'Abs', ARRAY[]::text[],      'Beginner',     3, 30, 45, 'Bodyweight'),
  ('Bicycle Crunch',    'Abs', ARRAY[]::text[],      'Beginner',     3, 20, 45, 'Bodyweight'),
  ('Hanging Knee Raise','Abs', ARRAY[]::text[],      'Intermediate', 3, 15, 60, 'Pull-up bar'),
  ('Dead Bug',          'Abs', ARRAY[]::text[],      'Beginner',     3, 10, 45, 'Bodyweight')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

-- ── Cardio ────────────────────────────────────────────────────────────────────
INSERT INTO sport_exercises (id, user_id, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, is_custom)
SELECT gen_random_uuid(), NULL, name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment, false
FROM (VALUES
  ('Running',         'Cardio', ARRAY[]::text[], 'Beginner',     1, 20, 0, 'Treadmill'),
  ('Cycling',         'Cardio', ARRAY[]::text[], 'Beginner',     1, 30, 0, 'Stationary bike'),
  ('Jump Rope',       'Cardio', ARRAY['Calves'], 'Beginner',     5, 60, 30, 'Jump rope'),
  ('Rowing',          'Cardio', ARRAY['Back','Arms'], 'Beginner', 1, 20, 0, 'Rowing machine'),
  ('Elliptical',      'Cardio', ARRAY[]::text[], 'Beginner',     1, 25, 0, 'Elliptical machine'),
  ('HIIT Sprint',     'Cardio', ARRAY[]::text[], 'Intermediate', 8, 30, 90, 'Treadmill'),
  ('Stair Climber',   'Cardio', ARRAY['Glutes','Calves'], 'Beginner', 1, 20, 0, 'Machine'),
  ('Burpee',          'Cardio', ARRAY[]::text[], 'Intermediate', 4, 15, 60, 'Bodyweight'),
  ('Box Jump',        'Cardio', ARRAY['Glutes','Quadriceps'], 'Intermediate', 4, 10, 60, 'Box'),
  ('Battle Ropes',    'Cardio', ARRAY['Shoulders','Arms'], 'Intermediate', 5, 30, 45, 'Battle ropes')
) AS t(name, muscle_group, secondary_muscles, difficulty, default_sets, default_reps, default_rest_seconds, equipment)
WHERE NOT EXISTS (
  SELECT 1 FROM sport_exercises WHERE sport_exercises.name = t.name AND sport_exercises.user_id IS NULL
);

END $$;
