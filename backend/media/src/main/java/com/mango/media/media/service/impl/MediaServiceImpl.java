package com.mango.media.media.service.impl;

import com.mango.media.auction.entity.AuctionMediaStatus;
import com.mango.media.auction.repository.AuctionStateRepository;
import com.mango.media.board.entity.BoardStatus;
import com.mango.media.board.repository.BoardStateRepository;
import com.mango.media.common.exception.CustomException;
import com.mango.media.common.exception.ErrorCode;
import com.mango.media.media.component.MediaProcessor;
import com.mango.media.media.dto.response.MediaResponseDto;
import com.mango.media.media.entity.Media;
import com.mango.media.media.entity.MediaStatus;
import com.mango.media.media.entity.MediaType;
import com.mango.media.media.repository.MediaRepository;
import com.mango.media.media.service.MediaService;
import io.awspring.cloud.s3.S3Template;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Executor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.Delete;
import software.amazon.awssdk.services.s3.model.DeleteObjectsRequest;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Request;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Response;
import software.amazon.awssdk.services.s3.model.ObjectIdentifier;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Object;

@Slf4j
@Service
@RequiredArgsConstructor
public class MediaServiceImpl implements MediaService {

    private final MediaRepository mediaRepository;
    private final BoardStateRepository boardStateRepository;
    private final AuctionStateRepository auctionStateRepository;

    private final Executor videoTaskExecutor;
    private final TransactionTemplate transactionTemplate;
    private final S3Template s3Template;
    private final S3Client s3Client;
    private final MediaProcessor mediaProcessor;

    @Value("${media.ffmpeg.path}")
    private String ffmpegPath;

    @Value("${media.ffmpeg.temp-dir}")
    private String tempDir;

    @Value("${spring.cloud.aws.s3.bucket}")
    private String bucket;

    @Value("${spring.cloud.aws.cloudfront.domain}")
    private String cloudfrontDomain;

    private static final Set<String> ALLOWED_EXTENSIONS_IMG = Set.of("jpg", "jpeg", "png", "webp",
        "gif");
    private static final Set<String> ALLOWED_EXTENSIONS_VIDEO = Set.of("mp4", "mov", "avi", "webm");

    private static final long MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final long MAX_VIDEO_SIZE = 200 * 1024 * 1024; // 200MB

    @Override
    public List<Long> saveFiles(List<MultipartFile> files, Long boardId, Long auctionId,
        Long userId) {
        // 서비스 레벨 검증: 파일이 없거나 비어있는 경우
        if (files == null || files.isEmpty() || (files.size() == 1 && files.get(0).isEmpty())) {
            throw new CustomException(ErrorCode.INVALID_PARAMETER);
        }

        // 존재 여부 검증
        if (boardId != null) {
            if (!boardStateRepository.existsById(boardId)) {
                throw new CustomException(ErrorCode.BOARD_NOT_FOUND);
            }
        }

        if (auctionId != null) {
            if (!auctionStateRepository.existsById(auctionId)) {
                throw new CustomException(ErrorCode.AUCTION_NOT_FOUND);
            }
        }

        List<Long> mediaIds = new ArrayList<>();

        for (MultipartFile file : files) {
            String originalName = file.getOriginalFilename();

            // 파일명 검증
            if (originalName == null || originalName.isBlank()) {
                throw new CustomException(ErrorCode.INVALID_PARAMETER);
            }

            validateFileExtension(originalName);

            MediaType type = determineMediaType(originalName);
            validateFileSize(file, type);

            // DB에 PROCESSING 상태로 우선 저장 (TransactionTemplate 사용)
            Media media = transactionTemplate.execute(status ->
                mediaRepository.save(Media.builder()
                    .originalFileName(originalName)
                    .type(type)
                    .userId(userId)
                    .status(MediaStatus.PROCESSING)
                    .build())
            );
            if (media == null) {
                throw new CustomException(ErrorCode.MEDIA_SAVE_FAILED); // NPE 방지
            }
            mediaIds.add(media.getId());

            // 디스크에 임시 저장
            try {
                File tempFile = saveToDisk(file);

                // 비동기 처리 시작 (TaskExecutor 직접 사용 - Self-Invocation 방지)
                boolean isVideo = (type == MediaType.VIDEO);
                videoTaskExecutor.execute(
                    () -> processMediaFile(tempFile, media.getId(), boardId, auctionId, isVideo));

            } catch (IOException e) {
                log.error("파일 저장 실패: {}", originalName, e);
                // 트랜잭션 내에서 실패 처리
                transactionTemplate.execute(status -> {
                    media.fail();
                    mediaRepository.save(media);
                    return null;
                });
            }
        }

        return mediaIds;
    }

