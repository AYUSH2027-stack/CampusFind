export function toPublicItem(item) {
  return {
    id: item._id.toString(),
    type: item.type,
    title: item.title,
    category: item.category,
    description: item.description,
    location: item.location,
    dateOccurred: item.dateOccurred,
    imageUrl: item.imageUrl ?? null,
    reporterName: item.reporterName,
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export function toPublicClaimAck(claim) {
  return {
    id: claim._id.toString(),
    item: claim.item.toString(),
    claimantName: claim.claimantName,
    status: claim.status,
    createdAt: claim.createdAt,
  };
}
