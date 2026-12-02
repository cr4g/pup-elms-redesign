// Relative sa oras ngayon para laging may "Due in 2 hrs" sa demo
const hoursFromNow = (h) =>
  new Date(Date.now() + h * 60 * 60 * 1000).toISOString()

export const assignments = [
  {
    id: 'a1',
    courseId: 'hci',
    title: 'Assignment 1',
    type: 'assignment',
    dueAt: hoursFromNow(2),
    points: 100,
    instructions:
      "Evaluate the usability of a school system using Nielsen's 10 heuristics. Identify at least 5 usability issues, include a screenshot for each, and propose one fix per issue. Submit everything as a single PDF.",
    acceptedTypes: ['application/pdf'],
    acceptedLabel: 'PDF',
    maxSizeMB: 2,
    maxFiles: 1,
  },
  {
    id: 'q1',
    courseId: 'cyber',
    title: 'Quiz 1',
    type: 'quiz',
    dueAt: hoursFromNow(60),
    points: 20,
    items: 20,
    timeLimit: '30 minutes',
    attempts: 1,
    instructions:
      'Covers Modules 1 to 3: malware and rootkits, denial-of-service attacks, and software patches. Answer all items in the quiz form, then submit it once.',
    // Placeholder lang. Palitan ng totoong link ng form kung meron.
    formUrl: 'https://forms.google.com/',
  },
]