    private void validateFileSize(MultipartFile file, MediaType type) {
        // 1. 시스템 레벨 제한 (1GB)
        if (file.getSize() > 1024 * 1024 * 1024L) {
            throw new CustomException(ErrorCode.FILE_SIZE_EXCEEDED);
        }

        // 2. 서비스 정책 제한 (이미지 10MB, 동영상 200MB)
        long maxSize = (type == MediaType.VIDEO) ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
        if (file.getSize() > maxSize) {
            throw new CustomException(ErrorCode.MEDIA_SIZE_EXCEEDED);
        }
    }

    private void validateFileExtension(String fileName) {
        String ext = getExtension(fileName);
        if (!ALLOWED_EXTENSIONS_IMG.contains(ext) && !ALLOWED_EXTENSIONS_VIDEO.contains(ext)) {
            throw new CustomException(ErrorCode.UNSUPPORTED_FILE_TYPE);
        }
    }

    private String getExtension(String fileName) {
        int dotIndex = fileName.lastIndexOf('.');
        if (dotIndex == -1) {
            return "";
        }
        return fileName.substring(dotIndex + 1).toLowerCase();
    }

    private File saveToDisk(MultipartFile file) throws IOException {
        String originalName = file.getOriginalFilename();
        String uuid = UUID.randomUUID().toString();
        String tempFileName = uuid + "_" + originalName;
        Path tempPath = Paths.get(tempDir, tempFileName);
        Files.createDirectories(tempPath.getParent());
        file.transferTo(tempPath.toFile());
        return tempPath.toFile();
    }

    private void processMediaFile(File tempFile, Long mediaId, Long boardId, Long auctionId,
        boolean isVideo) {
        List<File> filesToDelete = new ArrayList<>();
        filesToDelete.add(tempFile);

        try {
            String s3Url;
            String thumbnailUrl = null;

            if (isVideo) {
                // FFmpeg Transcoding to HLS
                MediaProcessor.VideoProcessResult result = mediaProcessor.processVideo(tempFile);
                filesToDelete.add(result.thumbnailFile());
                filesToDelete.add(result.hlsDir());

                String videoPrefix = "videos/" + mediaId;

                // 1. 썸네일 업로드
                thumbnailUrl = uploadToStorage(result.thumbnailFile(), "thumbnails/" + mediaId);

                // 2. HLS 파일들 업로드 (Playlist URL이 s3Url이 됨)
                s3Url = null;
                for (File file : result.tsFiles()) {
                    String uploadedUrl = uploadToStorage(file, videoPrefix);
                    if (file.equals(result.playlistFile())) {
                        s3Url = uploadedUrl;
                    }
                }

                if (s3Url == null) {
                    throw new CustomException(ErrorCode.MEDIA_UPLOAD_FAILED, "HLS 플레이리스트 업로드 실패");
                }

            } else {
                // Image Optimization
                File optimizedImage = mediaProcessor.processImage(tempFile);
                filesToDelete.add(optimizedImage);

                s3Url = uploadToStorage(optimizedImage, "images/" + mediaId);
                thumbnailUrl = s3Url; // 이미지의 경우 썸네일 경로를 원본 경로와 동일하게 설정
            }

            // DB 업데이트 (트랜잭션 분리)
            updateMediaStatus(mediaId, s3Url, thumbnailUrl, MediaStatus.COMPLETED, boardId,
                auctionId);

        } catch (Exception e) {
            log.error("미디어 처리 실패: mediaId={}", mediaId, e);
            updateMediaStatus(mediaId, null, null, MediaStatus.FAILED, boardId, auctionId);
        } finally {
            for (File f : filesToDelete) {
                cleanupTempFile(f);
            }
        }
    }

