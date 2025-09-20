import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * 文件上传工具类
 * 提供文件上传的基本功能，包括单文件上传、多文件上传、文件类型验证、文件大小限制等
 */
public class FileUploadUtil {
    
    // 默认允许的文件类型
    private static final List<String> DEFAULT_ALLOWED_FILE_TYPES = Arrays.asList(
        "image/jpeg", "image/png", "image/gif", "image/bmp",
        "text/plain", "application/pdf", "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    
    // 默认最大文件大小 (10MB)
    private static final long DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024;
    
    // 允许的文件类型
    private List<String> allowedFileTypes;
    
    // 最大文件大小
    private long maxFileSize;
    
    // 上传目录
    private String uploadDir;
    
    /**
     * 默认构造函数
     */
    public FileUploadUtil() {
        this(DEFAULT_ALLOWED_FILE_TYPES, DEFAULT_MAX_FILE_SIZE, "uploads");
    }
    
    /**
     * 带参数的构造函数
     * @param uploadDir 上传目录
     */
    public FileUploadUtil(String uploadDir) {
        this(DEFAULT_ALLOWED_FILE_TYPES, DEFAULT_MAX_FILE_SIZE, uploadDir);
    }
    
    /**
     * 带参数的构造函数
     * @param allowedFileTypes 允许的文件类型
     * @param maxFileSize 最大文件大小
     * @param uploadDir 上传目录
     */
    public FileUploadUtil(List<String> allowedFileTypes, long maxFileSize, String uploadDir) {
        this.allowedFileTypes = allowedFileTypes;
        this.maxFileSize = maxFileSize;
        this.uploadDir = uploadDir;
        
        // 创建上传目录
        createUploadDirectory();
    }
    
    /**
     * 创建上传目录
     */
    private void createUploadDirectory() {
        Path path = Paths.get(uploadDir);
        if (!Files.exists(path)) {
            try {
                Files.createDirectories(path);
            } catch (IOException e) {
                throw new RuntimeException("无法创建上传目录: " + uploadDir, e);
            }
        }
    }
    
    /**
     * 上传单个文件
     * @param inputStream 文件输入流
     * @param originalFilename 原始文件名
     * @param contentType 文件类型
     * @return 上传后的文件路径
     * @throws IOException 如果上传过程中发生错误
     * @throws IllegalArgumentException 如果文件类型或大小不符合要求
     */
    public String uploadFile(InputStream inputStream, String originalFilename, String contentType) 
            throws IOException, IllegalArgumentException {
        
        // 验证文件类型
        if (!isAllowedFileType(contentType)) {
            throw new IllegalArgumentException("不支持的文件类型: " + contentType);
        }
        
        // 生成唯一文件名
        String fileExtension = getFileExtension(originalFilename);
        String uniqueFilename = UUID.randomUUID().toString() + fileExtension;
        
        // 构建目标文件路径
        Path targetLocation = Paths.get(uploadDir).resolve(uniqueFilename);
        
        // 复制文件
        Files.copy(inputStream, targetLocation, StandardCopyOption.REPLACE_EXISTING);
        
        // 验证文件大小
        long fileSize = Files.size(targetLocation);
        if (fileSize > maxFileSize) {
            Files.deleteIfExists(targetLocation);
            throw new IllegalArgumentException("文件大小超过限制: " + (maxFileSize / 1024 / 1024) + "MB");
        }
        
        return targetLocation.toString();
    }
    
    /**
     * 上传多个文件
     * @param files 文件数组
     * @return 上传后的文件路径数组
     * @throws IOException 如果上传过程中发生错误
     * @throws IllegalArgumentException 如果文件类型或大小不符合要求
     */
    public String[] uploadFiles(FileUploadInfo[] files) throws IOException, IllegalArgumentException {
        if (files == null || files.length == 0) {
            return new String[0];
        }
        
        String[] uploadedPaths = new String[files.length];
        
        for (int i = 0; i < files.length; i++) {
            FileUploadInfo file = files[i];
            uploadedPaths[i] = uploadFile(file.getInputStream(), file.getOriginalFilename(), file.getContentType());
        }
        
        return uploadedPaths;
    }
    
    /**
     * 检查文件类型是否允许
     * @param contentType 文件类型
     * @return 如果允许返回true，否则返回false
     */
    private boolean isAllowedFileType(String contentType) {
        return allowedFileTypes.contains(contentType);
    }
    
    /**
     * 获取文件扩展名
     * @param filename 文件名
     * @return 文件扩展名
     */
    private String getFileExtension(String filename) {
        if (filename == null || filename.isEmpty()) {
            return "";
        }
        
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex == -1 || dotIndex == filename.length() - 1) {
            return "";
        }
        
        return filename.substring(dotIndex);
    }
    
    /**
     * 删除文件
     * @param filePath 文件路径
     * @return 如果删除成功返回true，否则返回false
     */
    public boolean deleteFile(String filePath) {
        try {
            Path path = Paths.get(filePath);
            return Files.deleteIfExists(path);
        } catch (IOException e) {
            return false;
        }
    }
    
    /**
     * 获取允许的文件类型
     * @return 允许的文件类型列表
     */
    public List<String> getAllowedFileTypes() {
        return allowedFileTypes;
    }
    
    /**
     * 设置允许的文件类型
     * @param allowedFileTypes 允许的文件类型列表
     */
    public void setAllowedFileTypes(List<String> allowedFileTypes) {
        this.allowedFileTypes = allowedFileTypes;
    }
    
    /**
     * 获取最大文件大小
     * @return 最大文件大小（字节）
     */
    public long getMaxFileSize() {
        return maxFileSize;
    }
    
    /**
     * 设置最大文件大小
     * @param maxFileSize 最大文件大小（字节）
     */
    public void setMaxFileSize(long maxFileSize) {
        this.maxFileSize = maxFileSize;
    }
    
    /**
     * 获取上传目录
     * @return 上传目录
     */
    public String getUploadDir() {
        return uploadDir;
    }
    
    /**
     * 设置上传目录
     * @param uploadDir 上传目录
     */
    public void setUploadDir(String uploadDir) {
        this.uploadDir = uploadDir;
        createUploadDirectory();
    }
    
    /**
     * 文件上传信息类
     */
    public static class FileUploadInfo {
        private InputStream inputStream;
        private String originalFilename;
        private String contentType;
        
        public FileUploadInfo(InputStream inputStream, String originalFilename, String contentType) {
            this.inputStream = inputStream;
            this.originalFilename = originalFilename;
            this.contentType = contentType;
        }
        
        public InputStream getInputStream() {
            return inputStream;
        }
        
        public void setInputStream(InputStream inputStream) {
            this.inputStream = inputStream;
        }
        
        public String getOriginalFilename() {
            return originalFilename;
        }
        
        public void setOriginalFilename(String originalFilename) {
            this.originalFilename = originalFilename;
        }
        
        public String getContentType() {
            return contentType;
        }
        
        public void setContentType(String contentType) {
            this.contentType = contentType;
        }
    }
}