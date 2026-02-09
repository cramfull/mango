package com.mango.core.common.util;

import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.solapi.sdk.SolapiClient;
import com.solapi.sdk.message.model.Message;
import com.solapi.sdk.message.service.DefaultMessageService;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class SmsUtil {

    @Value("${solapi.sms.apiKey}")
    private String apiKey;

    @Value("${solapi.sms.secretKey}")
    private String secretKey;

    @Value("${solapi.sms.senderPhone}")
    private String senderPhone;

    private DefaultMessageService messageService;

    @PostConstruct
    public void init() {
        this.messageService = SolapiClient.INSTANCE.createInstance(apiKey, secretKey);
    }

    public void sendOne(String to, String verificationCode) {

        Message message = new Message();
        message.setFrom(senderPhone);
        message.setTo(to);
        message.setText("[MANGO]\n인증번호: [" + verificationCode + "]\n타인에게는 절대 알려주지 마세요!");
        log.info("[SMS] 인증번호 발송: {}", verificationCode);

        // TODO: 서비스할 때 주석 해제!
        try {
            messageService.send(message);
        } catch (Exception e) {
            log.error("[SMS 발송 실패 상세 사유]: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_CODE_SEND_FAILED);
        }
    }

}