    private String uploadToStorage(File file, String keyPrefix) {
        String key = keyPrefix + "/" + file.getName();
        String contentType = determineContentType(file.getName());

        try {
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .contentType(contentType)
                .build();

            s3Client.putObject(putObjectRequest, RequestBody.fromFile(file));

            // CloudFront URL 반환
            return cloudfrontDomain + "/" + key;
        } catch (Exception e) {
            log.error("S3 업로드 실패: {}", key, e);
            throw new CustomException(ErrorCode.MEDIA_UPLOAD_FAILED);
        }
    }

    private String determineContentType(String fileName) {
        String ext = getExtension(fileName);
        switch (ext) {
            case "m3u8":
                return "application/vnd.apple.mpegurl";
            case "ts":
                return "video/mp2t";
            case "mp4":
                return "video/mp4";
            case "mov":
                return "video/quicktime";
            case "avi":
                return "video/x-msvideo";
            case "webm":
                return "video/webm";
            case "jpg":
            case "jpeg":
                return "image/jpeg";
            case "png":
                return "image/png";
            case "webp":
                return "image/webp";
            case "gif":
                return "image/gif";
            default:
                return "application/octet-stream";
        }
    }

    private void cleanupTempFile(File file) {
        if (file != null && file.exists()) {
            if (file.isDirectory()) {
                try (java.util.stream.Stream<Path> walk = Files.walk(file.toPath())) {
                    walk.sorted(java.util.Comparator.reverseOrder())
                        .map(Path::toFile)
                        .forEach(f -> {
                            if (!f.delete()) {
                                log.warn("임시 파일/디렉토리 삭제 실패: {}", f.getAbsolutePath());
                            }
                        });
                } catch (IOException e) {
                    log.warn("임시 디렉토리 삭제 중 오류 발생: {}", file.getAbsolutePath(), e);
                }
            } else {
                if (!file.delete()) {
                    log.warn("임시 파일 삭제 실패: {}", file.getAbsolutePath());
                }
            }
        }
    }

    private void updateMediaStatus(Long mediaId, String path, String thumbnailPath,
        MediaStatus status, Long boardId,
        Long auctionId) {
        transactionTemplate.execute(txStatus -> {
            Media media = mediaRepository.findById(mediaId)
                .orElseThrow(() -> new CustomException(ErrorCode.MEDIA_NOT_FOUND));
            if (status == MediaStatus.COMPLETED) {
                media.complete(path, thumbnailPath);
            } else {
                media.fail();
            }
            mediaRepository.save(media);

            // 부모(Board/Auction) 상태 업데이트
            updateParentState(status, boardId, auctionId);
            return null;
        });
    }

    private void updateParentState(MediaStatus status, Long boardId, Long auctionId) {
        // 1. Board 체크
        if (boardId != null) {
            transactionTemplate.execute(txStatus -> {
                if (status == MediaStatus.COMPLETED) {
                    boardStateRepository.incrementCompletedMediaCount(boardId);
                    boardStateRepository.findById(boardId).ifPresent(board -> {
                        if (board.isComplete()) {
                            // save() 대신 update 쿼리 직접 실행하여 count 덮어쓰기 방지
                            boardStateRepository.updateMediaStatus(boardId, BoardStatus.COMPLETED);
                        }
                    });
                } else if (status == MediaStatus.FAILED) {
                    boardStateRepository.updateMediaStatus(boardId, BoardStatus.FAILED);
                }
                return null;
            });
        }

        // 2. Auction 체크
        if (auctionId != null) {
            transactionTemplate.execute(txStatus -> {
                if (status == MediaStatus.COMPLETED) {
                    auctionStateRepository.incrementCompletedMediaCount(auctionId);
                    auctionStateRepository.findById(auctionId).ifPresent(auction -> {
                        if (auction.isComplete()) {
                            auctionStateRepository.updateMediaStatus(auctionId,
                                AuctionMediaStatus.COMPLETED);
                        }
                    });
                } else if (status == MediaStatus.FAILED) {
                    auctionStateRepository.updateMediaStatus(auctionId, AuctionMediaStatus.FAILED);
                }
                return null;
            });
        }
    }

