package com.mango.auction.bid.service;

import com.mango.auction.bid.entity.Bid;

public interface DeliveryService {

    void saveDelivery(Bid bid, Long addressId);
}
