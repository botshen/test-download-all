export default defineBackground(() => {
  console.log('Hello background!', { id: browser.runtime.id });

  // 监听来自popup的消息
  browser.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
    if (message.action === 'startDownload') {
      const { targetPath, fileCount } = message;
      await handleBatchDownload(targetPath, fileCount);
      sendResponse({ success: true });
    }
    return true;
  });

  // 处理批量下载
  async function handleBatchDownload(targetPath: string, fileCount: number) {
    for (let i = 1; i <= fileCount; i++) {
      try {
        // 创建一个简单的zip文件内容（模拟）
        const zipContent = await createMockZipFile(`文件_${i}.zip`);

        // 下载文件
        await downloadFile(zipContent, `文件_${i}.zip`, targetPath);

        // 添加延迟以避免过快的连续下载
        await delay(100);

        console.log(`已下载文件 ${i}/${fileCount}`);
      } catch (error) {
        console.error(`下载文件 ${i} 失败:`, error);
      }
    }
  }



  // 创建简单的zip文件内容
  async function createMockZipFile(filename: string): Promise<Blob> {
    // 创建一个包含示例文件的简单zip结构
    const content = `文件名: ${filename}\n创建时间: ${new Date().toLocaleString()}\n这是一个测试zip文件，包含一些示例内容。\n\n文件内容:\n- 示例文档.txt\n- 数据.json\n- 配置.xml`;

    // 创建一个简单的zip文件结构（虽然不是真正的zip格式，但作为演示足够了）
    const zipHeader = 'PK\x03\x04'; // ZIP文件头
    const fileContent = new TextEncoder().encode(content);
    const zipData = new Uint8Array(zipHeader.length + fileContent.length);

    // 写入ZIP头部
    for (let i = 0; i < zipHeader.length; i++) {
      zipData[i] = zipHeader.charCodeAt(i);
    }

    // 写入文件内容
    zipData.set(fileContent, zipHeader.length);

    return new Blob([zipData], { type: 'application/zip' });
  }

  // 下载文件
  async function downloadFile(blob: Blob, filename: string, targetPath: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        // 将Blob转换为ArrayBuffer，然后转换为base64 data URL
        const arrayBuffer = await blob.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        let binaryString = '';
        for (let i = 0; i < uint8Array.length; i++) {
          binaryString += String.fromCharCode(uint8Array[i]);
        }
        const base64 = btoa(binaryString);
        const dataUrl = `data:${blob.type};base64,${base64}`;

        const downloadOptions = {
          url: dataUrl,
          filename: targetPath ? `${targetPath}/${filename}` : filename,
          conflictAction: 'overwrite' as const, // 覆盖同名文件
          saveAs: false // 不提示用户选择保存位置
        };

        browser.downloads.download(downloadOptions, (downloadId) => {
          if (browser.runtime.lastError) {
            reject(new Error(browser.runtime.lastError.message));
          } else {
            // 监听下载完成
            const onChanged = (delta: any) => {
              if (delta.id === downloadId && delta.state?.current === 'complete') {
                browser.downloads.onChanged.removeListener(onChanged);
                resolve();
              } else if (delta.id === downloadId && delta.state?.current === 'interrupted') {
                browser.downloads.onChanged.removeListener(onChanged);
                reject(new Error('下载被中断'));
              }
            };

            browser.downloads.onChanged.addListener(onChanged);
          }
        });
      } catch (error) {
        reject(new Error(`文件转换失败: ${error instanceof Error ? error.message : '未知错误'}`));
      }
    });
  }

  // 延迟函数
  function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
});
