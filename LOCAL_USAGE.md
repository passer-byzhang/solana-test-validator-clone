# 本地使用指南

## 方法 1: npm link（推荐）

创建一个全局符号链接，可以在任何地方使用 `solana-test-validator-clone` 命令：

```bash
# 1. 安装依赖
npm install

# 2. 构建项目（会自动添加执行权限）
npm run build

# 3. 创建全局链接
npm link

# 如果遇到权限问题，可以尝试：
sudo npm link

# 现在可以在任何地方使用：
solana-test-validator-clone --reset
solana-test-validator-clone validate
```

**取消链接：**
```bash
npm unlink -g solana-test-validator-clone
```

**如果 npm link 失败，可以手动创建符号链接：**
```bash
# 找到全局 bin 目录
npm config get prefix
# 通常是 /usr/local 或 /opt/homebrew

# 创建符号链接（替换为实际路径）
ln -s /path/to/solana-clone-helper/dist/cli.js /usr/local/bin/solana-test-validator-clone
# 或
ln -s /path/to/solana-clone-helper/dist/cli.js $(npm config get prefix)/bin/solana-test-validator-clone
```

## 方法 2: 直接使用 npm scripts

在项目目录下直接使用：

```bash
# 开发模式（使用 ts-node，无需构建）
npm run dev -- --reset

# 生产模式（需要先构建）
npm run build
npm start -- --reset
```

## 方法 3: 使用绝对路径

```bash
# 构建后
node /path/to/solana-clone-helper/dist/cli.js --reset
```

## 方法 4: 创建 shell 别名

在你的 `~/.zshrc` 或 `~/.bashrc` 中添加：

```bash
alias solana-test-validator-clone="node /path/to/solana-clone-helper/dist/cli.js"
```

然后：
```bash
source ~/.zshrc  # 或 source ~/.bashrc
solana-test-validator-clone --reset
```

## 推荐工作流

1. **开发时**：使用 `npm run dev`（无需构建，修改代码立即生效）
2. **日常使用**：使用 `npm link`（像全局安装一样方便）
3. **发布前**：使用 `npm run build` 确保构建正常

