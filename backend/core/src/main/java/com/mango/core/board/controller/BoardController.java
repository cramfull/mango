package com.mango.core.board.controller;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.board.dto.response.CreatePostResponseDto;
import com.mango.core.board.service.BoardService;
import com.mango.core.common.dto.BaseResponse;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

//TODO. 인증 개발 시 권한 처리하기
@RestController
@RequestMapping("/api/v1/boards")
@RequiredArgsConstructor
public class BoardController {

    private final BoardService boardService;

    @PostMapping
    public ResponseEntity<BaseResponse<CreatePostResponseDto>> savePost(
        @RequestBody CreatePostRequestDto createPostRequestDto) {

        CreatePostResponseDto createPostResponseDto = boardService.savePost(createPostRequestDto,
            1L); // TODO. Auth 개발시 추후 수정해야 함.

        URI location = ServletUriComponentsBuilder
            .fromCurrentRequest()        // 현재 요청 주소 (http://localhost:8080/api/v1/posts)
            .path("/{id}")               // 경로 추가
            .buildAndExpand(createPostResponseDto.boardId()) 
            .toUri();

        return ResponseEntity.created(location)
            .body(BaseResponse.success("게시글 작성에 성공했습니다.", createPostResponseDto));
    }

}
