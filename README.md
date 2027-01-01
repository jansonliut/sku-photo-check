# 齐片 · 商品拍摄核对 | SKU photo checker

[在线核对 / Open checker](https://qipian-studio.janson124.chatgpt.site/check) · [离线下载 / Download HTML](https://github.com/jansonliut/sku-photo-check/releases/latest/download/sku-photo-check.html) · 中文 / English · 无需安装

摄影棚收工前，核对每款的正面、背面、细节图是否拍齐。把异常清单发给摄影师，保留货号前导零。

## 哪些款可以先交？

[下载离线版 v1.1.0](https://github.com/jansonliut/sku-photo-check/releases/download/v1.1.0/sku-photo-check.html)，打开后点 **载入示例**。这次演示有两款，点 **导出齐套款 CSV**，只会列出 `灯-02` 的正面和背面原文件名。货号 `001` 的正面虽然在，背面缺了，细节图又有两个版本，整款都留待核对。点 **导出补拍与异常 CSV** 可以把缺图、重号和未登记项发给摄影师。

齐套清单按计划顺序列出货号、角度和原文件名，不会移动或改写照片。按文件名匹配后仍需看图确认。这个新导出功能先在离线版提供。离线核对无需联网，只有主动点击页尾的服务链接才会打开外部网页。

## 一分钟试用

1. 在线打开或下载后用电脑浏览器打开，点 **载入示例**。也可直接保存仓库中的 `index.html`。
2. 左侧输入计划，每行一个货号及所需角度，逗号或制表符分隔，不带表头。
3. 右侧粘贴文件名，每行一个，或点 **选择文件**。使用 `货号_角度.扩展名`，货号和角度区分大小写。选择文件会追加已有列表。
4. 检查缺图、重号和未登记项。异常 CSV 含全部异常，筛选仅影响预览。在表格软件中把货号列作为文本导入。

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

## 供应商交齐了四张，为什么还报缺图？

假设夹克款号是 `JKT-06`，正面、侧面、背面、细节依次编为 `01` 到 `04`。在[核对页](https://qipian-studio.janson124.chatgpt.site/check)左侧填入 `JKT-06,01,02,03,04`，右侧粘贴下面四行。

```text
JKT-06_01.jpg
JKT-06_02.jpg
JKT-06_3.jpg
JKT-06_04.jpg
```

清单会同时报出缺少 `JKT-06_03` 和未登记的 `JKT-06_3.jpg`。先打开第三张看一眼。如果确实是这款夹克的背面，补上序号前面的零再核对，四张就齐了。如果拍的是别的角度，保留原图并向供应商要背面图。

## English

**Which SKUs can move on to visual review?** In the [offline version](https://github.com/jansonliut/sku-photo-check/releases/latest/download/sku-photo-check.html), choose **EN → Load demo → Export complete sets CSV**. Only LAMP-02 appears. SKU 001 has a missing back view and two detail files, so the entire SKU stays on hold. You get the original filenames in shot list order. No photos are moved or renamed. The optional service link opens online only when you click it.

Open the [download](https://github.com/jansonliut/sku-photo-check/releases/latest/download/sku-photo-check.html) in a browser and choose **EN → Load demo**. Enter one row per product such as `001,front,back,detail`. Paste filenames like `001_front.jpg`, one per line, or choose local files. The tool reads names only, runs offline, and exports missing views, conflicting filenames and unlisted files in a UTF-8 CSV. Import SKUs as text. Inspect image quality and identity separately.

Run the regression tests with `node --test test.cjs`. No dependencies are required.

## Four files, one missing view

**四张图也会漏拍。** 两款各要正反面，A01 的正面同时导出了 JPG 和 PNG。下面的例子可以直接复制到空白核对页中试算。

Paste this plan in **Shot list** on a blank [checker page](https://qipian-studio.janson124.chatgpt.site/check). Select **EN** if needed.

```text
A01,front,back
A02,front,back
```

Paste these four lines in **Photo filenames**. No images are needed.

```text
A01_front.jpg
A01_front.png
A02_front.jpg
A02_back.jpg
```

| Expected view | Files found | What to do |
|---|---:|---|
| A01_front | 2 | Inspect both versions and keep the approved one. |
| A01_back | 0 | Ask for the back view. |
| A02_front and A02_back | 1 each | Verify the photos before release. |

The checker groups filenames by their stem, keeping every match in an array. A table with just one filename per key would silently overwrite one front view. Export the issues CSV to see both conflicting names and the missing view.

To simulate a corrected delivery, remove `A01_front.png` from the list and add `A01_back.jpg`. All four views now have a single match. For real work, check the actual replacement image before clearing the issue. Renaming a front photo cannot supply a missing back view.

## 需要代整理？

[齐片商品图整理服务](https://qipian-studio.janson124.chatgpt.site/?source=github#ask) 提供按款核单、统一命名与尺寸、校样、补图单和可交付的 ZIP。首批 ¥39，最多 20 款且 50 张，一套规格、一次修正。前三位客户可各试排两张。

拿不准供应商的编号怎么对？在表单里选「确认命名规则」，收到确认邮件后，回复一组脱敏的原文件名和目标文件名即可，先不用发照片。
