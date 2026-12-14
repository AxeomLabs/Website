export const STACK_STEPS = [
  { num: '01', label: 'Connect missions', desc: 'Use relays to link spacecraft and bases on the Moon and Mars with Earth and with each other.' },
  { num: '02', label: 'Store data locally', desc: 'Keep maps, mission plans and copies of websites close to the people and machines using them.' },
  { num: '03', label: 'Schedule the work', desc: 'Give a local server a list of approved tasks so it can assign work as robots become available.' },
  { num: '04', label: 'Share the network', desc: 'Let other companies and space agencies use the same relays and data centers for their missions.' },
  { num: '05', label: 'Build on site', desc: 'Send robots ahead of a crew to assemble equipment, test it and make repairs.' },
];

export const FEATURED_WORK = [
  {
    code: 'Communication relays',
    desc: 'An orbiter could pick up a message from a rover, hold it until Earth is in view and pass it on.',
    status: 'Research',
    path: '/systems#relays',
    img: '/assets/space/moon-surface.jpg',
    alt: 'Craters near the edge of daylight on the Moon',
  },
  {
    code: 'Local data centers',
    desc: 'On Mars, you could open a locally stored Wikipedia article while the server downloads the latest edits from Earth.',
    status: 'Research',
    path: '/systems#data-centers',
    img: '/assets/space/robot-control-board.jpg',
    alt: 'A processor on a circuit board',
  },
  {
    code: 'Mission planning',
    desc: 'A server on Mars could give a rover its next job while photos from the last one are still on their way to Earth.',
    status: 'Research',
    path: '/systems#roadmap',
    img: '/assets/space/planetary-rover-test.jpg',
    alt: 'A rover prototype on rocky terrain at a test facility',
  },
];

export const CAPABILITIES = [
  {
    num: '01',
    title: 'A missed connection',
    desc: 'If a link drops halfway through a transfer, we want the next relay to pick up where the last one left off.',
    tags: ['Relays', 'File transfers'],
    path: '/research',
  },
  {
    num: '02',
    title: 'An outdated map',
    desc: 'A crew should be able to see when a map last changed and which areas still need an update from Earth.',
    tags: ['Local storage', 'Updates'],
    path: '/systems',
  },
  {
    num: '03',
    title: 'A change of plans',
    desc: 'If a rover runs low on power, its server could move a survey to the next day and leave time to get back to base.',
    tags: ['Scheduling', 'Power limits'],
    path: '/research',
  },
  {
    num: '04',
    title: 'Two missions, one relay',
    desc: 'Two teams may need the same link at once. We’re looking at how an urgent equipment alert could go ahead of a routine photo transfer.',
    tags: ['Shared access', 'Priorities'],
    path: '/systems',
  },
  {
    num: '05',
    title: 'A stranded rover',
    desc: 'If a rover gets stuck, another robot could use its last known position and photos of the area to find it and check for damage.',
    tags: ['Robotics', 'Recovery'],
    path: '/robotics',
  },
];

export const FOUNDERS = [
  {
    name: 'Harinandan J V',
    role: 'Co-Founder & CEO',
    desc: 'Leads product development and sets the direction for AxeomLabs.',
    linkedin: 'https://www.linkedin.com/in/harinandanjv/',
    portfolio: 'https://www.harinandan.in/',
  },
  {
    name: 'Abhishek A S',
    role: 'Co-Founder & CTO',
    desc: 'Leads engineering and guides the design of our systems.',
    linkedin: 'https://www.linkedin.com/in/abhishek-a-s',
  },
];

export const roboticsProjects = [
  {
    id: 'infrastructure',
    name: 'Setting up a base.',
    desc: 'A mission team could send the assembly plan to Mars before the robots arrive. A local server would coordinate the work as one robot positions an antenna and another connects it to power.',
    tags: ['Construction', 'Assembly'],
    img: '/assets/space/outpost-analog.jpg',
    alt: 'A desert research station used to simulate a Mars outpost',
  },
  {
    id: 'handling',
    name: 'Getting a rover moving again.',
    desc: 'After a dust storm, a robot could check a stranded rover, clear dust from its solar panels or replace a damaged part. We want to find out which repairs a robot could make on site.',
    tags: ['Maintenance', 'Recovery'],
    img: '/assets/space/robotic-arm-lab.jpg',
    alt: 'A robotic arm in a laboratory',
  },
];

