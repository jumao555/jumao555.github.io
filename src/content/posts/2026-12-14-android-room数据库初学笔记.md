---
title: "Android Room数据库初学笔记"
date: 2026-12-14
category: "学习笔记"
tags: ["Android", "Kotlin", "Room"]
summary: "基于 Kotlin + KSP + Coroutines / Flow，从零拆解 @Entity、@Dao、@Database 与迁移避坑的 Room 实战笔记。"
---

# Android Room 数据库学习笔记（Kotlin 现代版）

> 一份从“大白话入门”到“实战避坑”的 Room 笔记，基于 **Kotlin + KSP + Coroutines / Flow** 编写。

------

## 一、Room 到底是什么？

在 Android 中，变量里的数据只要关掉 App 就会消失。如果想把数据**永久保存**在手机里（如笔记、聊天记录、缓存），就需要本地数据库 **SQLite**。

直接手写原生 SQLite 非常繁琐且容易写错 SQL 导致线上闪退。**Room** 是 Google Jetpack 官方在 SQLite 上面做的一层封装，它带来三个核心好处：

1. **编译期 SQL 校验**：表名或列名拼错了，点编译直接报红，不用等到运行崩溃。
2. **极少的样板代码**：你只管定义接口和表结构，底层读写代码由 Room 在编译期自动生成。
3. **原生支持 Kotlin 协程与 Flow**：自动切后台线程、数据一变界面自动刷新。

```mermaid
flowchart LR
    UI["UI 层 (Activity / Compose)"] <-->|"StateFlow / 事件"| VM["ViewModel"]
    VM <-->|"suspend / Flow"| DAO["@Dao (操作遥控器)"]
    DAO <--> DB["@Database (大管家)"]
    DB <--> SQLite[("SQLite 数据库文件 (.db)")]
```

------

## 二、第 1 关：环境配置（Gradle + KSP）

在模块级 `build.gradle.kts` 中加入以下配置：

```kotlin
plugins {
    id("com.google.devtools.ksp")
}

dependencies {
    val roomVersion = "2.6.1"

    implementation("androidx.room:room-runtime:$roomVersion") // 1. 本体核心包
    implementation("androidx.room:room-ktx:$roomVersion")     // 2. Kotlin 协程/Flow 增强包
    ksp("androidx.room:room-compiler:$roomVersion")           // 3. 编译期代码生成器
}
```

### 🔎 进阶原理：为什么用 KSP 而不是 kapt？

- 你写的 `UserDao` 只是个 `interface`（空壳），`AppDatabase` 只是个 `abstract class`。
- 点击编译时，`room-compiler` 会扫描你的注解，自动生成真正的实现类（如 `UserDao_Impl`、`AppDatabase_Impl`），里面全是手写级别的原生 SQLite 代码，**没有运行时反射开销**，所以性能极高。
- **KSP（Kotlin Symbol Processing）** 直接解析 Kotlin 语法树，而老版本的 `kapt` 需要先把 Kotlin 转成 Java 存根再处理，因此 **KSP 编译速度通常快 2 倍左右**。

------

## 三、第 2 关：三大核心组件逐行拆解

记住这 3 个比喻：

- **`@Entity`** = 画表格的**表头**（存什么）
- **`@Dao`** = 操作表格的**遥控器**（怎么存、怎么查）
- **`@Database`** = 管着所有表的**大管家**（全局唯一入口）

### 1. `@Entity`：定义表结构

```kotlin
@Entity(
    tableName = "users",
    indices = [Index(value = ["user_name"])] // 可选：给常查字段加索引，提速查询
)
data class User(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,               // 主键（身份证号），传 0 时自动递增 1, 2, 3...

    @ColumnInfo(name = "user_name")
    val name: String,               // 指定数据库里的列名；不写默认跟属性名一致

    val age: Int,

    @Ignore
    val isSelected: Boolean = false // 仅在内存/UI 中使用的临时字段，不存入数据库
)
```

> [!TIP]
> **深度小知识**：如果你的表数据量较大（几千上万条），并且经常 `WHERE user_name = ...` 查询，给该列加上 `indices`（索引）可以让查询速度提升几个数量级，但会略微增加写入时的开销。

------

### 2. `@Dao`：定义增删改查

```kotlin
@Dao
interface UserDao {

    // 插入：主键冲突时直接覆盖旧数据
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(user: User)

    // Room 2.5+ 推荐：不存在就插入，已存在就更新
    @Upsert
    suspend fun upsert(user: User)

    // 按主键匹配并更新/删除
    @Update
    suspend fun update(user: User)

    @Delete
    suspend fun delete(user: User)

    // 冒号 :userId 会自动绑定到下面的同名参数，防 SQL 注入
    @Query("SELECT * FROM users WHERE id = :userId")
    suspend fun getById(userId: Long): User?

    // 返回 Flow：持续监听表变化（不需要写 suspend）
    @Query("SELECT * FROM users ORDER BY id DESC")
    fun observeAll(): Flow<List<User>>
}
```

