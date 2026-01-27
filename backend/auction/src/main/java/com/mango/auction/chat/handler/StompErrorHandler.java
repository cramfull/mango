package com.mango.auction.chat.handler;

import java.nio.charset.StandardCharsets;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.StompSubProtocolErrorHandler;

@Component
@Slf4j
public class StompErrorHandler extends StompSubProtocolErrorHandler {

    public StompErrorHandler() {
        super();
    }

    @Override
    public Message<byte[]> handleClientMessageProcessingError(Message<byte[]> clientMessage,
        Throwable ex) {
        String errorMessage = ex.getMessage();

        if (ex instanceof MessageDeliveryException) {
            errorMessage = ex.getCause().getMessage();
        }

        log.error("STOMP error : {}", errorMessage);

        return super.handleClientMessageProcessingError(clientMessage, ex);
    }

    private Message<byte[]  > prepareErrorMessage(String errorMessage) {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.ERROR);

        accessor.setMessage(errorMessage);
        accessor.setLeaveMutable(true);

        return MessageBuilder.createMessage(
            errorMessage.getBytes(StandardCharsets.UTF_8),
            accessor.getMessageHeaders()
        );
    }
}