    private MediaType determineMediaType(String fileName) {
        String ext = getExtension(fileName);
        if (ALLOWED_EXTENSIONS_VIDEO.contains(ext)) {
            return MediaType.VIDEO;
        }
        return MediaType.IMAGE;
    }

    @Override
    @Transactional
    public void deleteMedia(Long mediaId) {
        Media media = mediaRepository.findById(mediaId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEDIA_NOT_FOUND));

        // 1. S3에서 파일(또는 폴더) 삭제
        // 비디오인 경우 HLS 디렉토리 삭제 필요
        String videoPrefix = "videos/" + mediaId + "/";
        String imagePrefix = "images/" + mediaId + "/";
        String thumbPrefix = "thumbnails/" + mediaId + "/";

        try {
            // S3 폴더(prefix) 하위의 모든 객체를 찾아서 삭제
            deleteS3Directory(videoPrefix);
            deleteS3Directory(imagePrefix);
            deleteS3Directory(thumbPrefix);
        } catch (Exception e) {
            log.warn("S3 파일 삭제 중 오류 발생 (무시하고 계속 진행): mediaId={}", mediaId, e);
        }

        // 2. DB에서 삭제
        mediaRepository.delete(media);
    }

    @Override
    @Transactional
    public void deleteMediaList(List<Long> mediaIds) {
        if (mediaIds == null || mediaIds.isEmpty()) {
            return;
        }
        mediaIds.forEach(this::deleteMedia);
    }

    @Override
    @Transactional(readOnly = true)
    public MediaResponseDto getMediaDetail(Long mediaId) {
        Media media = mediaRepository.findById(mediaId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEDIA_NOT_FOUND));
        return convertToResponse(media);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MediaResponseDto> getMediaList(List<Long> mediaIds) {
        if (mediaIds == null || mediaIds.isEmpty()) {
            return List.of();
        }
        return mediaRepository.findAllById(mediaIds).stream()
            .map(this::convertToResponse)
            .toList();
    }

    private MediaResponseDto convertToResponse(Media media) {
        return MediaResponseDto.builder()
            .id(media.getId())
            .path(media.getPath())
            .thumbnailPath(media.getThumbnailPath())
            .type(media.getType())
            .status(media.getStatus())
            .userId(media.getUserId())
            .build();
    }

    private void deleteS3Directory(String prefix) {
        String continuationToken = null;
        do {
            ListObjectsV2Request.Builder listRequest = ListObjectsV2Request.builder()
                .bucket(bucket)
                .prefix(prefix);

            if (continuationToken != null) {
                listRequest.continuationToken(continuationToken);
            }

            ListObjectsV2Response listResponse = s3Client.listObjectsV2(listRequest.build());

            List<ObjectIdentifier> objectsToDelete = listResponse.contents().stream()
                .map(S3Object::key)
                .map(key -> ObjectIdentifier.builder().key(key).build())
                .toList();

            if (!objectsToDelete.isEmpty()) {
                DeleteObjectsRequest deleteRequest = DeleteObjectsRequest.builder()
                    .bucket(bucket)
                    .delete(Delete.builder().objects(objectsToDelete).build())
                    .build();
                s3Client.deleteObjects(deleteRequest);
            }

            continuationToken = listResponse.nextContinuationToken();
        } while (continuationToken != null);
    }
}
