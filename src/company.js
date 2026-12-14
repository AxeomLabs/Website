export const FEATURED_WORK = [
  {
    area: 'Communications',
    title: 'Orbital relays',
    desc: 'Relay spacecraft extend coverage to sites without a direct line of sight to Earth.',
    path: '/systems#relays',
    img: '/assets/space/moon-surface.jpg',
    alt: 'Craters near the edge of daylight on the Moon',
  },
  {
    area: 'Computing',
    title: 'Surface data centers',
    desc: 'Local servers process observations and keep mission data available between transmissions.',
    path: '/systems#data-centers',
    img: '/assets/space/robot-control-board.jpg',
    alt: 'A processor on a circuit board',
  },
  {
    area: 'Operations',
    title: 'Mission scheduling',
    desc: 'A local server schedules tasks around available power, daylight and mission priorities.',
    path: '/systems#roadmap',
    img: '/assets/space/planetary-rover-test.jpg',
    alt: 'A rover prototype on rocky terrain at a test facility',
  },
]

export const FOUNDERS = [
  {
    name: 'Harinandan J V',
    role: 'Co-Founder & CEO',
    desc: 'Leads company strategy and product development.',
    linkedin: 'https://www.linkedin.com/in/harinandanjv/',
    portfolio: 'https://www.harinandan.in/',
  },
  {
    name: 'Abhishek A S',
    role: 'Co-Founder & CTO',
    desc: 'Leads systems design and engineering.',
    linkedin: 'https://www.linkedin.com/in/abhishek-a-s',
  },
]

export const roboticsProjects = [
  {
    id: 'infrastructure',
    name: 'Surface construction',
    desc: 'To assemble an antenna, one robot could hold the mast in position while a second secures it. A local server would coordinate the sequence while each robot controls its own movements.',
    area: 'Assembly',
    img: '/assets/space/outpost-analog.jpg',
    alt: 'A desert research station used to simulate a Mars outpost',
  },
  {
    id: 'handling',
    name: 'Equipment recovery',
    desc: 'A service robot could locate a stranded rover using its last reported position, inspect it for damage and relay the findings. A mission team could then authorize a repair or recovery.',
    area: 'Maintenance',
    img: '/assets/space/robotic-arm-lab.jpg',
    alt: 'A robotic arm in a laboratory',
  },
]

export const sampleReturn = [
  {
    label: 'Location records',
    desc: 'The collecting rover logs each container’s identity and location for a later retrieval mission.',
  },
  {
    label: 'Retrieval',
    desc: 'A recovery robot matches each container to its record and checks the seal before transport.',
  },
  {
    label: 'Transfer',
    desc: 'The robot delivers the containers to a return vehicle and records the handover.',
  },
]

export const relayDesign = [
  {
    label: 'Coverage',
    desc: 'A lander on the far side of the Moon could send observations to an orbiter as it passes overhead.',
  },
  {
    label: 'Data delivery',
    desc: 'The orbiter would store the observations until it could forward them to Earth. An urgent status report could take priority over a survey image.',
  },
  {
    label: 'Shared access',
    desc: 'Different operators could reserve time on the same relay while retaining control of their own data and commands.',
  },
]

export const surveySteps = [
  {
    phase: 'Planning',
    owner: 'Mission control',
    detail: 'The team sends an observation plan with priorities and power limits to Mars.',
  },
  {
    phase: 'Scheduling',
    owner: 'Surface server',
    detail: 'The server schedules close-ups of exposed rock before the crater wall falls into shadow.',
  },
  {
    phase: 'Execution',
    owner: 'Rover',
    detail: 'The rover checks its available power, captures the images and starts the next approved survey.',
  },
  {
    phase: 'Data return',
    owner: 'Surface server and orbiter',
    detail: 'The server sends the first images through an orbital relay while the rover continues its survey.',
  },
]

export const researchTopics = [
  {
    label: 'Communications',
    title: 'Bandwidth allocation',
    desc: 'How should a relay divide a short contact window between time-sensitive alerts and large scientific datasets?',
  },
  {
    label: 'Computing',
    title: 'Data synchronization',
    desc: 'Which maps and reference materials need local copies, and how often should the network update them?',
  },
  {
    label: 'Autonomy',
    title: 'Decision authority',
    desc: 'Which changes to a mission plan can a local scheduler make within approved limits, and which require a new decision from Earth?',
  },
  {
    label: 'Robotics',
    title: 'Coordinated assembly',
    desc: 'If two robots lose contact with their server during assembly, how can they confirm a joint is secure before releasing it?',
  },
]

export const researchScenarios = [
  {
    group: 'Networks',
    items: [
      {
        label: 'Interrupted transfer',
        desc: 'Measure how much data must be retransmitted when a link fails partway through a transfer.',
      },
      {
        label: 'Data freshness',
        desc: 'Track the age of local map data and identify changes that have yet to reach the surface.',
      },
      {
        label: 'Duplicate commands',
        desc: 'Verify that a repeated command produces a single action, even after a server restart.',
      },
    ],
  },
  {
    group: 'Robots',
    items: [
      {
        label: 'Power limits',
        desc: 'Compare how much work different schedules complete while preserving enough energy for the return journey.',
      },
      {
        label: 'Loss of contact',
        desc: 'Check that a robot stays within its approved tasks and operating area when the server becomes unavailable.',
      },
      {
        label: 'Shared equipment',
        desc: 'Assess how two robots resolve competing requests for the same tool or component.',
      },
    ],
  },
]
