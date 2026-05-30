export const paginate = (query, totalCount) => {
  const page  = Math.max(1, parseInt(query.page  ?? 1,  10))
  const limit = Math.min(100, Math.max(1, parseInt(query.limit ?? 10, 10)))
  const skip  = (page - 1) * limit

  return {
    skip,
    limit,
    meta: {
      totalCount,
      totalPages : Math.ceil(totalCount / limit),
      currentPage: page,
      hasNextPage: page < Math.ceil(totalCount / limit),
      hasPrevPage: page > 1,
    },
  }
}