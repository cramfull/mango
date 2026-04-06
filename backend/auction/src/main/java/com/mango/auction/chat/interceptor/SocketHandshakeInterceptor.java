package com.mango.auction.chat.interceptor;

import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.user.repository.UserRepository;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.support.HttpSessionHandshakeInterceptor;

@Component
@RequiredArgsConstructor
public class SocketHandshakeInterceptor extends HttpSessionHandshakeInterceptor {

    private final UserRepository userRepository;

    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response,
        WebSocketHandler wsHandler, Map<String, Object> attributes) throws Exception {

        Long userId = Long.parseLong(request.getHeaders().getFirst("X-USER-ID"));
        String nickname = userRepository.findById(userId).orElseThrow(() -> new CustomException(
            ErrorCode.USER_NOT_FOUND)).getNickname();

        attributes.put("userId", userId);
        attributes.put("nickname", nickname);

        return true;
    }

}
