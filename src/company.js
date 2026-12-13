export const STACK_STEPS = [
  { num: '01', label: 'RESEARCH & DEVELOPMENT', desc: 'Establish the technical foundation and system architecture.' },
  { num: '02', label: 'CORE DEVELOPMENT', desc: 'Develop robotic platforms and autonomous capabilities.' },
  { num: '03', label: 'HARDWARE', desc: 'Integrate mechanisms, power systems, sensors, and controls.' },
  { num: '04', label: 'PROTOTYPE & INTEGRATION', desc: 'Bring robotic platforms and autonomous systems together.' },
  { num: '05', label: 'TESTING & VALIDATION', desc: 'Validate performance in simulated extreme environments.' },
  { num: '06', label: 'SPACE DEPLOYMENT', desc: 'Pursue flight qualification and mission partnerships.' },
];

export const FEATURED_WORK = [
  {
    id: '001',
    code: 'INFRASTRUCTURE MAINTENANCE',
    name: 'Robotics for Remote Infrastructure',
    desc: 'Robotic systems for inspecting and repairing essential infrastructure in harsh and remote environments, reducing the need to place people in hazardous operating conditions.',
    tags: ['INSPECTION', 'MAINTENANCE', 'REMOTE OPS'],
    status: 'R&D',
    path: '/robotics',
    img: '/assets/space/industrial-robot-arm.jpg',
    alt: 'Industrial robotic arm on a manufacturing line, illustrating infrastructure maintenance systems.',
  },
  {
    id: '002',
    code: 'MATERIAL HANDLING',
    name: 'Remote Resource Handling',
    desc: 'Robotic systems designed to transport and position heavy resources safely at remote worksites and future off-world outposts.',
    tags: ['TRANSPORT', 'POSITIONING', 'REMOTE OPS'],
    status: 'R&D',
    path: '/robotics',
    img: '/assets/space/robotic-arm-lab.jpg',
    alt: 'Robotic arm in an engineering laboratory, illustrating material-handling systems.',
  },
  {
    id: '003',
    code: 'AUTONOMOUS CONSTRUCTION',
    name: 'Robotic Construction Systems',
    desc: 'Long-term development of autonomous systems that can build and maintain the physical infrastructure required for lunar and Martian exploration.',
    tags: ['AUTONOMY', 'INTEGRATION', 'SPACE SYSTEMS'],
    status: 'R&D',
    path: '/systems',
    img: '/assets/space/outpost-analog.jpg',
    alt: 'Mars-analog research habitat in a desert, illustrating future outpost development.',
  },
];

export const CAPABILITIES = [
  {
    num: '01',
    title: 'AUTONOMY',
    desc: 'Sensing, perception, and control for robots working in remote environments with limited human access.',
    tags: ['PERCEPTION', 'NAVIGATION', 'CONTROL', 'REMOTE OPS'],
    path: '/research',
  },
  {
    num: '02',
    title: 'ROBOTICS',
    desc: 'Task-capable robotic platforms for infrastructure maintenance, material handling, and autonomous construction.',
    tags: ['MAINTENANCE', 'HANDLING', 'CONSTRUCTION'],
    path: '/robotics',
  },
  {
    num: '03',
    title: 'EXTREME ENVIRONMENTS',
    desc: 'Engineering systems for dependable operation in harsh, hazardous, and remote environments.',
    tags: ['DURABILITY', 'VALIDATION', 'FIELD OPS'],
    path: '/research',
  },
  {
    num: '04',
    title: 'SYSTEMS ENGINEERING',
    desc: 'Robotic platforms bring hardware, controls, sensing, and software together as one dependable system.',
    tags: ['HARDWARE', 'CONTROL', 'INTEGRATION'],
    path: '/systems',
  },
  {
    num: '05',
    title: 'MISSION OPERATIONS',
    desc: 'Developing robotic systems for remote industrial work on Earth and future lunar and Martian operations.',
    tags: ['REMOTE WORK', 'LUNAR', 'MARTIAN'],
    path: '/systems',
  },
  {
    num: '06',
    title: 'SPACE SYSTEMS',
    desc: 'A long-term roadmap toward robots that prepare and maintain outposts for lunar and Martian exploration.',
    tags: ['OUTPOSTS', 'SPACE ROBOTICS', 'ROADMAP'],
    path: '/research',
  },
];

