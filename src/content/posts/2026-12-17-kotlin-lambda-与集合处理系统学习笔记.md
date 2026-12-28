---
title: "Kotlin Lambda 与集合处理系统学习笔记"
date: 2026-12-17
category: "学习笔记"
tags: ["Kotlin"]
series: "Kotlin 系统学习"
seriesOrder: 5
summary: "理解函数作为一等公民的思想，掌握 Lambda、高阶函数与 filter / map / find 等函数式集合处理。"
---

# Kotlin Lambda 与集合处理系统学习笔记

> 学习范围：第三阶段（Lambda 表达式、函数类型、高阶函数、尾随 Lambda 与 `it`、集合数据处理）
> 学习目标：理解函数作为“一等公民”的思想，熟练编写 Lambda 表达式与高阶函数，能够用 `filter`、`map`、`forEach`、`count`、`any`、`all`、`find` 编写清晰的函数式集合处理代码。
> 前置知识：函数、集合基础（`List`/`Set`/`Map`）、空安全、面向对象基础。

------

# 第一章：Lambda 表达式

## 1.1 什么是 Lambda 表达式？

Lambda 表达式本质上是一个**可以像普通数据一样传递、保存和调用的匿名函数**。

过去我们传递“数据”（如 `Int`、`String`、`Student`），而有了 Lambda 之后，我们可以把**“一段行为/规则”**直接作为参数传递给另一个函数。

```kotlin
// 把一个加法行为保存到变量中
val add: (Int, Int) -> Int = { a, b -> a + b }

println(add(3, 5)) // 8
```

## 1.2 Lambda 的完整语法与规则

完整写法：

```kotlin
val sum: (Int, Int) -> Int = { a: Int, b: Int ->
    val result = a + b
    result
}
```

核心语法要点：

1. 始终包裹在一对花括号 `{ ... }` 中。
2. 参数声明在 `->` 左侧，函数体在 `->` 右侧。
3. **没有参数时**可以省略 `->`：`val sayHi = { println("Hi") }`。
4. **返回值规则**：Lambda 体中**最后一行表达式的值**就是返回值，**不要写普通的 `return`**。
5. **未使用的参数**用下划线 `_` 代替，避免编译器警告：

```kotlin
val map = mapOf("A" to 1, "B" to 2)
map.forEach { (_, value) ->
    println("只关心值：$value")
}
```

## 1.3 Lambda 的逐步简写过程

以判断偶数为例，观察 Lambda 如何一步步变得简洁：

```kotlin
val nums = listOf(1, 2, 3, 4, 5, 6)

// 第 1 步：最完整写法
nums.filter({ n: Int -> n % 2 == 0 })

// 第 2 步：尾随 Lambda（Lambda 是最后一个参数，移出小括号）
nums.filter() { n: Int -> n % 2 == 0 }

// 第 3 步：空的小括号可省略
nums.filter { n: Int -> n % 2 == 0 }

// 第 4 步：参数类型可由上下文自动推断，省略 : Int
nums.filter { n -> n % 2 == 0 }

// 第 5 步：只有唯一一个参数时，省略参数名和 ->，改用默认名称 it
nums.filter { it % 2 == 0 }
```

理解这 5 步的演进非常关键：当你读不懂别人简写的 Lambda 时，反向还原成第 1 步就能立刻看懂。

------

# 第二章：函数类型与高阶函数

## 2.1 函数类型（Function Type）

在 Kotlin 中，函数本身也有“类型”，格式为：`(参数类型列表) -> 返回值类型`。

| 函数类型写法          | 含义                                               | 示例值                      |
| --------------------- | -------------------------------------------------- | --------------------------- |
| `() -> Unit`          | 无参数、无返回值                                   | `{ println("Hello") }`      |
| `(Int) -> Boolean`    | 接收 1 个 `Int`，返回 `Boolean`                    | `{ it > 0 }`                |
| `(Int, Int) -> Int`   | 接收 2 个 `Int`，返回 `Int`                        | `{ a, b -> a + b }`         |
| `(String) -> Int`     | 接收 1 个 `String`，返回 `Int`                     | `{ it.length }`             |
| `((String) -> Unit)?` | **可空函数类型**（整个函数类型必须加括号再加 `?`） | `null` 或 `{ println(it) }` |

> **注意**：`() -> Unit?` 表示“返回值可能为 `null` 的函数”；而 `(() -> Unit)?` 才表示“这个函数本身可能为 `null`”。

### 调用函数类型变量

```kotlin
val greet: (String) -> Unit = { name -> println("你好，$name") }
greet("张三")          // 常见调用方式
greet.invoke("李四")   // 等价写法

// 可空函数类型必须使用 ?.invoke(...) 安全调用
val onFinish: (() -> Unit)? = null
onFinish?.invoke()     // 安全，为 null 时不执行
```

