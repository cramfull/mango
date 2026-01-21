package com.mango.core.board.service.impl;

import com.mango.core.board.dto.request.VoteRequestDto;
import com.mango.core.board.dto.response.VoteResponseDto;
import com.mango.core.board.entity.UserVote;
import com.mango.core.board.entity.Vote;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.board.repository.UserVoteRepository;
import com.mango.core.board.repository.VoteRepository;
import com.mango.core.board.service.VoteService;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Transactional(readOnly = true)
@Service
@RequiredArgsConstructor
public class VoteServiceImpl implements VoteService {

    private final VoteRepository voteRepository;
    private final UserVoteRepository userVoteRepository;
    private final BoardRepository boardRepository;
    private final UserRepository userRepository;

    @Transactional
    @Override
    public VoteResponseDto vote(Long userId, Long boardId, VoteRequestDto voteRequestDto) {

        checkExistPost(boardId);

        Vote vote = voteRepository.findByBoardId(boardId).orElseThrow(() -> new CustomException(
            ErrorCode.VOTE_NOT_FOUND, "투표 정보가 없습니다."));

        if (userVoteRepository.existsByUserIdAndVoteId(userId, vote.getId())) {
            throw new CustomException(ErrorCode.ALREADY_VOTED, "이미 투표에 참여하셨습니다.");
        }

        User user = userRepository.getReferenceById(userId);

        UserVote userVote = UserVote.builder()
            .user(user)
            .vote(vote)
            .choice(voteRequestDto.choice())
            .build();

        userVoteRepository.save(userVote);

        return getVoteResponseDto(vote.getId());
    }

    @Transactional
    @Override
    public void cancelVote(Long userId, Long boardId) {
        checkExistPost(boardId);

        Vote vote = voteRepository.findByBoardId(boardId).orElseThrow(() -> new CustomException(
            ErrorCode.VOTE_NOT_FOUND, "투표 정보가 없습니다."));

        UserVote userVote = userVoteRepository.findByUserIdAndVoteId(userId, vote.getId())
            .orElseThrow(() -> new CustomException(ErrorCode.VOTE_NOT_FOUND, "참여한 투표 기록이 없습니다."));

        userVoteRepository.delete(userVote);
    }

    @Transactional
    @Override
    public VoteResponseDto changeVote(Long userId, Long boardId, VoteRequestDto voteRequestDto) {
        checkExistPost(boardId);

        Vote vote = voteRepository.findByBoardId(boardId).orElseThrow(() -> new CustomException(
            ErrorCode.VOTE_NOT_FOUND, "투표 정보가 없습니다."));

        UserVote userVote = userVoteRepository.findByUserIdAndVoteId(userId, vote.getId())
            .orElseThrow(() -> new CustomException(ErrorCode.VOTE_NOT_FOUND, "참여한 투표 기록이 없습니다."));

        if (userVote.isChoice() == voteRequestDto.choice()) {
            return getVoteResponseDto(vote.getId());
        }

        userVote.updateChoice(voteRequestDto.choice());
        return getVoteResponseDto(vote.getId());
    }

    private void checkExistPost(Long boardId){
        if (!boardRepository.existsById(boardId)) {
            throw new CustomException(ErrorCode.BOARD_NOT_FOUND, "게시글이 존재하지 않습니다.");
        }
    }
    private VoteResponseDto getVoteResponseDto(long voteId) {
        long totalCount = userVoteRepository.countByVoteId(voteId);
        long agreeCount = userVoteRepository.countByVoteIdAndChoice(voteId, true);
        long disagreeCount = totalCount - agreeCount;

        return new VoteResponseDto(totalCount, agreeCount, disagreeCount);
    }
}
