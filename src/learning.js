export const emptyDraft = { title: '', courseTag: 'General', content: '', dueDate: '', courseId: '' }

export function subjectName(course) {
  return course.subject?.replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Uncategorized'
}

export function progressFor(course, progress) {
  const topics = [...new Set(course.topics || [])]
  const groups = [
    { title: 'Overview & Core Concepts', tasks: [
      ['overview', 'Read the overview of ' + course.title],
      ['concepts', 'Explain the central idea in your own words'],
    ] },
    { title: 'Key Topics Review', tasks: topics.length
      ? topics.map(topic => ['topic:' + topic, 'Review ' + topic])
      : [['topics', 'Identify and review the main topics']] },
    { title: 'Applied Practice', tasks: [['practice', 'Apply one concept to a real example']] },
    { title: 'Summary Note', tasks: [['summary', 'Write a short summary in Course Notes']] },
  ]
  const checked = progress[course.id] || {}
  const tasks = groups.flatMap(group => group.tasks)
  const done = tasks.filter(([id]) => checked[id] === true).length
  const percent = Math.round(100 * done / tasks.length)
  return { groups, checked, done, total: tasks.length, percent }
}

export function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function reminderStatus(dueDate, today) {
  if (dueDate < today) return 'Overdue'
  const soon = new Date(today + 'T12:00:00')
  soon.setDate(soon.getDate() + 7)
  return dueDate <= dateKey(soon) ? 'Due Soon' : 'Upcoming'
}