## 2.2 什么是高阶函数（Higher-Order Function）？

满足以下任一条件的函数就是高阶函数：

1. **接收一个或多个函数作为参数**（最常见）。
2. **返回一个函数作为结果**。

### 示例 1：把“计算规则”作为参数传入

```kotlin
fun calculate(a: Int, b: Int, operation: (Int, Int) -> Int): Int {
    return operation(a, b)
}

fun main() {
    val sum = calculate(10, 5) { x, y -> x + y }
    val diff = calculate(10, 5) { x, y -> x - y }
    val product = calculate(10, 5) { x, y -> x * y }

    println("sum=$sum, diff=$diff, product=$product")
}
```

**核心价值**：把“固定的流程框架”写在函数内部，把“会变化的具体规则”交给调用者通过 Lambda 传入。这正是 `filter`、`map` 等所有集合函数背后的设计原理！

### 示例 2：手写一个简化版 `filter` 理解原理

```kotlin
fun myFilter(list: List<Int>, predicate: (Int) -> Boolean): List<Int> {
    val result = mutableListOf<Int>()
    for (item in list) {
        if (predicate(item)) {
            result.add(item)
        }
    }
    return result
}

val bigNums = myFilter(listOf(3, 12, 7, 25)) { it > 10 } // [12, 25]
```

------

# 第三章：尾随 Lambda 与 `it` 的正确用法

## 3.1 尾随 Lambda（Trailing Lambda）

规则：**如果函数的最后一个参数是函数类型**，可以把传入的 Lambda 表达式放在小括号外面；如果它是唯一参数，小括号可以直接省略。

```kotlin
// 函数定义：回调参数放在最后（Kotlin 约定俗成的最佳实践）
fun repeatAction(times: Int, action: (Int) -> Unit) {
    for (i in 1..times) {
        action(i)
    }
}

// 推荐写法：尾随 Lambda
repeatAction(3) { step ->
    println("正在执行第 $step 步")
}
```

> **设计规范**：自己定义高阶函数时，如果只有一个函数参数，尽量把它放在**参数列表的最后一位**，这样调用者就能享受尾随 Lambda 的简洁写法。

## 3.2 隐式参数 `it` 与变量作用域（重点防踩坑！）

当 Lambda 只有**一个参数**且没有显式命名时，Kotlin 会自动提供默认参数名 `it`。

```kotlin
val scores = listOf(55, 78, 92)
val passed = scores.filter { it >= 60 } // 简洁清晰，推荐使用 it
```

### 什么时候**不要**用 `it`？

**1. 嵌套 Lambda 时绝对不要同时用 `it`！**

```kotlin
val groups = listOf(listOf(1, 2, 3), listOf(4, 5, 6))

// 糟糕写法：内层 it 遮蔽了外层 it，极易混淆！
groups.forEach {
    it.forEach {
        println(it)
    }
}

// 正确写法：显式命名外层和内层参数，一目了然
groups.forEach { group ->
    group.forEach { number ->
        println("组 $group 中的元素：$number")
    }
}
```

**2. Lambda 体较长，或 `it` 的业务含义不明显时，显式起个有意义的名字！**

```kotlin
// 清晰易读
students.filter { student ->
    student.score >= 60 && student.isActive
}
```

**3. 分清 Lambda 内部参数 `it` 与外部变量！**

```kotlin
val threshold = 60
val scores = listOf(45, 70, 88)

// it 代表当前遍历到的每一个成绩元素，threshold 是外部传入的门槛变量
// 切勿把 it 和外部变量写反或混用
val passed = scores.filter { score -> score >= threshold }
```

------

# 第四章：集合核心操作（`filter`、`map`、`forEach`）

这三个函数是 Kotlin 日常开发中使用频率最高的集合操作“三剑客”。

## 4.1 `filter`：按条件筛选元素

- **作用**：遍历集合，保留所有使条件返回 `true` 的元素。
- **输入条件**：`(T) -> Boolean`
- **返回值**：**一个新的 `List<T>`**（元素类型不变，数量通常减少或不变）。

```kotlin
val scores = listOf(45, 60, 78, 95, -10, 120)

// 筛选合法且及格的成绩（注意先过滤非法边界）
val validPassed = scores.filter { score -> score in 60..100 }
println(validPassed) // [60, 78, 95]
```

## 4.2 `map`：一对一转换元素

- **作用**：把集合中的每一个元素，按照规则转换成一个新的值。
- **输入规则**：`(T) -> R`
- **返回值**：**一个新的 `List<R>`**（数量与原集合完全一致，元素类型可以改变）。

