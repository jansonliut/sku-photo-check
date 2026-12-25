# 齐片 · 商品拍摄核对 | SKU photo checker

[下载单文件工具 / Download HTML](https://github.com/jansonliut/sku-photo-check/releases/latest/download/sku-photo-check.html) · 中文 / English · 离线运行 · 无需安装

摄影棚收工前，核对每款的正面、背面、细节图是否拍齐。把异常清单发给摄影师，保留货号前导零。

## 一分钟试用

1. 下载后用电脑浏览器打开，点 **载入示例**。也可直接保存仓库中的 `index.html`。
2. 左侧输入计划，每行一个货号及所需角度，逗号或制表符分隔，不带表头。
3. 右侧粘贴文件名，每行一个，或点 **选择文件**。使用 `货号_角度.扩展名`，货号和角度区分大小写。选择文件会追加已有列表。
4. 检查缺图、重号和未登记项。导出的 CSV 含全部异常，筛选仅影响预览。在表格软件中把货号列作为文本导入。

```text
001,正面,背面,细节
灯-02,正面,背面
```

| 示例文件 | 结果 | 下一步 |
|---|---|---|
| `001_正面.jpg`、`灯-02_正面.JPG`、`灯-02_背面.jpg` | 3 个角度已齐 | 核实内容 |
| 未见 `001_背面` | 缺 1 个角度 | 查漏传或补拍 |
| `001_细节.jpg` 与 `001_细节.png` | 1 个角度有多个文件 | 选定交付版本 |
| `003_正面.jpg` | 1 个未登记文件 | 补登记或移出本批 |

工具只读取文件名。照片内容、错款、颜色和损坏情况仍需人工确认。刷新即清空，请先导出。支持一万款、两万个计划角度及两万个文件名。个人和团队均可免费在本机使用。

## English

Open the [download](https://github.com/jansonliut/sku-photo-check/releases/latest/download/sku-photo-check.html) in a browser and choose **EN → Load demo**. Enter one row per product such as `001,front,back,detail`. Paste filenames like `001_front.jpg`, one per line, or choose local files. The tool reads names only, runs offline, and exports missing views, conflicting filenames and unlisted files in a UTF-8 CSV. Import SKUs as text. Inspect image quality and identity separately.

Run the regression tests with `node --test test.cjs`. No dependencies are required.

## 需要代整理？

[齐片商品图整理服务](https://qipian-studio.janson124.chatgpt.site/?source=github#ask) 提供按款核单、统一命名与尺寸、校样、补图单和可交付的 ZIP。首批 ¥39，最多 20 款且 50 张，一套规格、一次修正。前三位客户可各试排两张。
