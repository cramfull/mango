package com.mango.core.board.controller;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.board.service.BoardService;
import com.mango.core.common.dto.BaseResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

//TODO. 인증 개발 시 권한 처리하기
@RestController
@RequestMapping("/api/v1/boards")
@RequiredArgsConstructor
public class BoardController {

    private final BoardService boardService;
    @PostMapping
    public ResponseEntity<BaseResponse<?>> savePost(
        @RequestBody CreatePostRequestDto createPostRequestDto) {

        boardService.savePost(createPostRequestDto, 1L); // TODO. Auth 개발시 추후 수정해야 함.

        return ResponseEntity.ok(
            BaseResponse.success("게시판 리스트 조회에 성공했습니다.", null)
        );
    }
    
}
