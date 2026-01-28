package com.mango.core.board.controller;

import com.mango.core.board.dto.request.VoteRequestDto;
import com.mango.core.board.dto.response.VoteResponseDto;
import com.mango.core.board.service.VoteService;
import com.mango.core.common.dto.BaseResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// TODO. 권한 처리
@RestController
@RequestMapping("/api/v1/boards")
@RequiredArgsConstructor
public class VoteController {

    private final VoteService voteService;

    @PostMapping("/{boardId}/votes")
    public ResponseEntity<BaseResponse<VoteResponseDto>> votePost(@PathVariable Long boardId,
        @RequestBody VoteRequestDto voteRequestDto, @RequestHeader("X-USER-ID") Long userId) {

        VoteResponseDto voteResponseDto = voteService.vote(userId, boardId, voteRequestDto);

        return ResponseEntity.ok(BaseResponse.success("투표에 성공했습니다.", voteResponseDto));
    }

    @DeleteMapping("/{boardId}/votes")
    public ResponseEntity<BaseResponse<Void>> cancelVote(@PathVariable Long boardId,
        @RequestHeader("X-USER-ID") Long userId) {

        voteService.cancelVote(userId, boardId);
        return ResponseEntity.ok(BaseResponse.success("투표가 취소됐습니다."));
    }

    @PatchMapping("/{boardId}/votes")
    public ResponseEntity<BaseResponse<VoteResponseDto>> changeVote(@PathVariable Long boardId,
        @RequestBody VoteRequestDto voteRequestDto, @RequestHeader("X-USER-ID") Long userId) {

        VoteResponseDto voteResponseDto = voteService.changeVote(userId, boardId, voteRequestDto);

        return ResponseEntity.ok(BaseResponse.success("투표를 변경했습니다.", voteResponseDto));
    }
}
