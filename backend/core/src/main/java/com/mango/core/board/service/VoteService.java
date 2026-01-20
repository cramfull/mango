package com.mango.core.board.service;

import com.mango.core.board.dto.request.VoteRequestDto;
import com.mango.core.board.dto.response.VoteResponseDto;

public interface VoteService {

    VoteResponseDto vote(Long userId, Long boardId, VoteRequestDto voteRequestDto);

    void cancelVote(Long userId, Long boardId);

    VoteResponseDto changeVote(Long userId, Long boardId, VoteRequestDto voteRequestDto);
}
