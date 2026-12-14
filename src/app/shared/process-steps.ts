export const processSteps = [
  {
    number: '01',
    phase: 'DISCOVER',
    title: 'Understand the need',
    description:
      'Get context from the people closest to the problem and clarify what a useful outcome looks like.',
  },
  {
    number: '02',
    phase: 'SHAPE',
    title: 'Agree what matters',
    description: 'Set the scope, decisions, and a practical next step before work begins.',
  },
  {
    number: '03',
    phase: 'BUILD',
    title: 'Make progress visible',
    description:
      'Show working software on a regular cadence so the team can respond as work moves forward.',
  },
  {
    number: '04',
    phase: 'HAND OVER',
    title: 'Leave you equipped',
    description:
      'Deliver the work into your repository and accounts, with a handover to support the next step.',
  },
] as const;
