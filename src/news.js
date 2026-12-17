export const news = [
  {
    id: 'pnqn-1-airflow', date: '2026-12-17', category: 'Research film',
    title: 'Airflow over PNQN 1',
    summary: 'Follow the white streaks across Concept C, the current shape of our civil research aircraft. The overhead view shows how air moves around the fixed model in a simulation at Mach 0.98.',
    detail: 'Warm colours mark higher pressure and cool colours mark lower pressure. The streaks show direction at an illustrative speed. Whether the aircraft can sustain supersonic flight and recover safely remains an open question.',
    video: '/news/pnqn-1-symmetric-flow.mp4', poster: '/news/pnqn-1-flow.jpg',
  },
  {
    id: 'pnqn-1-mesh', date: '2026-12-17', category: 'Development',
    title: 'Why we are checking the airflow grid',
    summary: 'We ran the same PNQN 1 shape and airflow through three computational grids. The predicted lift changed sign as the grid became finer. We need more consistent results before we can use these simulations to judge the aircraft’s balance.',
  },
  {
    id: 'mission-infrastructure', date: '2026-12-14', category: 'Roadmap',
    title: 'A network that successive missions could share',
    summary: 'Our proposed orbital relays would connect surface stations with Earth. Local data centers would keep observations and mission plans available during gaps in contact. The systems are in the research and design stage.',
    href: '/systems', link: 'Explore the proposed systems',
  },
  {
    id: 'pnqn-1-initial-studies', date: '2026-12-04', category: 'Development',
    title: 'PNQN 1 enters the simulation record',
    summary: 'Early design files and solver runs established a reference for later aircraft shapes. The team began comparing what changed when it adjusted the angle between the model and the incoming air.',
  },
  {
    id: 'sentinel', date: '2026-05-15', category: 'Project archive',
    title: 'SENTINEL at the ANVIL Hackathon',
    summary: 'Built for the Omium-sponsored track, SENTINEL investigates infrastructure failures, proposes a repair, checks the recovery and records what happened.',
    href: 'https://github.com/AxeomLabs/SENTINEL', link: 'View SENTINEL',
  },
  {
    id: 'sensorprophet', date: '2026-01-31', category: 'Project archive',
    title: 'SensorProphet explores predictive maintenance',
    summary: 'SensorProphet used anomaly detection to identify unusual patterns in sensor data. The project repository is archived and remains available to read.',
    href: 'https://github.com/AxeomLabs/SensorProphet', link: 'View the archive',
  },
]
