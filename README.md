# Java冒泡排序实现

这个项目包含了Java冒泡排序的实现，包括基本版本和优化版本。

## 文件说明

- `BubbleSort.java` - 包含冒泡排序算法的完整实现
- `README.md` - 项目说明文档

## 冒泡排序算法

冒泡排序是一种简单的排序算法，它重复地遍历要排序的数列，一次比较两个元素，如果它们的顺序错误就把它们交换过来。

### 基本冒泡排序

基本冒泡排序的实现原理：
1. 比较相邻的元素。如果第一个比第二个大，就交换它们两个。
2. 对每一对相邻元素作同样的工作，从开始第一对到结尾的最后一对。
3. 针对所有的元素重复以上的步骤，除了最后一个。
4. 重复步骤1~3，直到排序完成。

时间复杂度：O(n²)
空间复杂度：O(1)

### 优化冒泡排序

优化版本的冒泡排序增加了一个标志位，如果在某一轮排序中没有发生交换，说明数组已经有序，可以提前结束排序。

时间复杂度：
- 最好情况（数组已经有序）：O(n)
- 最坏情况：O(n²)
- 平均情况：O(n²)
空间复杂度：O(1)

## 代码示例

```java
public class BubbleSort {
    
    /**
     * 冒泡排序算法
     * @param arr 需要排序的数组
     */
    public static void bubbleSort(int[] arr) {
        int n = arr.length;
        
        // 外层循环控制排序轮数
        for (int i = 0; i < n - 1; i++) {
            // 内层循环进行相邻元素比较和交换
            for (int j = 0; j < n - i - 1; j++) {
                // 如果前一个元素大于后一个元素，则交换它们
                if (arr[j] > arr[j + 1]) {
                    // 交换arr[j]和arr[j+1]
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                }
            }
        }
    }
    
    /**
     * 优化后的冒泡排序算法
     * @param arr 需要排序的数组
     */
    public static void optimizedBubbleSort(int[] arr) {
        int n = arr.length;
        boolean swapped;
        
        // 外层循环控制排序轮数
        for (int i = 0; i < n - 1; i++) {
            swapped = false;
            // 内层循环进行相邻元素比较和交换
            for (int j = 0; j < n - i - 1; j++) {
                // 如果前一个元素大于后一个元素，则交换它们
                if (arr[j] > arr[j + 1]) {
                    // 交换arr[j]和arr[j+1]
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    swapped = true;
                }
            }
            
            // 如果在一轮中没有发生交换，说明数组已经有序，可以提前结束
            if (!swapped) {
                break;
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
        int[] arr = {64, 34, 25, 12, 22, 11, 90};
        
        System.out.println("原始数组:");
        printArray(arr);
        
        // 使用基本冒泡排序
        bubbleSort(arr);
        
        System.out.println("排序后的数组:");
        printArray(arr);
        
        // 测试优化后的冒泡排序
        int[] arr2 = {5, 1, 4, 2, 8};
        System.out.println("\n另一个原始数组:");
        printArray(arr2);
        
        optimizedBubbleSort(arr2);
        
        System.out.println("使用优化冒泡排序后的数组:");
        printArray(arr2);
    }
}
```

## 如何编译和运行

1. 确保已安装Java开发工具包(JDK)
2. 打开命令行终端，导航到项目目录
3. 编译Java文件：
   ```
   javac BubbleSort.java
   ```
4. 运行程序：
   ```
   java BubbleSort
   ```

## 预期输出

```
原始数组:
64 34 25 12 22 11 90 
排序后的数组:
11 12 22 25 34 64 90 

另一个原始数组:
5 1 4 2 8 
使用优化冒泡排序后的数组:
1 2 4 5 8 
```

## 算法分析

冒泡排序是一种稳定的排序算法，相等元素的相对位置不会改变。它适用于小规模数据或基本有序的数据，但对于大规模数据，效率较低，不如快速排序、归并排序等高级排序算法。