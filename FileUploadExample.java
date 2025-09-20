import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;

/**
 * 文件上传工具类使用示例
 */
public class FileUploadExample {
    
    public static void main(String[] args) {
        try {
            // 示例1: 使用默认配置
            System.out.println("=== 示例1: 使用默认配置 ===");
            exampleWithDefaultConfig();
            
            // 示例2: 使用自定义配置
            System.out.println("\n=== 示例2: 使用自定义配置 ===");
            exampleWithCustomConfig();
            
            // 示例3: 多文件上传
            System.out.println("\n=== 示例3: 多文件上传 ===");
            exampleWithMultipleFiles();
            
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
    
    /**
     * 使用默认配置的示例
     */
    private static void exampleWithDefaultConfig() throws IOException {
        // 创建文件上传工具类实例（使用默认配置）
        FileUploadUtil fileUploadUtil = new FileUploadUtil();
        
        // 创建模拟文件内容
        String fileContent = "这是一个测试文件的内容。";
        InputStream inputStream = new ByteArrayInputStream(fileContent.getBytes());
        
        // 上传文件
        String uploadedFilePath = fileUploadUtil.uploadFile(
            inputStream, 
            "test.txt", 
            "text/plain"
        );
        
        System.out.println("文件上传成功，路径: " + uploadedFilePath);
        System.out.println("上传目录: " + fileUploadUtil.getUploadDir());
        System.out.println("允许的文件类型: " + fileUploadUtil.getAllowedFileTypes());
        System.out.println("最大文件大小: " + (fileUploadUtil.getMaxFileSize() / 1024 / 1024) + "MB");
    }
    
    /**
     * 使用自定义配置的示例
     */
    private static void exampleWithCustomConfig() throws IOException {
        // 创建自定义配置
        java.util.List<String> allowedTypes = Arrays.asList(
            "image/jpeg", "image/png", "application/pdf"
        );
        long maxFileSize = 5 * 1024 * 1024; // 5MB
        String uploadDir = "custom_uploads";
        
        // 创建文件上传工具类实例（使用自定义配置）
        FileUploadUtil fileUploadUtil = new FileUploadUtil(allowedTypes, maxFileSize, uploadDir);
        
        // 创建模拟图片文件内容
        byte[] imageContent = new byte[] { (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }; // PNG文件头
        InputStream inputStream = new ByteArrayInputStream(imageContent);
        
        // 上传文件
        String uploadedFilePath = fileUploadUtil.uploadFile(
            inputStream, 
            "test.png", 
            "image/png"
        );
        
        System.out.println("文件上传成功，路径: " + uploadedFilePath);
        System.out.println("上传目录: " + fileUploadUtil.getUploadDir());
        System.out.println("允许的文件类型: " + fileUploadUtil.getAllowedFileTypes());
        System.out.println("最大文件大小: " + (fileUploadUtil.getMaxFileSize() / 1024 / 1024) + "MB");
    }
    
    /**
     * 多文件上传示例
     */
    private static void exampleWithMultipleFiles() throws IOException {
        // 创建文件上传工具类实例
        FileUploadUtil fileUploadUtil = new FileUploadUtil("multi_uploads");
        
        // 创建多个模拟文件
        FileUploadUtil.FileUploadInfo[] files = new FileUploadUtil.FileUploadInfo[3];
        
        // 文件1: 文本文件
        String textContent = "这是第一个测试文件的内容。";
        files[0] = new FileUploadUtil.FileUploadInfo(
            new ByteArrayInputStream(textContent.getBytes()),
            "document1.txt",
            "text/plain"
        );
        
        // 文件2: 另一个文本文件
        String textContent2 = "这是第二个测试文件的内容。";
        files[1] = new FileUploadUtil.FileUploadInfo(
            new ByteArrayInputStream(textContent2.getBytes()),
            "document2.txt",
            "text/plain"
        );
        
        // 文件3: PDF文件（模拟）
        byte[] pdfContent = new byte[] { 0x25, 0x50, 0x44, 0x46, 0x2D }; // PDF文件头
        files[2] = new FileUploadUtil.FileUploadInfo(
            new ByteArrayInputStream(pdfContent),
            "document.pdf",
            "application/pdf"
        );
        
        // 上传多个文件
        String[] uploadedFilePaths = fileUploadUtil.uploadFiles(files);
        
        System.out.println("多文件上传成功，路径:");
        for (String path : uploadedFilePaths) {
            System.out.println("  - " + path);
        }
        
        // 演示删除文件
        if (uploadedFilePaths.length > 0) {
            boolean deleted = fileUploadUtil.deleteFile(uploadedFilePaths[0]);
            System.out.println("删除第一个文件: " + (deleted ? "成功" : "失败"));
        }
    }
    
    /**
     * 错误处理示例
     */
    private static void errorHandlingExample() {
        try {
            // 创建文件上传工具类实例
            FileUploadUtil fileUploadUtil = new FileUploadUtil();
            
            // 创建一个过大的文件内容（超过默认限制）
            byte[] largeContent = new byte[(int) (fileUploadUtil.getMaxFileSize() + 1)];
            InputStream inputStream = new ByteArrayInputStream(largeContent);
            
            // 尝试上传过大的文件（会抛出异常）
            String uploadedFilePath = fileUploadUtil.uploadFile(
                inputStream, 
                "large.txt", 
                "text/plain"
            );
            
            System.out.println("文件上传成功，路径: " + uploadedFilePath);
            
        } catch (IllegalArgumentException e) {
            System.out.println("捕获到预期的异常: " + e.getMessage());
        } catch (IOException e) {
            System.out.println("捕获到IO异常: " + e.getMessage());
        }
    }
}