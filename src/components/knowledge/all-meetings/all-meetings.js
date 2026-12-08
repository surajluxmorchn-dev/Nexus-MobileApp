export const allMeetings = [
  {
    id: 'sprint-24', title: 'Sprint 24 Planning & Estimation', team: 'Engineering', date: 'Today, Oct 23', duration: '60mins', time: '3:30PM–4:30PM', platform: 'Google Meet', agenda: 'Review velocity targets, prioritize backlog tickets, and assign engineering leads for Sprint 24 deliverables.', participants: ['JA', 'AR', 'SC'], kind: 'upcoming',
    takeaways: ['Pending execution'],
    actions: ['Confirm frontend component dependencies.', 'Finalize API contract for user notifications.', 'Lock sprint commitment by 5:00 PM.'],
  },
  {
    id: 'roadmap-review', title: 'Executive Product Roadmap & Q4 Alignment', team: 'Product Team', date: 'Tomorrow, Oct 24', duration: '60mins', time: '10:00AM–11:00AM', platform: 'Zoom', agenda: 'Align Q4 product milestones, business priorities, and cross-team dependencies.', participants: ['JA', 'MV', 'SC'], kind: 'upcoming',
    takeaways: ['Strategic alignment established.'],
    actions: ['Update the roadmap with agreed milestones.', 'Circulate the Q4 alignment summary.', 'Schedule a dependency review.'],
  },
  {
    id: 'soc2-review', title: 'Security Governance & SOC-2 Audit Preparation', team: 'Engineering', date: 'Monday, Oct 26', duration: '60mins', time: '2:30PM–3:30PM', platform: 'Microsoft Teams', agenda: 'Review security controls, audit evidence, and compliance policy gaps to confirm audit readiness.', participants: ['JA', 'DK', 'SC'], kind: 'upcoming',
    takeaways: ['Pre-audit checklist finalized.'],
    actions: ['Collect required audit evidence.', 'Update engineering control documentation.', 'Review readiness in the next sync.'],
  },
  {
    id: 'sprint-23', title: 'Sprint 23 Retrospective & Continuous Improvement', team: 'Engineering', date: 'Oct 22, 2026', duration: '60mins', time: '12:00PM–1:00PM', platform: 'Google Meet', agenda: 'Reflect on Sprint 23 outcomes, capture lessons learned, and agree on improvement actions.', participants: ['JA', 'DK', 'SC', 'AR'], kind: 'recent',
    takeaways: ['The team reviewed completed work and sprint outcomes.', 'Testing handoff was identified as an improvement area.', 'The team agreed to surface blockers earlier.'],
    actions: ['Improve Cypress and end-to-end test flakiness in CI.', 'Document key deployment and API endpoints in PR templates.'],
  },
  {
    id: 'architecture-review', title: 'Architecture Review: Event-Driven Pipeline', team: 'Platform Team', date: 'Oct 21, 2026', duration: '60mins', time: '2:00PM–3:00PM', platform: 'Zoom', agenda: 'Review event flow, service boundaries, and reliability considerations for the pipeline.', participants: ['JA', 'DK', 'PP'], kind: 'recent',
    takeaways: ['Event boundaries and ownership were reviewed.', 'Retry and failure-handling behavior needs clarification.', 'Monitoring requirements were agreed at a high level.'],
    actions: ['Document the proposed event contracts.', 'Review retry and dead-letter handling.', 'Prepare an updated architecture diagram.'],
  },
  {
    id: 'design-system', title: 'Nexus Design System 2.0 Token Sync', team: 'Design Team', date: 'Oct 20, 2026', duration: '45mins', time: '10:00AM–10:45AM', platform: 'Google Meet', agenda: 'Synchronize design tokens and review component consistency for Nexus Design System 2.0.', participants: ['JA', 'MV', 'ER'], kind: 'recent',
    takeaways: ['Color and spacing tokens were reviewed.', 'Component naming consistency was discussed.', 'A small set of token updates was identified.'],
    actions: ['Publish the updated token list.', 'Apply token updates to shared components.', 'Check key screens against the updated system.'],
  },
];
