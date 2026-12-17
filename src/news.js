import stories from '../content/news.json' with { type: 'json' }

export const news = stories
export const storyPath = story => '/news/' + story.id
