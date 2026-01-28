package com.mango.core.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Entity
@Table(name = "addresses")
public class Address {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @NotNull
    @Column(length = 20)
    private String name;

    @NotNull
    @Column(name = "phone_number", length = 11)
    private String phoneNumber;

    @NotNull
    @Column(length = 10)
    private String zipcode;

    @NotNull
    private String address;

    @Column(name = "address_detail")
    private String addressDetail;

    @NotNull
    @Column(length = 50)
    private String alias;

    @NotNull
    private Boolean isDefault;

    public static Address create(User user, String name, String phoneNumber, String zipcode,
        String address,
        String addressDetail) {
        return Address.builder()
            .user(user)
            .name(name)
            .phoneNumber(phoneNumber)
            .zipcode(zipcode)
            .address(address)
            .addressDetail(addressDetail)
            .alias(address)
            .isDefault(true)
            .build();
    }

    public void changeDefaultStatus(boolean isDefault) {
        this.isDefault = isDefault;
    }

    public void update(String name, String phoneNumber, String zipcode, String address,
        String addressDetail, String alias, Boolean isDefault) {
        if (name != null) {
            this.name = name;
        }
        if (phoneNumber != null) {
            this.phoneNumber = phoneNumber;
        }
        if (zipcode != null) {
            this.zipcode = zipcode;
        }
        if (address != null) {
            this.address = address;
        }
        if (addressDetail != null) {
            this.addressDetail = addressDetail;
        }
        if (alias != null) {
            this.alias = alias;
        }
        if (isDefault != null) {
            this.isDefault = isDefault;
        }
    }
}
