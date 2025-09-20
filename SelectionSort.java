public class SelectionSort {
    
    /**
     * 选择排序算法
     * @param arr 需要排序的数组
     */
    public static void selectionSort(int[] arr) {
        int n = arr.length;
        
        // 外层循环控制排序轮数
        for (int i = 0; i < n - 1; i++) {
            // 找到未排序部分中的最小元素的索引
            int minIndex = i;
            
            // 内层循环在未排序部分中查找最小元素
            for (int j = i + 1; j < n; j++) {
                if (arr[j] < arr[minIndex]) {
                    minIndex = j;
                }
            }
            
            // 将找到的最小元素与当前位置交换
            if (minIndex != i) {
                int temp = arr[i];
                arr[i] = arr[minIndex];
                arr[minIndex] = temp;
            }
        }
    }
    
    /**
     * 优化后的选择排序算法（同时查找最小和最大值）
     * @param arr 需要排序的数组
     */
    public static void optimizedSelectionSort(int[] arr) {
        int n = arr.length;
        
        // 每次循环同时找到最小值和最大值
        for (int i = 0, j = n - 1; i < j; i++, j--) {
            int minIndex = i;
            int maxIndex = j;
            
            // 在当前未排序部分中查找最小值和最大值
            for (int k = i; k <= j; k++) {
                if (arr[k] < arr[minIndex]) {
                    minIndex = k;
                }
                if (arr[k] > arr[maxIndex]) {
                    maxIndex = k;
                }
            }
            
            // 将最小值放到当前位置
            if (minIndex != i) {
                int temp = arr[i];
                arr[i] = arr[minIndex];
                arr[minIndex] = temp;
                
                // 如果最大值原本在i位置，由于交换，现在最大值在minIndex位置
                if (maxIndex == i) {
                    maxIndex = minIndex;
                }
            }
            
            // 将最大值放到末尾位置
            if (maxIndex != j) {
                int temp = arr[j];
                arr[j] = arr[maxIndex];
                arr[maxIndex] = temp;
            }
        }
    }
    
    /**
     * 打印数组
     * @param arr 需要打印的数组
     */
    public static void printArray(int[] arr) {
        for (int value : arr) {
            System.out.print(value + " ");
        }
        System.out.println();
    }
    
    public static void main(String[] args) {
        int[] arr = {64, 25, 12, 22, 11};
        
        System.out.println("原始数组:");
        printArray(arr);
        
        // 使用基本选择排序
        selectionSort(arr);
        
        System.out.println("排序后的数组:");
        printArray(arr);
        
        // 测试优化后的选择排序
        int[] arr2 = {29, 10, 14, 37, 13};
        System.out.println("\n另一个原始数组:");
        printArray(arr2);
        
        optimizedSelectionSort(arr2);
        
        System.out.println("使用优化选择排序后的数组:");
        printArray(arr2);
    }
}