```kotlin
data class Student(val name: String, val score: Int)

val students = listOf(
    Student("张三", 88),
    Student("李四", 95),
    Student("王五", 52)
)

// 提取所有学生姓名：List<Student> -> List<String>
val names: List<String> = students.map { it.name } // ["张三", "李四", "王五"]

// 把成绩整体加 5 分（上限 100）：生成新列表
val boostedScores: List<Int> = students.map { (it.score + 5).coerceAtMost(100) }
```

### 重要特性：`filter` 和 `map` 都不会修改原集合！

```kotlin
val original = listOf(1, 2, 3)
original.map { it * 10 } // 忘记接收返回值！
println(original)        // 仍然是 [1, 2, 3]，没有变成 [10, 20, 30]！

val doubled = original.map { it * 10 } // 正确：接收返回的新列表
println(doubled)         // [10, 20, 30]
```

> 这是一个非常高频的失误点：请牢记 Kotlin 的集合转换函数遵循**不可变风格**——原集合保持不变，结果保存在返回的新集合里。

## 4.3 `forEach`：遍历执行副作用操作

- **作用**：对集合中的每个元素执行一段操作（如打印、写日志、发通知）。
- **输入规则**：`(T) -> Unit`
- **返回值**：`Unit`（无返回值，不能在后面继续链式调用 `map`/`filter`）。

```kotlin
val names = listOf("张三", "李四")
names.forEach { name ->
    println("欢迎：$name")
}

// 需要下标时，使用 forEachIndexed
names.forEachIndexed { index, name ->
    println("${index + 1}. $name")
}
```

> **选型区分**：
>
> - 想把数据**变成新数据** → 用 `map` / `filter`。
> - 只想**逐个执行动作**（如打印）不需要生成新列表 → 用 `forEach`。
> - 不要在 `map` 里只写 `println(it)`（那样会生成毫无意义的 `List<Unit>`）。

------

# 第五章：集合统计与查找（`count`、`any`、`all`、`find`）

| 函数             | 含义                               | 返回值类型     | 典型场景                 |
| ---------------- | ---------------------------------- | -------------- | ------------------------ |
| `count { 条件 }` | 统计满足条件的元素个数             | `Int`          | 统计及格人数             |
| `any { 条件 }`   | 判断是否**至少有一个**元素满足条件 | `Boolean`      | 是否存在不及格的学生     |
| `all { 条件 }`   | 判断是否**全部**元素都满足条件     | `Boolean`      | 是否全班都及格           |
| `find { 条件 }`  | 查找**第一个**满足条件的元素       | `T?`（可空！） | 按姓名或 ID 查找某个用户 |

## 5.1 用法示例

```kotlin
data class Student(val name: String, val score: Int)

val students = listOf(
    Student("张三", 88),
    Student("李四", 55),
    Student("王五", 92)
)

// 1. count：统计及格人数（优于 filter { ... }.size，因为不会额外创建临时列表！）
val passCount: Int = students.count { it.score >= 60 } // 2

// 2. any：是否存在 90 分以上的学生（找到第一个符合的就提前停止遍历）
val hasExcellent: Boolean = students.any { it.score >= 90 } // true

// 3. all：是否所有学生都及格（遇到第一个不符合的就提前停止遍历）
val allPassed: Boolean = students.all { it.score >= 60 } // false

// 4. find：查找第一个不及格的学生（找不到时返回 null）
val firstFailed: Student? = students.find { it.score < 60 }
println(firstFailed?.name ?: "全员及格") // 李四
```

## 5.2 容易忽略的边界条件：空集合的行为！

当集合为空（`emptyList<Int>()`）时，这四个函数的结果一定要心中有数：

```kotlin
val empty = emptyList<Int>()

empty.count { it > 0 } // 0
empty.any { it > 0 }   // false（一个元素都没有，当然不存在满足条件的）
empty.all { it > 0 }   // true！！（空真性：集合里没有任何反例）
empty.find { it > 0 }  // null
```

> **重点坑点**：`emptyList.all { it >= 60 }` 返回的是 **`true`**！
> 在真实业务中，如果业务语义要求“列表不能为空且全部及格”，务必加上非空判断：
>
> ```kotlin
> val isAllPassed = students.isNotEmpty() && students.all { it.score >= 60 }
> ```

------

# 第六章：链式调用与数据管道思维

将 `filter`、`map`、`forEach` 串联起来，就像一条清晰的“工厂流水线”：

```kotlin
data class Student(val name: String, val score: Int)

val students = listOf(
    Student("张三", 88),
    Student("李四", 55),
    Student("王五", 92),
    Student("赵六", 76)
)

// 需求：找出所有及格的学生，取出姓名并拼接提示语，最后打印
students
    .filter { it.score >= 60 }                // 过滤 -> [张三(88), 王五(92), 赵六(76)]
    .map { "${it.name}（${it.score}分）" }     // 映射 -> ["张三（88分）", "王五（92分）", "赵六（76分）"]
    .forEach { println(it) }                  // 输出
```

