# Java选择排序实现

这个项目包含了Java选择排序的实现，包括基本版本和优化版本。

## 文件说明

- `SelectionSort.java` - 包含选择排序算法的完整实现
- `SelectionSortREADME.md` - 项目说明文档

## 选择排序算法

选择排序是一种简单直观的排序算法。它的工作原理是：首先在未排序序列中找到最小（大）元素，存放到排序序列的起始位置，然后再从剩余未排序元素中继续寻找最小（大）元素，然后放到已排序序列的末尾。以此类推，直到所有元素均排序完毕。

### 基本选择排序

基本选择排序的实现原理：
1. 在未排序序列中找到最小（大）元素，存放到排序序列的起始位置。
2. 从剩余未排序元素中继续寻找最小（大）元素，然后放到已排序序列的末尾。
3. 重复第二步，直到所有元素均排序完毕。

时间复杂度：O(n²)
空间复杂度：O(1)

### 优化选择排序

优化版本的选择排序在一次循环中同时找到最小值和最大值，将最小值放到前面，最大值放到后面，这样可以减少排序的轮数。

时间复杂度：O(n²)（虽然时间复杂度相同，但实际运行时间会减少）
空间复杂度：O(1)

## 代码示例

```java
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
```

## 如何编译和运行

1. 确保已安装Java开发工具包(JDK)
2. 打开命令行终端，导航到项目目录
3. 编译Java文件：
   ```
   javac SelectionSort.java
   ```
4. 运行程序：
   ```
   java SelectionSort
   ```

## 预期输出

```
原始数组:
64 25 12 22 11 
排序后的数组:
11 12 22 25 64 

另一个原始数组:
29 10 14 37 13 
使用优化选择排序后的数组:
10 13 14 29 37 
```

## 算法分析

选择排序是一种不稳定的排序算法，相等元素的相对位置可能会改变。它的主要优点是：
1. 交换次数少，最多只有n-1次交换
2. 实现简单，容易理解

选择排序适用于小规模数据或对交换成本较高的场景。对于大规模数据，效率较低，不如快速排序、归并排序等高级排序算法。