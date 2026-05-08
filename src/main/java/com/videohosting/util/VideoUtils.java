package com.videohosting.util;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.file.Path;

public class VideoUtils {

    private static final ObjectMapper mapper = new ObjectMapper();

    public static int getDuration(Path videoPath) {
        try {
            ProcessBuilder pb = new ProcessBuilder(
                    "ffprobe",
                    "-v", "quiet",
                    "-print_format", "json",
                    "-show_format",
                    videoPath.toString()
            );
            Process process = pb.start();
            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            StringBuilder json = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                json.append(line);
            }
            process.waitFor();

            JsonNode root = mapper.readTree(json.toString());
            double durationSeconds = root.path("format").path("duration").asDouble(0);
            return (int) durationSeconds;
        } catch (Exception e) {
            e.printStackTrace();
            return 0; // если не получилось, возвращаем 0
        }
    }
}