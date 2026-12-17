import stories from '../content/news.json' with { type: 'json' }

export const news = [...stories].sort((a, b) => b.date.localeCompare(a.date))
const formatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
export const formatNewsDate = date => formatter.format(new Date(date))
export const storyPath = story => '/news/' + story.id
