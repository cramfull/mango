package com.mango.auction.bid.service.impl;

import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.entity.Delivery;
import com.mango.auction.bid.repository.BidRepository;
import com.mango.auction.bid.repository.DeliveryRepository;
import com.mango.auction.bid.service.DeliveryService;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.user.entity.Address;
import com.mango.auction.user.repository.AddressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DeliveryServiceImpl implements DeliveryService {

    private final AddressRepository addressRepository;
    private final DeliveryRepository deliveryRepository;

    @Override
    public void saveDelivery(Bid bid, Long addressId) {
        Address address = addressRepository.findById(addressId)
            .orElseThrow(() -> new CustomException(ErrorCode.ADDRESS_NOT_FOUND));

        deliveryRepository.save(
            Delivery.builder()
                .bid(bid)
                .name(address.getName())
                .phoneNumber(address.getPhoneNumber())
                .address(address.getAddress())
                .addressDetail(address.getAddressDetail())
                .zipCode(address.getZipcode())
                .build()
        );
    }
}
