export const sortByDate = (dateA: string, dateB: string) =>
  new Date(dateB).valueOf() - new Date(dateA).valueOf()


export const sortComments = (comments: { createdAt: string }[]) => {
  if (!comments || !Array.isArray(comments)) {
    return []
  }

  // Create a shallow copy of the comments array
  const sortedComments = [...comments]

  // Sort the comments by their createdAt date in descending order
  sortedComments.sort((itemA, itemB) => sortByDate(itemA.createdAt, itemB.createdAt))

  return sortedComments
}