export const FOUNDERS = [
  {
    name: 'Harinandan J V',
    role: 'Co-Founder & CEO',
    desc: 'Drives company strategy, product development, and the long-term vision for AxeomLabs.',
    linkedin: 'https://www.linkedin.com/in/harinandanjv/',
    portfolio: 'https://www.harinandan.in/',
  },
  {
    name: 'Abhishek A S',
    role: 'Co-Founder & CTO',
    desc: 'Leads technical strategy and engineering development across the company’s robotic systems.',
    linkedin: 'https://www.linkedin.com/in/abhishek-a-s',
  },
];

export const roboticsSystems = [
  { label: 'AUTONOMOUS CONSTRUCTION', desc: 'Robotic systems that can build the structures required for future exploration.' },
  { label: 'REMOTE OPERATIONS', desc: 'Near-term applications in hazardous and remote industrial environments on Earth.' },
  { label: 'SPACE DEPLOYMENT', desc: 'A long-term direction toward preparing and maintaining lunar and Martian outposts.' },
];

export const domains = [
  { label: 'Robotics Control', desc: 'Control and embedded software for dependable, task-capable robotic platforms.', code: 'FIRMWARE / RTOS' },
  { label: 'Systems Integration', desc: 'Bringing robotic platforms, sensing, and autonomous capabilities into one system.', code: 'HARDWARE / SOFTWARE' },
  { label: 'Remote Operations', desc: 'Operational interfaces and telemetry for work at hazardous and remote sites.', code: 'FIELD OPS / TELEMETRY' },
  { label: 'Testing & Validation', desc: 'Validating integrated system performance in simulated extreme environments.', code: 'PROTOTYPE / TEST' },
];

export const engineeringPhases = [
  { env: 'Core Development', primary: 'Robotic platforms and autonomy', chars: 'Develop the technical foundation and capabilities' },
  { env: 'Prototype Integration', primary: 'Robotics and system integration', chars: 'Bring platforms and autonomous systems together' },
  { env: 'Testing & Validation', primary: 'Simulated extreme environments', chars: 'Validate system performance before deployment' },
  { env: 'Space Deployment', primary: 'Flight qualification and partnerships', chars: 'Long-term mission direction' },
];

export const techResearch = [
  {
    num: '01',
    label: 'CORE DEVELOPMENT',
    title: 'Task-Capable Robotics',
    desc: 'Developing robotic platforms and autonomous capabilities for precise work in hazardous and remote environments.',
  },
  {
    num: '02',
    label: 'PROTOTYPE & INTEGRATION',
    title: 'Integrated Systems',
    desc: 'Bringing robotic platforms and autonomous capabilities together as dependable, task-ready systems.',
  },
  {
    num: '03',
    label: 'TESTING & VALIDATION',
    title: 'Extreme Environment Readiness',
    desc: 'Validating system performance in simulated extreme environments before pursuing flight qualification and mission partnerships.',
  },
  {
    num: '04',
    label: 'SPACE DEPLOYMENT',
    title: 'Outpost Preparation',
    desc: 'Long-term, robotic systems could help prepare and maintain the infrastructure needed for lunar and Martian exploration.',
  },
];

export const scienceResearch = [
  { num: '01', label: 'INFRASTRUCTURE MAINTENANCE', desc: 'Inspecting and repairing essential systems in harsh and remote environments.' },
  { num: '02', label: 'MATERIAL HANDLING', desc: 'Transporting and positioning heavy resources safely where human access is limited.' },
  { num: '03', label: 'AUTONOMOUS CONSTRUCTION', desc: 'Building physical structures without requiring people to be present at the worksite.' },
  { num: '04', label: 'REMOTE INDUSTRIAL OPERATIONS', desc: 'Near-term applications for robotic systems in hazardous and remote operations on Earth.' },
  { num: '05', label: 'EXTREME ENVIRONMENTS', desc: 'Engineering robotic systems for precision, performance, and dependable operation in demanding conditions.' },
  { num: '06', label: 'RESEARCH & DEVELOPMENT', desc: 'Establishing the technical foundation and system architecture for future robotic platforms.' },
  { num: '07', label: 'CORE DEVELOPMENT', desc: 'Developing the robotic platforms and autonomous capabilities required for the mission.' },
  { num: '08', label: 'PROTOTYPE INTEGRATION', desc: 'Building and demonstrating integrated robotic systems.' },
  { num: '09', label: 'TESTING & VALIDATION', desc: 'Evaluating performance in simulated extreme environments.' },
  { num: '10', label: 'LUNAR & MARTIAN OUTPOSTS', desc: 'Long-term preparation and maintenance of infrastructure for lunar and Martian exploration.' },
];
