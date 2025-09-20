import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.Map.Entry;

/**
 * HTTP工具类
 * 提供HTTP请求的基本功能，包括GET、POST、PUT、DELETE等方法，支持设置请求头、请求参数、处理响应等
 */
public class HttpUtil {
    
    // 默认连接超时时间（毫秒）
    private static final int DEFAULT_CONNECT_TIMEOUT = 5000;
    
    // 默认读取超时时间（毫秒）
    private static final int DEFAULT_READ_TIMEOUT = 10000;
    
    // 默认请求方法
    private static final String DEFAULT_METHOD = "GET";
    
    // 连接超时时间
    private int connectTimeout;
    
    // 读取超时时间
    private int readTimeout;
    
    // 请求头
    private Map<String, String> headers;
    
    /**
     * 默认构造函数
     */
    public HttpUtil() {
        this(DEFAULT_CONNECT_TIMEOUT, DEFAULT_READ_TIMEOUT);
    }
    
    /**
     * 带参数的构造函数
     * @param connectTimeout 连接超时时间（毫秒）
     * @param readTimeout 读取超时时间（毫秒）
     */
    public HttpUtil(int connectTimeout, int readTimeout) {
        this.connectTimeout = connectTimeout;
        this.readTimeout = readTimeout;
        this.headers = new HashMap<>();
        
        // 设置默认请求头
        setDefaultHeaders();
    }
    
    /**
     * 设置默认请求头
     */
    private void setDefaultHeaders() {
        headers.put("User-Agent", "HttpUtil/1.0");
        headers.put("Accept", "*/*");
        headers.put("Connection", "keep-alive");
    }
    
    /**
     * 发送GET请求
     * @param url 请求URL
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String get(String url) throws IOException {
        return sendRequest(url, "GET", null, null);
    }
    
    /**
     * 发送GET请求（带参数）
     * @param url 请求URL
     * @param params 请求参数
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String get(String url, Map<String, String> params) throws IOException {
        return sendRequest(url, "GET", params, null);
    }
    
    /**
     * 发送POST请求
     * @param url 请求URL
     * @param data 请求体数据
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String post(String url, String data) throws IOException {
        return sendRequest(url, "POST", null, data);
    }
    
    /**
     * 发送POST请求（带参数）
     * @param url 请求URL
     * @param params 请求参数
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String post(String url, Map<String, String> params) throws IOException {
        return sendRequest(url, "POST", params, null);
    }
    
    /**
     * 发送POST请求（带参数和请求体）
     * @param url 请求URL
     * @param params 请求参数
     * @param data 请求体数据
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String post(String url, Map<String, String> params, String data) throws IOException {
        return sendRequest(url, "POST", params, data);
    }
    
    /**
     * 发送PUT请求
     * @param url 请求URL
     * @param data 请求体数据
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String put(String url, String data) throws IOException {
        return sendRequest(url, "PUT", null, data);
    }
    
    /**
     * 发送PUT请求（带参数）
     * @param url 请求URL
     * @param params 请求参数
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String put(String url, Map<String, String> params) throws IOException {
        return sendRequest(url, "PUT", params, null);
    }
    
    /**
     * 发送PUT请求（带参数和请求体）
     * @param url 请求URL
     * @param params 请求参数
     * @param data 请求体数据
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String put(String url, Map<String, String> params, String data) throws IOException {
        return sendRequest(url, "PUT", params, data);
    }
    
    /**
     * 发送DELETE请求
     * @param url 请求URL
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String delete(String url) throws IOException {
        return sendRequest(url, "DELETE", null, null);
    }
    
    /**
     * 发送DELETE请求（带参数）
     * @param url 请求URL
     * @param params 请求参数
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    public String delete(String url, Map<String, String> params) throws IOException {
        return sendRequest(url, "DELETE", params, null);
    }
    
    /**
     * 发送HTTP请求
     * @param url 请求URL
     * @param method 请求方法
     * @param params 请求参数
     * @param data 请求体数据
     * @return 响应结果
     * @throws IOException 如果请求过程中发生错误
     */
    private String sendRequest(String url, String method, Map<String, String> params, String data) throws IOException {
        // 处理URL参数
        String requestUrl = url;
        if (params != null && !params.isEmpty() && ("GET".equals(method) || "DELETE".equals(method))) {
            requestUrl += "?" + buildQueryString(params);
        }
        
        // 创建连接
        URL urlObj = new URL(requestUrl);
        HttpURLConnection connection = (HttpURLConnection) urlObj.openConnection();
        
        // 设置请求方法
        connection.setRequestMethod(method);
        
        // 设置超时时间
        connection.setConnectTimeout(connectTimeout);
        connection.setReadTimeout(readTimeout);
        
        // 设置请求头
        for (Entry<String, String> entry : headers.entrySet()) {
            connection.setRequestProperty(entry.getKey(), entry.getValue());
        }
        
        // 对于POST和PUT请求，需要设置输出
        if ("POST".equals(method) || "PUT".equals(method)) {
            connection.setDoOutput(true);
            
            // 处理请求参数和请求体
            String requestBody = "";
            if (params != null && !params.isEmpty() && data == null) {
                requestBody = buildQueryString(params);
                connection.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
            } else if (data != null) {
                requestBody = data;
                // 如果没有设置Content-Type，默认使用application/json
                if (connection.getRequestProperty("Content-Type") == null) {
                    connection.setRequestProperty("Content-Type", "application/json");
                }
            }
            
            if (!requestBody.isEmpty()) {
                try (OutputStream os = connection.getOutputStream()) {
                    os.write(requestBody.getBytes(StandardCharsets.UTF_8));
                    os.flush();
                }
            }
        }
        
        // 获取响应码
        int responseCode = connection.getResponseCode();
        
        // 读取响应内容
        StringBuilder response = new StringBuilder();
        try (BufferedReader in = new BufferedReader(
                new InputStreamReader(responseCode < 400 ? connection.getInputStream() : connection.getErrorStream(), 
                StandardCharsets.UTF_8))) {
            String inputLine;
            while ((inputLine = in.readLine()) != null) {
                response.append(inputLine);
            }
        }
        
        // 关闭连接
        connection.disconnect();
        
        return response.toString();
    }
    
