package com.mango.core.common.util;

public class PhoneNumberUtil {

    public static String format(String raw) {
        if (raw == null || raw.isEmpty()) {
            return null;
        }

        String cleaned = raw.replaceAll("[^0-9]", "");

        if (cleaned.startsWith("82")) {
            cleaned = cleaned.replaceFirst("82", "0");
        }

        return cleaned;
    }
}
