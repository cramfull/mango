package com.mango.core.auth.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

@Component
public class CookieUtil {

    private final boolean isSecure;

    public CookieUtil(@Value("${app.auth.cookie.secure}") boolean isSecure) {
        this.isSecure = isSecure;
    }

    public void addCookie(HttpServletResponse response, String name, String value,
        int maxAge) {
        addCookie(response, name, value, maxAge, true, "/");
    }

    public void addCookie(HttpServletResponse response, String name, String value,
        int maxAge, boolean isHttpOnly, String path) {

        ResponseCookie cookie = ResponseCookie.from(name, value)
            .path(path)
            .httpOnly(isHttpOnly)
            .maxAge(maxAge)
            .secure(isSecure) // Configurable Secure
            .build();

        response.addHeader("Set-Cookie", cookie.toString());
    }

    public void deleteCookie(HttpServletRequest request, HttpServletResponse response,
        String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (cookie.getName().equals(name)) {
                    ResponseCookie deleteCookie = ResponseCookie.from(name, "")
                        .path("/")
                        .maxAge(0)
                        .httpOnly(true)
                        .secure(isSecure)
                        .build();
                    response.addHeader("Set-Cookie", deleteCookie.toString());
                }
            }
        }
    }

    public Optional<Cookie> getCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (cookie.getName().equals(name)) {
                    return Optional.of(cookie);
                }
            }
        }
        return Optional.empty();
    }

    public String serialize(Object object) {
        return java.util.Base64.getUrlEncoder()
            .encodeToString(org.springframework.util.SerializationUtils.serialize(object));
    }

    public <T> T deserialize(Cookie cookie, Class<T> cls) {
        return cls.cast(org.springframework.util.SerializationUtils.deserialize(
            java.util.Base64.getUrlDecoder().decode(cookie.getValue())));
    }
}