export const roboticsSystems = [
  { label: 'Find the samples', desc: 'A rover could record where it left each sample and share the location with a recovery robot.' },
  { label: 'Collect them', desc: 'The robot would need to identify the right containers, pick them up and check that the seals are intact.' },
  { label: 'Prepare for return', desc: 'The robot could carry the containers to a return vehicle for the trip back to Earth.' },
];

export const domains = [
  {
    label: 'Orbital relays',
    desc: 'A rover on the far side of the Moon could send data to an orbiter. The orbiter could pass it on when Earth comes into view.',
  },
  {
    label: 'Local data centers',
    desc: 'A crew could retrieve maps, manuals and web pages from a nearby server even during a break in contact with Earth.',
  },
  {
    label: 'Mission scheduling',
    desc: 'A server on the surface could assign work to robots using priorities and limits set by the mission team.',
  },
  {
    label: 'Shared access',
    desc: 'Space agencies and companies could use the same relays and servers while keeping their mission data separate.',
  },
];

export const engineeringPhases = [
  { env: 'Send the plan', primary: 'Mission team on Earth', chars: 'The team requests close-ups of two rock layers and a wide view of the crater.' },
  { env: 'Set the order', primary: 'Server on Mars', chars: 'The server puts the close-ups first, before the rocks fall into shadow.' },
  { env: 'Take the photos', primary: 'Rover', chars: 'The rover finishes mapping the rim, checks its battery and starts taking close-ups.' },
  { env: 'Send the results', primary: 'Server and relay', chars: 'The server sends the first photos back through a relay while the rover takes the wide shot.' },
];

export const techResearch = [
  {
    num: '01',
    label: 'Communications',
    title: 'Which data goes first?',
    desc: 'A relay has time to send only part of a rover’s survey. Could a few previews help scientists choose which full images to request next?',
  },
  {
    num: '02',
    label: 'Local storage',
    title: 'What should stay on site?',
    desc: 'A crew may need repair manuals, maps and parts of the web at short notice. How much storage and bandwidth would it take to keep those copies up to date?',
  },
  {
    num: '03',
    label: 'Mission planning',
    title: 'Who can change the plan?',
    desc: 'A rover has less power than expected. Which tasks can a local server postpone, and which changes need approval from Earth?',
  },
  {
    num: '04',
    label: 'Robotic construction',
    title: 'How do robots work together?',
    desc: 'One robot holds an antenna in place while another secures it. How can they confirm it’s safe to let go if they lose contact with the server?',
  },
];

export const scienceResearch = [
  { num: '01', label: 'Lost contact', desc: 'Cut the link halfway through a file transfer and check whether it resumes where it stopped.' },
  { num: '02', label: 'Old copies', desc: 'Open a map offline and check that the crew can tell when it was last updated.' },
  { num: '03', label: 'Duplicate messages', desc: 'Send the same instruction twice and check that the server schedules it only once.' },
  { num: '04', label: 'Shared relays', desc: 'Give two missions the same transmission window and measure how long each waits.' },
  { num: '05', label: 'Server restart', desc: 'Restart the server mid-task and check that it remembers which jobs are still running.' },
  { num: '06', label: 'Blocked route', desc: 'Place an obstacle on a planned route and check whether the rover stays within its approved area.' },
  { num: '07', label: 'Low power', desc: 'Reduce the available charge and see which jobs the rover can finish while keeping enough power to return.' },
  { num: '08', label: 'Missing parts', desc: 'Remove a part from an assembly kit and check whether the robot reports what it needs before it starts.' },
  { num: '09', label: 'Lost instructions', desc: 'Disconnect a robot from its server and check that it stops at the end of its approved task list.' },
  { num: '10', label: 'Conflicting plans', desc: 'Send two robots to collect the same part and check whether they spot the conflict before either moves.' },
];
