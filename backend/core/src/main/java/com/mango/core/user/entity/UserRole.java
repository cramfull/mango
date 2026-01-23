package com.mango.core.user.entity;

public enum UserRole {
    ADMIN, GUEST, USER;

    public String getAuthority() {
        return "ROLE_" + this.name();
    }
}