    /**
     * 构建查询字符串
     * @param params 参数Map
     * @return 查询字符串
     * @throws IOException 如果编码过程中发生错误
     */
    private String buildQueryString(Map<String, String> params) throws IOException {
        StringBuilder queryString = new StringBuilder();
        for (Entry<String, String> entry : params.entrySet()) {
            if (queryString.length() > 0) {
                queryString.append("&");
            }
            queryString.append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8.name()))
                      .append("=")
                      .append(URLEncoder.encode(entry.getValue(), StandardCharsets.UTF_8.name()));
        }
        return queryString.toString();
    }
    
    /**
     * 添加请求头
     * @param key 请求头键
     * @param value 请求头值
     */
    public void addHeader(String key, String value) {
        headers.put(key, value);
    }
    
    /**
     * 移除请求头
     * @param key 请求头键
     */
    public void removeHeader(String key) {
        headers.remove(key);
    }
    
    /**
     * 清除所有请求头
     */
    public void clearHeaders() {
        headers.clear();
        setDefaultHeaders();
    }
    
    /**
     * 获取连接超时时间
     * @return 连接超时时间（毫秒）
     */
    public int getConnectTimeout() {
        return connectTimeout;
    }
    
    /**
     * 设置连接超时时间
     * @param connectTimeout 连接超时时间（毫秒）
     */
    public void setConnectTimeout(int connectTimeout) {
        this.connectTimeout = connectTimeout;
    }
    
    /**
     * 获取读取超时时间
     * @return 读取超时时间（毫秒）
     */
    public int getReadTimeout() {
        return readTimeout;
    }
    
    /**
     * 设置读取超时时间
     * @param readTimeout 读取超时时间（毫秒）
     */
    public void setReadTimeout(int readTimeout) {
        this.readTimeout = readTimeout;
    }
    
    /**
     * 获取所有请求头
     * @return 请求头Map
     */
    public Map<String, String> getHeaders() {
        return new HashMap<>(headers);
    }
    
    public static void main(String[] args) {
        HttpUtil httpUtil = new HttpUtil();
        
        try {
            // 示例：发送GET请求
            System.out.println("发送GET请求...");
            String getUrl = "https://httpbin.org/get";
            String getResponse = httpUtil.get(getUrl);
            System.out.println("GET响应: " + getResponse.substring(0, Math.min(100, getResponse.length())) + "...");
            
            // 示例：发送POST请求（带参数）
            System.out.println("\n发送POST请求（带参数）...");
            String postUrl = "https://httpbin.org/post";
            Map<String, String> params = new HashMap<>();
            params.put("name", "张三");
            params.put("age", "25");
            String postResponse = httpUtil.post(postUrl, params);
            System.out.println("POST响应: " + postResponse.substring(0, Math.min(100, postResponse.length())) + "...");
            
            // 示例：发送POST请求（带JSON数据）
            System.out.println("\n发送POST请求（带JSON数据）...");
            String jsonData = "{\"username\":\"test\",\"password\":\"123456\"}";
            httpUtil.addHeader("Content-Type", "application/json");
            String postJsonResponse = httpUtil.post(postUrl, jsonData);
            System.out.println("POST JSON响应: " + postJsonResponse.substring(0, Math.min(100, postJsonResponse.length())) + "...");
            
            // 示例：发送PUT请求
            System.out.println("\n发送PUT请求...");
            String putUrl = "https://httpbin.org/put";
            String putData = "{\"id\":1,\"name\":\"更新后的名称\"}";
            String putResponse = httpUtil.put(putUrl, putData);
            System.out.println("PUT响应: " + putResponse.substring(0, Math.min(100, putResponse.length())) + "...");
            
            // 示例：发送DELETE请求
            System.out.println("\n发送DELETE请求...");
            String deleteUrl = "https://httpbin.org/delete";
            String deleteResponse = httpUtil.delete(deleteUrl);
            System.out.println("DELETE响应: " + deleteResponse.substring(0, Math.min(100, deleteResponse.length())) + "...");
            
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}