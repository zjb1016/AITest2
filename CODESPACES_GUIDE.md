# GitHub 网页里只有 `on main` 时，如何打开其他分支代码

如果你在 **Code → Codespaces** 里只看到 **Create codespace on main**，说明当前仓库还没有给你展示 `work` 分支入口。可以按下面步骤做：

## 方法 A（最稳妥）：先切到分支页面，再创建 Codespace

1. 打开仓库主页。
2. 在文件列表左上角找到分支下拉（通常显示 `main`）。
3. 输入并选择 `work` 分支。
4. 页面刷新后，点击绿色 **Code** 按钮。
5. 切到 **Codespaces** 标签页。
6. 这时按钮会变成 **Create codespace on work**（或显示 `work` 作为当前分支）。

## 方法 B：先用 main 创建，再在终端切分支

如果你现在只能点 `on main`，也可以先创建：

1. 点击 **Create codespace on main**。
2. 打开后在菜单点 **Terminal → New Terminal**。
3. 执行：

```bash
git fetch --all --prune
git switch work || git checkout work
```

如果提示没有 `work`，执行：

```bash
git branch -a
```

确认是否存在 `origin/work`。若有，再执行：

```bash
git switch -c work --track origin/work
```

## 打开俄罗斯方块

切到正确分支后，在终端执行：

```bash
python3 -m http.server 4173
```

然后打开 `http://127.0.0.1:4173`。
