package com.mango.media.media.component;

import com.mango.media.common.exception.CustomException;
import com.mango.media.common.exception.ErrorCode;
import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.bramp.ffmpeg.FFmpeg;
import net.bramp.ffmpeg.FFmpegExecutor;
import net.bramp.ffmpeg.FFprobe;
import net.bramp.ffmpeg.builder.FFmpegBuilder;
import net.bramp.ffmpeg.probe.FFmpegProbeResult;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class MediaProcessor {

    private final FFmpeg ffmpeg;
    private final FFprobe ffprobe;

    /**
     * 이미지 리사이징 및 압축 (Thumbnailator 사용) - 너비가 1920px 명가를 넘으면 1920px로 리사이징 - JPG 포맷으로 변환 및 압축
     * (Quality 0.8)
     */
    public File processImage(File inputFile) {
        try {
            String outputPath = inputFile.getAbsolutePath().replaceFirst("[.][^.]+$", "_opt.jpg");
            File outputFile = new File(outputPath);

            Thumbnails.of(inputFile)
                .size(1920, 1920) // Max width/height
                .outputFormat("jpg")
                .outputQuality(0.8)
                .toFile(outputFile);

            return outputFile;
        } catch (IOException e) {
            log.error("Image processing failed: {}", inputFile.getName(), e);
            throw new CustomException(ErrorCode.MEDIA_UPLOAD_FAILED, "이미지 처리 중 오류가 발생했습니다.");
        }
    }

    /**
     * 비디오 트랜스코딩 및 썸네일 생성 (FFmpeg 사용) - MP4 (H.264/AAC)로 변환 - 썸네일 별도 생성
     */
    public VideoProcessResult processVideo(File inputFile) {
        try {
            // 1. Probe file info
            FFmpegProbeResult probeResult = ffprobe.probe(inputFile.getAbsolutePath());

            // Output directory for HLS
            String basePath = inputFile.getAbsolutePath().replaceFirst("[.][^.]+$", "");
            File hlsDir = new File(basePath + "_hls");
            if (!hlsDir.exists() && !hlsDir.mkdirs()) {
                throw new IOException(
                    "Failed to create HLS directory: " + hlsDir.getAbsolutePath());
            }

            File playlistOutput = new File(hlsDir, "index.m3u8");
            String segmentPattern = hlsDir.getAbsolutePath() + File.separator + "index%03d.ts";
            File thumbnailOutput = new File(basePath + "_thumb.jpg");

            // 2. Transcode Video to HLS
            FFmpegBuilder builder = new FFmpegBuilder()
                .setInput(probeResult)
                .overrideOutputFiles(true)
                .addOutput(playlistOutput.getAbsolutePath())
                .setFormat("hls")
                .addExtraArgs("-hls_time", "2")
                .addExtraArgs("-hls_list_size", "0")
                .addExtraArgs("-hls_segment_filename", segmentPattern)
                .addExtraArgs("-g", "60") // GOP size: 2 seconds at 30fps
                .setVideoCodec("libx264")
                .setPreset("fast")
                .setConstantRateFactor(23)
                .setAudioCodec("aac")
                .setStrict(FFmpegBuilder.Strict.EXPERIMENTAL)
                .done();

            FFmpegExecutor executor = new FFmpegExecutor(ffmpeg, ffprobe);
            executor.createJob(builder).run();

            // 3. Generate Thumbnail (at 1 second mark)
            FFmpegBuilder thumbBuilder = new FFmpegBuilder()
                .setInput(inputFile.getAbsolutePath())
                .addOutput(thumbnailOutput.getAbsolutePath())
                .setFrames(1)
                .setVideoFilter("select='gte(t,1)',scale=640:-1")
                .done();

            executor.createJob(thumbBuilder).run();

            // 4. Collect all HLS files
            File[] files = hlsDir.listFiles();
            List<File> hlsFiles = files != null ? Arrays.asList(files) : new ArrayList<>();

            return new VideoProcessResult(playlistOutput, hlsFiles, thumbnailOutput, hlsDir);

        } catch (IOException e) {
            log.error("Video processing failed: {}", inputFile.getName(), e);
            throw new CustomException(ErrorCode.MEDIA_UPLOAD_FAILED, "비디오 처리 중 오류가 발생했습니다.");
        }
    }

    public record VideoProcessResult(File playlistFile, List<File> tsFiles, File thumbnailFile,
                                     File hlsDir) {

    }
}