### 链式调用最佳实践

1. **先 `filter`，再 `map`**：先筛掉不需要的数据，减少后续 `map` 转换的工作量。
2. **换行对齐点号 `.`**：每一步占一行，逻辑从上到下自然流动，极易阅读和调试。
3. **只统计数量时直接用 `count { ... }`**，不要写成 `filter { ... }.size`；只判断是否存在时直接用 `any { ... }`，不要写成 `filter { ... }.isNotEmpty()`。

------

# 第七章：常见错误与避坑总结

| 常见错误                         | 错误示范                                      | 原因与正确做法                                               |
| -------------------------------- | --------------------------------------------- | ------------------------------------------------------------ |
| 忘记接收 `map`/`filter` 返回值   | `nums.map { it * 2 }` 然后继续用 `nums`       | `map`/`filter` 返回新列表不改原列表；应 `val newNums = nums.map { it * 2 }` |
| 嵌套 Lambda 混用 `it`            | `list.forEach { it.forEach { println(it) } }` | 内层 `it` 覆盖外层 `it`；嵌套时必须显式命名参数              |
| Lambda 内部 `it` 与外部变量混淆  | 在循环中误把外层变量名写成 `it` 或反过来      | 显式命名 Lambda 参数（如 `{ student -> ... }`）彻底杜绝混淆  |
| 用 `map` 代替 `forEach` 做打印   | `list.map { println(it) }`                    | 会无意义地创建 `List<Unit>`；只做副作用用 `forEach`          |
| 忽略 `find` 的可空性             | `val s = list.find { ... }; println(s.name)`  | `find` 返回 `T?`，必须用 `?.`、`?:` 或判空处理               |
| 忽略空集合调用 `all` 返回 `true` | `scores.all { it >= 60 }` 未判空              | 空集合无反例返回 `true`；需要时写 `scores.isNotEmpty() && scores.all { ... }` |
| 在 Lambda 中随意写裸 `return`    | `list.forEach { if (it < 0) return }`         | 在内联函数中裸 `return` 会直接退出整个外层函数！只跳过本次迭代应使用 `return@forEach` |

------

# 第八章：与 Android 开发的联系

1. **事件监听回调**：在 Android View 体系和 Jetpack Compose 中，按钮点击、列表项点击几乎全部使用高阶函数 + 尾随 Lambda 写法：

   ```kotlin
   Button(onClick = { viewModel.submitOrder() }) {
       Text("提交订单")
   }
   ```

2. **UI 状态与列表数据转换**：从数据库或网络接口拿到实体列表 `List<UserEntity>` 后，在 Repository 或 ViewModel 中经常用 `filter` + `map` 转换为界面展示模型 `List<UserUiModel>`。

3. **表单校验**：判断“所有必填输入框是否都非空” → `fields.all { it.isNotBlank() }`；判断“是否有任意一项勾选” → `items.any { it.isChecked }`。

------

# 第九章：阶段速查表

## 9.1 函数类型与 Lambda 模板

```kotlin
// 定义高阶函数（函数参数放最后）
fun processItems(items: List<Int>, onEach: (Int) -> Unit) {
    for (item in items) onEach(item)
}

// 声明函数类型变量
val formatter: (String, Int) -> String = { name, score -> "$name: $score" }

// 可空回调安全调用
var onClick: (() -> Unit)? = null
onClick?.invoke()
```

## 9.2 集合操作一句话速记

- **筛选**：`filter { 条件 }` → 返回新 `List<T>`
- **转换**：`map { 变换 }` → 返回新 `List<R>`
- **遍历**：`forEach { 动作 }` → 返回 `Unit`
- **计数**：`count { 条件 }` → 返回 `Int`
- **有任一满足**：`any { 条件 }` → 返回 `Boolean`
- **全部满足**：`all { 条件 }` → 返回 `Boolean`（空集合为 `true`）
- **找第一个**：`find { 条件 }` → 返回 `T?`

------

## 最后总结

Lambda 与高阶函数让代码从**“告诉计算机每一步怎么循环（命令式）”**升级为**“声明我要对数据做什么转换（声明式）”**。

掌握本板块的关键是建立三个意识：

1. **函数即数据**：函数可以作为参数传来传去，用于抽离变化逻辑。
2. **新集合意识**：`filter`、`map` 永远产生新数据，不会原地修改原列表。
3. **清晰命名意识**：单层简短用 `it`，复杂或嵌套必命名，边界条件先考虑（空集合、`find` 返回 `null`）。