> [!WARNING]
> **避坑：`@Insert(REPLACE)` vs `@Upsert`**
> `OnConflictStrategy.REPLACE` 在 SQLite 底层的本质是 **先 `DELETE` 再 `INSERT`**！如果这张表被其他表用外键关联了（开启了级联删除），用 `REPLACE` 可能会误删关联子表的数据，或者导致自增 ID 发生变化。
> 如果你的意图是“有就改、没有就插”，优先使用 Room 2.5+ 提供的 **`@Upsert`**。

------

### 3. `@Database`：数据库单例大管家

创建数据库实例开销很大，整个 App 必须保证**全局唯一（单例）**：

```kotlin
@Database(
    entities = [User::class], // 登记本数据库管理的所有表
    version = 1,              // 版本号，改表结构时必须 +1
    exportSchema = true       // 导出表结构 JSON，方便后续做版本迁移（练手可先写 false）
)
abstract class AppDatabase : RoomDatabase() {

    abstract fun userDao(): UserDao

    companion object {
        @Volatile // 保证多线程间可见性，防止指令重排
        private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            // 双重检查锁（DCL）：已创建直接返回；未创建再加锁，兼顾线程安全与性能
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext, // 必须用 Application Context，防内存泄漏
                    AppDatabase::class.java,
                    "app_database.db"           // 手机本地生成的数据库文件名
                ).build().also { INSTANCE = it }
            }
        }
    }
}
```

> [!NOTE]
> 这段 `companion object` 是固定模板，实际项目如果用了 **Hilt / Koin** 依赖注入，只需通过 `@Singleton` 提供 `AppDatabase`，连这段模板代码都不用手写。

------

## 四、第 3 关：为什么必须用 `suspend` 和 `Flow`？

### 核心铁律：主线程不能读写数据库

Android 主线程（UI 线程）专门负责绘制界面和响应触摸。读写数据库属于磁盘 I/O（耗时操作），如果在主线程直接调用，会导致界面掉帧甚至 ANR（应用无响应）。因此 **Room 默认禁止在主线程访问数据库**，硬调会直接抛异常闪退。

### 两件异步神器怎么选？

| 场景                            | 写法           | 特点                                                         |
| :------------------------------ | :------------- | :----------------------------------------------------------- |
| **增、删、改、单次查询**        | 加 `suspend`   | 干完一次就走，Room 自动切后台线程执行，写完把结果安全带回    |
| **界面需要实时刷新的列表/数据** | 返回 `Flow<T>` | 像一根“实时传送带”，只要表里数据发生任何增删改，Room 自动推送最新数据 |

### 🔎 进阶原理：Room 的 `Flow` 是怎么知道表变了的？

Room 内部维护了一个 **`InvalidationTracker`（失效追踪器）**。当你通过 `RoomDatabase` 对 `users` 表做任何写入时，追踪器会收到通知，立刻触发所有监听 `users` 表的 `Flow` 在后台重新执行一次查询，并把最新结果发射出去。

------

## 五、第 4 关：在界面中真正跑起来

### 1. 极简写法（练手 Demo：在 Activity 中直接用）

```kotlin
val userDao = AppDatabase.getInstance(this).userDao()

// 写入数据：包在协程里
buttonAdd.setOnClickListener {
    lifecycleScope.launch {
        userDao.insert(User(name = "张三", age = 18))
    }
}

// 接收 Flow 传送带的数据（collect = 在传送带尽头收货）
lifecycleScope.launch {
    userDao.observeAll().collect { userList ->
        textView.text = userList.toString()
    }
}
```

### 2. 规范写法（正式项目：ViewModel + StateFlow）

为了防止屏幕旋转等配置变更导致重复查库，正式项目会把 `Flow` 放进 `ViewModel`，并用 `.stateIn(...)` 转换成带“蓄水池缓存”的 `StateFlow`：

```kotlin
class UserViewModel(private val userDao: UserDao) : ViewModel() {

    val users: StateFlow<List<User>> = userDao.observeAll()
        .stateIn(
            scope = viewModelScope,                        // 跟随 ViewModel 生命周期
            started = SharingStarted.WhileSubscribed(5000),// 切后台超 5 秒暂停盯梢省电；5 秒内旋转屏幕不断开
            initialValue = emptyList()                     // 刚进页面还没查完时的占位初始值
        )

    fun addUser(name: String, age: Int) {
        viewModelScope.launch {
            userDao.upsert(User(name = name, age = age))
        }
    }
}
```

- **在 Jetpack Compose 中收集**：`val users by viewModel.users.collectAsStateWithLifecycle()`
- **在 XML Activity/Fragment 中收集**：配合 `repeatOnLifecycle(Lifecycle.State.STARTED) { viewModel.users.collect { ... } }`，确保页面退到后台时停止收集，不浪费资源。

------

## 六、第 5 关：实战进阶与避坑指南

掌握前面 4 关已经能应付 80% 的日常开发，下面 5 个知识点决定了你在真实项目里会不会踩大坑。

### 1. 存复杂类型：`TypeConverter`（类型转换器）

SQLite 只能存基础类型（数字、字符串、字节数组），不能直接存 `Date`、`LocalDateTime`、`List` 等对象。你需要教 Room 怎么把它们转成基础类型来存、读出来时再转回去：

