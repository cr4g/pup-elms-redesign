// kind 'sample' = static na halimbawa
// kind 'live'   = kinukuha sa totoong assignments at submissions
export const gradebook = [
  {
    courseId: 'hci',
    code: 'COMP 013',
    title: 'Human-Computer Interaction',
    rows: [
      {
        key: 'hci-act3',
        kind: 'sample',
        title: 'Activity 3: Heuristic Evaluation',
        status: 'graded',
        score: 46,
        max: 50,
        remark: 'Excellent work',
        feedback: 'Clear findings. Add severity ratings next time.',
        note: 'Submitted 2 days early · Nov 27, 2026, 11:11 AM',
      },
      {
        key: 'hci-proposal',
        kind: 'sample',
        title: 'Project Proposal',
        status: 'waiting',
        note: 'Submitted 6 hours early · Nov 30, 2026, 11:11 PM',
      },
      { key: 'hci-a1', kind: 'live', taskId: 'a1' },
    ],
  },
  {
    courseId: 'cyber',
    code: 'COMP 038',
    title: 'Cybersecurity Fundamentals',
    rows: [{ key: 'cyber-q1', kind: 'live', taskId: 'q1' }],
  },
]