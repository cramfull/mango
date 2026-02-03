import authClient from "../../authClient";

export const postBids = async (
  auctionId: number,
  requestPrice: number,
  addressId: number,
) => {
  const response = await authClient.post(`/auction/api/v1/auctions/${auctionId}/bids`, {
    requestPrice: requestPrice,
    addressId: addressId,
  });

  return response.data;
};
