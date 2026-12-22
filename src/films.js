import runs from './pages/walk-results.json' with { type: 'json' }
import { news, storyPath } from './news.js'

// Every player URL has a real HTML document and a way back, including when
// opened in a new tab or when the browser blocks the application scripts.
const walking = '/news/how-thon-doe-walks'
export const films = {
  '/watch-mission': {
    title: 'Our mission', src: '/assets/mission.mp4', poster: '/assets/stills/0.webp',
    back: '/', label: 'Overview',
  },
  '/watch-walk': {
    title: 'Thon Doe walking', src: '/news/stride.mp4', poster: '/news/stride.jpg',
    back: '/news', label: 'News & Events',
  },
  '/watch-reach': {
    title: 'Thon Doe P02 · Moving panel', src: '/news/thon-doe-p02.mp4', poster: '/news/thon-doe-p02.jpg',
    back: '/news/introducing-thon-doe#behavior', label: 'Simulation results',
  },
}
for (const [id, run] of Object.entries(runs)) {
  films['/watch-' + id] = {
    title: run.name, src: '/news/' + id + '.mp4', poster: '/news/' + id + '.jpg',
    back: walking + '#behavior', label: 'Push tests',
  }
}
for (const item of news.filter(item => item.video)) {
  films['/watch-story-' + item.id] = {
    title: item.title, src: item.video, poster: item.poster,
    back: storyPath(item) + '#film', label: 'Article',
  }
}
