package com.mango.core.board.controller;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.board.dto.request.UpdatePostRequestDto;
import com.mango.core.board.dto.response.CreatePostResponseDto;
import com.mango.core.board.dto.response.PostDetailResponseDto;
import com.mango.core.board.dto.response.RecentPostResponseDto;
import com.mango.core.board.dto.response.UpdatePostResponseDto;
import com.mango.core.board.service.BoardService;
import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.dto.ListResponseDto;
import jakarta.validation.Valid;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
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
        @RequestBody @Valid CreatePostRequestDto createPostRequestDto) {

        CreatePostResponseDto createPostResponseDto = boardService.savePost(createPostRequestDto,
            1L); // TODO. 이런 거 Auth 개발시 추후 수정해야 함.

        URI location = ServletUriComponentsBuilder
            .fromCurrentRequest()
            .path("/{id}")
            .buildAndExpand(createPostResponseDto.boardId())
            .toUri();

        return ResponseEntity.created(location)
            .body(BaseResponse.success("게시글 작성에 성공했습니다.", createPostResponseDto));
    }

    @PatchMapping("/{boardId}")
    public ResponseEntity<BaseResponse<UpdatePostResponseDto>> updatePost(
        @PathVariable long boardId, @RequestBody @Valid
    UpdatePostRequestDto updatePostRequestDto) {

        UpdatePostResponseDto updatePostResponseDto = boardService.updatePost(boardId, 1L,
            updatePostRequestDto); // TODO. 권한

        return ResponseEntity.ok(BaseResponse.success("게시글 수정에 성공했습니다.", updatePostResponseDto));
    }

    @DeleteMapping("/{boardId}")
    public ResponseEntity<BaseResponse<Void>> deletePost(@PathVariable Long boardId) {

        boardService.deletePost(boardId, 1L);

        return ResponseEntity.ok(BaseResponse.success("게시글 삭제에 성공했습니다."));
    }

    @GetMapping("/{boardId}")
    public ResponseEntity<BaseResponse<PostDetailResponseDto>> getPostDetail(@PathVariable Long boardId){
        PostDetailResponseDto postDetailResponseDto = boardService.getPostDetail(boardId, 1L);

        return ResponseEntity.ok(BaseResponse.success("게시글 조회에 성공했습니다.", postDetailResponseDto));
    }

}