```kotlin
class Converters {
    @TypeConverter
    fun fromTimestamp(value: Long?): Date? = value?.let { Date(it) }

    @TypeConverter
    fun dateToTimestamp(date: Date?): Long? = date?.time
}

// 在 @Database 上注册即可全局生效
@Database(entities = [User::class], version = 1)
@TypeConverters(Converters::class)
abstract class AppDatabase : RoomDatabase() { ... }
```

### 2. 多表关联查询（以“一个用户有多条笔记”一对多为例）

Room 不允许在 `@Entity` 里直接嵌套另一个 `@Entity`（防止懒加载卡死主线程），而是通过**外键 + 组合结果类**来查：

```kotlin
@Entity(tableName = "notes")
data class Note(
    @PrimaryKey(autoGenerate = true) val noteId: Long = 0,
    val ownerUserId: Long, // 关联到 User.id
    val content: String
)

// 专门用来承接关联查询结果的类（不是表，不需要 @Entity）
data class UserWithNotes(
    @Embedded val user: User,
    @Relation(
        parentColumn = "id",          // User 表的列名
        entityColumn = "ownerUserId"  // Note 表的列名
    )
    val notes: List<Note>
)

// 在 DAO 中查询（必须加 @Transaction，因为底层会执行两条查询语句）
@Transaction
@Query("SELECT * FROM users")
fun observeUsersWithNotes(): Flow<List<UserWithNotes>>
```

### 3. 数据库版本迁移：`Migration`（线上最高频崩溃点！）

一旦 App 已经发版，后续你想给 `users` 表新增一列（比如 `phone: String`）：

1. 把 `@Database` 的 `version` 从 `1` 改成 `2`。
2. 告诉 Room 怎么把老用户的旧表升级到新表：

- **简单变更（加列、删列、重命名）**：优先用 **AutoMigration**（前提是 `exportSchema = true`）：

  ```kotlin
  @Database(
      entities = [User::class],
      version = 2,
      autoMigrations = [AutoMigration(from = 1, to = 2)]
  )
  ```

- **复杂变更（拆表、数据格式迁移）**：手写 `Migration` 并在 `databaseBuilder` 里通过 `.addMigrations(MIGRATION_1_2)` 注册：

  ```kotlin
  val MIGRATION_1_2 = object : Migration(1, 2) {
      override fun migrate(db: SupportSQLiteDatabase) {
          db.execSQL("ALTER TABLE users ADD COLUMN phone TEXT NOT NULL DEFAULT ''")
      }
  }
  ```

> [!CAUTION]
> **切记不要在线上正式版使用 `.fallbackToDestructiveMigration()`**！它的意思是“版本对不上时直接删库重建”，会导致老用户更新 App 后所有本地数据全部清空。只适合开发初期图省事时用。

### 4. 事务处理：`@Transaction`

当一个操作包含多步写入（例如：转账时 A 账户扣钱 + B 账户加钱），要么**全部成功**，要么**全部回滚**，防止中间闪退导致数据错乱：

```kotlin
// 方式一：在 DAO 中用 @Transaction 包装组合操作
@Transaction
suspend fun replaceAllUsers(newUsers: List<User>) {
    clearAll()
    insertAll(newUsers)
}

// 方式二：在 Repository 中直接调用
appDatabase.withTransaction {
    userDao.clearAll()
    userDao.insertAll(newUsers)
}
```

### 5. 调试与测试神器

- **像看 Excel 一样偷看手机数据库**：运行 App 后，在 Android Studio 底部打开 **App Inspection -> Database Inspector**，可以实时查看所有表的数据、直接双击改值、甚至在线跑 SQL 语句。

- **单元测试不写硬盘**：测试 DAO 时使用内存数据库，跑完自动销毁，速度极快：

  ```kotlin
  val db = Room.inMemoryDatabaseBuilder(context, AppDatabase::class.java).build()
  ```

------

## 七、日常开发速查表（Cheat Sheet）

| 注解 / API                                    | 一句话作用                                            |
| :-------------------------------------------- | :---------------------------------------------------- |
| `@Entity`                                     | 标记数据类为一张数据库表                              |
| `@PrimaryKey(autoGenerate = true)`            | 主键，自动递增编号                                    |
| `@ColumnInfo(name = "...")`                   | 自定义表里的列名                                      |
| `@Ignore`                                     | 忽略该字段，不存入数据库                              |
| `@Dao`                                        | 标记操作数据库的接口                                  |
| `@Insert` / `@Upsert` / `@Update` / `@Delete` | 基础增删改操作（优先用 `@Upsert` 做“有则改、无则插”） |
| `@Query("SQL")`                               | 自定义查询/删除/更新语句，用 `:参数名` 绑定参数       |
| `@Transaction`                                | 保证多步操作原子性，或多表 `@Relation` 查询必备       |
| `@TypeConverter`                              | 转换 `Date`、`List` 等 SQLite 不直接支持的类型        |
| `suspend`                                     | 一次性异步读写                                        |
| `Flow<T>`                                     | 持续监听表变化，自动推送最新数据                      |