// Mga course na naka-enroll na si Pabs sa simula
// Sample data lang ang instructor at materials
export const initialCourses = [
  {
    id: 'hci',
    name: 'Human Computer Interaction',
    section: 'BSCS 3-1N',
    year: '2026-2027',
    semester: 'current',
    instructor: 'Prof. Marvin Ignacio',
    description:
      'Introduces the principles of designing usable and accessible interfaces: user research, usability heuristics, prototyping, and usability evaluation.',
    materials: [
      { id: 'hci-1', name: 'Module 1 - Introduction to HCI.pdf' },
      { id: 'hci-2', name: "Nielsen's 10 Usability Heuristics.pdf" },
      { id: 'hci-3', name: 'Project Proposal Guide.pdf' },
    ],
  },
  {
    id: 'cyber',
    name: 'Cybersecurity Fundamentals',
    section: 'BSCS 3-1N',
    year: '2026-2027',
    semester: 'current',
    instructor: 'Prof. Juan Reyes',
    description:
      'Covers the basics of protecting systems and data: common threats such as malware and denial-of-service attacks, and the defenses used against them.',
    materials: [
      { id: 'cyber-1', name: 'Module 1 - Cybersecurity Basics.pdf' },
      { id: 'cyber-2', name: 'Module 2 - Malware and Rootkits.pdf' },
      { id: 'cyber-3', name: 'Quiz 1 Reviewer.pdf' },
    ],
  },
  {
    id: 'intro',
    name: 'Introduction to Computing',
    section: 'BSCS 1-1N',
    year: '2024-2025',
    semester: 'past',
    instructor: 'Prof. Ana Cruz',
    description:
      'A first look at computing: hardware, software, number systems, and basic problem solving.',
    materials: [
      { id: 'intro-1', name: 'Course Syllabus.pdf' },
      { id: 'intro-2', name: 'Number Systems Notes.pdf' },
    ],
  },
]

// Mock enrollment keys (para sa Join Course). Uppercase ang keys.
export const enrollmentKeys = {
  'PPL-2026': {
    id: 'ppl',
    name: 'Principles of Programming Languages',
    section: 'BSCS 3-1N',
    year: '2026-2027',
    semester: 'current',
    instructor: 'Prof. Gusion Lim',
    description:
      'Studies how programming languages are designed: syntax, semantics, types, and the main programming paradigms.',
    materials: [
      { id: 'ppl-1', name: 'Module 1 - Language Design.pdf' },
      { id: 'ppl-2', name: 'Syntax and Grammars.pdf' },
    ],
  },
}